import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import {
  TRACKS_DATABASE,
  getAIRecommendations,
  normalizeTempo,
  trackToVector,
  calculateCosineSimilarity,
  AudioFeatures,
  FeedbackHistory
} from "./server/recommender";

dotenv.config();

// Ensure express body parser middleware is active
const app = express();
app.use(express.json());

const PORT = 3000;

// Shared lazy-loaded Gemini client to prevent crashes if key is omitted
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key.includes("MY_GEMINI_API_KEY") || key === "") {
    console.warn("[AuraMusic AI] GEMINI_API_KEY is missing or using placeholder, falling back to heuristic AI engines.");
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// ----------------------------------------------------
// DB STORAGE (Persisted in-memory for session lifetime)
// ----------------------------------------------------
const USER_PROFILES: Record<string, {
  username: string;
  passwordHash: string;
  likedSongIds: string[];
  skippedSongIds: string[];
  playCounts: Record<string, number>;
}> = {
  "melody": {
    username: "melody",
    passwordHash: "demo123", // Simple hash
    likedSongIds: ["synth_02", "lofi_01"],
    skippedSongIds: ["rock_01"],
    playCounts: { "synth_02": 5, "lofi_01": 2, "synth_03": 1 }
  }
};

// ----------------------------------------------------
// API ENDPOINTS
// ----------------------------------------------------

// 1. Authentication
app.post("/api/auth/register", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Missing username or password fields" });
  }
  const normalized = username.toLowerCase().trim();
  if (USER_PROFILES[normalized]) {
    return res.status(400).json({ error: "Username is already registered" });
  }

  USER_PROFILES[normalized] = {
    username,
    passwordHash: password, // In-memory demo hash
    likedSongIds: [],
    skippedSongIds: [],
    playCounts: {}
  };

  res.status(201).json({
    message: "Registration successful",
    username,
    token: `aura-token-${Date.now()}` // Simulated JWT for portfolio
  });
});

app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body;
  const normalized = (username || "").toLowerCase().trim();
  const user = USER_PROFILES[normalized];
  
  if (!user || user.passwordHash !== password) {
    return res.status(401).json({ error: "Invalid username or password credentials" });
  }

  res.json({
    message: "Authentication successful",
    username: user.username,
    likedSongIds: user.likedSongIds,
    skippedSongIds: user.skippedSongIds,
    playCounts: user.playCounts,
    token: `aura-token-${Date.now()}`
  });
});

// 1b. Spotify OAuth & AI Habit Training Integration
const SPOTIFY_CLIENT_ID = process.env.SPOTIFY_CLIENT_ID || "aaf68f447367464ad124bafecf2c193";
const SPOTIFY_CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET || "0d17344886b249b84659432f8bdb80d";

// Store Spotify data in-memory associated with user session
const SPOTIFY_SESSIONS: Record<string, {
  connected: boolean;
  accessToken?: string;
  profile?: {
    displayName: string;
    id: string;
    email?: string;
    avatarUrl?: string;
  };
  topTracks?: Array<{
    name: string;
    artist: string;
    album: string;
    popularity: number;
    spotifyUrl: string;
  }>;
  trainedData?: {
    soundAuraName: string;
    auraDescription: string;
    audioFeatures: {
      danceability: number;
      energy: number;
      valence: number;
      acousticness: number;
      tempo: number;
      popularity: number;
    };
    matchedTracksAnalysis: string;
  };
}> = {};

app.get("/api/auth/spotify-url", (req, res) => {
  const { username, origin } = req.query;
  if (!username) {
    return res.status(400).json({ error: "Username parameter is required" });
  }

  // Use client origin for dynamic, reliable callback redirection
  const clientOrigin = origin || process.env.APP_URL || "http://localhost:3000";
  const redirectUri = `${clientOrigin}/auth/spotify-callback`;

  const state = String(username).toLowerCase().trim();

  const params = new URLSearchParams({
    client_id: SPOTIFY_CLIENT_ID,
    response_type: "code",
    redirect_uri: redirectUri,
    scope: "user-top-read user-read-private user-read-email",
    state: state,
    show_dialog: "true"
  });

  const spotifyAuthUrl = `https://accounts.spotify.com/authorize?${params.toString()}`;
  res.json({ url: spotifyAuthUrl });
});

app.get(["/auth/spotify-callback", "/auth/spotify-callback/"], async (req, res) => {
  const { code, state, error } = req.query;

  if (error || !code) {
    console.error("Spotify authorization rejected:", error);
    return res.send(`
      <html>
        <body>
          <script>
            if (window.opener) {
              window.opener.postMessage({ type: 'SPOTIFY_AUTH_FAILURE', error: "${error || 'Access denied'}" }, '*');
              window.close();
            } else {
              window.location.href = '/';
            }
          </script>
          <p>Authentication failed or rejected: ${error || 'Access denied'}</p>
        </body>
      </html>
    `);
  }

  const username = String(state).toLowerCase().trim();

  const reqHost = req.get('host') || "localhost:3000";
  const protocol = req.secure || req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http';
  const myOrigin = `${protocol}://${reqHost}`;
  const redirectUri = `${myOrigin}/auth/spotify-callback`;

  try {
    const tokenResponse = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "Authorization": "Basic " + Buffer.from(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`).toString("base64")
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code: String(code),
        redirect_uri: redirectUri
      }).toString()
    });

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok) {
      throw new Error(tokenData.error_description || tokenData.error || "Failed to exchange authorization code");
    }

    const { access_token } = tokenData;

    const profileRes = await fetch("https://api.spotify.com/v1/me", {
      headers: { "Authorization": `Bearer ${access_token}` }
    });
    const profileData = await profileRes.json();

    const topTracksRes = await fetch("https://api.spotify.com/v1/me/top/tracks?limit=25&time_range=medium_term", {
      headers: { "Authorization": `Bearer ${access_token}` }
    });
    const topTracksData = await topTracksRes.json();

    const topTracks = Array.isArray(topTracksData.items) 
      ? topTracksData.items.map((t: any) => ({
          name: t.name,
          artist: t.artists.map((a: any) => a.name).join(", "),
          album: t.album.name,
          popularity: t.popularity || 50,
          spotifyUrl: t.external_urls?.spotify || ""
        }))
      : [];

    SPOTIFY_SESSIONS[username] = {
      connected: true,
      accessToken: access_token,
      profile: {
        displayName: profileData.display_name || profileData.id,
        id: profileData.id,
        email: profileData.email,
        avatarUrl: profileData.images?.[0]?.url || ""
      },
      topTracks: topTracks
    };

    console.log(`[Spotify OAuth] Connected user: @${username} (${profileData.display_name})`);

    res.send(`
      <html>
        <body>
          <script>
            if (window.opener) {
              window.opener.postMessage({ 
                type: 'SPOTIFY_AUTH_SUCCESS', 
                username: "${username}",
                displayName: "${profileData.display_name || profileData.id}"
              }, '*');
              window.close();
            } else {
              window.location.href = '/';
            }
          </script>
          <p>Spotify integrated successfully. This window will now close.</p>
        </body>
      </html>
    `);
  } catch (err: any) {
    console.error("Spotify callback exchange crash:", err);
    res.send(`
      <html>
        <body>
          <p>Authentication failure during token exchange: ${err.message || err}</p>
          <button onclick="window.close()">Close window</button>
        </body>
      </html>
    `);
  }
});

app.post("/api/spotify/simulate", (req, res) => {
  const { username, spotifyIdentifier, auraZone } = req.body;
  if (!username) {
    return res.status(400).json({ error: "Username parameter is required" });
  }

  const normUser = String(username).toLowerCase().trim();
  const rawId = String(spotifyIdentifier || "AuraResonator").trim();

  let displayName = rawId;
  if (rawId.includes("@")) {
    displayName = rawId.split("@")[0];
  }

  // Generate simulated Spotify top tracks
  const simulatedTracks = [
    { name: "Solar Wind Drift", artist: "Stella Reflection", album: "Cosmic Flow", popularity: 82, spotifyUrl: "https://open.spotify.com" },
    { name: "Sourdough Cabin", artist: "Pine Needle", album: "Cabin Solitude", popularity: 76, spotifyUrl: "https://open.spotify.com" },
    { name: "Analog Dream Sequencer", artist: "Midnight Driver", album: "Static Echoes V1", popularity: 88, spotifyUrl: "https://open.spotify.com" },
    { name: "Lotus Petal Reflection", artist: "Aura Oasis", album: "Mindful Ponds", popularity: 79, spotifyUrl: "https://open.spotify.com" },
    { name: "Hyperdrive Rave Wave", artist: "Neon Pulse", album: "Neon Shimmer", popularity: 91, spotifyUrl: "https://open.spotify.com" }
  ];

  let simulatedAuraName = "Prismatic Hybrid Balance";
  let simulatedFeatures = { danceability: 0.65, energy: 0.65, valence: 0.55, acousticness: 0.35, tempo: 112, popularity: 82 };
  let simulatedDescription = `Simulated from [${rawId}] profile. Your sonic profile skews toward dynamic multi-dimensional blends of electronic and relaxing acoustic tones.`;

  if (auraZone === "quartz") {
    simulatedAuraName = "Quartz Sunset Shimmer";
    simulatedFeatures = { danceability: 0.45, energy: 0.42, valence: 0.58, acousticness: 0.78, tempo: 92, popularity: 75 };
    simulatedDescription = `Simulated from [${rawId}] profile. Your sonic pattern is earthy and warm, deeply anchored in dry woodwind timbers, sandy strings, and relaxing sunset BPMs.`;
  } else if (auraZone === "lotus") {
    simulatedAuraName = "Lotus Spring Blossom";
    simulatedFeatures = { danceability: 0.58, energy: 0.52, valence: 0.68, acousticness: 0.48, tempo: 108, popularity: 84 };
    simulatedDescription = `Simulated from [${rawId}] profile. You align with organic mindfulness, garden synth dew, soft wood percussion, and soothing high-frequency flow.`;
  } else if (auraZone === "amethyst") {
    simulatedAuraName = "Amethyst Deep Outrun";
    simulatedFeatures = { danceability: 0.82, energy: 0.86, valence: 0.38, acousticness: 0.08, tempo: 126, popularity: 90 };
    simulatedDescription = `Simulated from [${rawId}] profile. You thrive inside rapid nocturnal spaces, purple modular synthesizer sweeps, heavy cinematic basslines, and dramatic tempos.`;
  }

  SPOTIFY_SESSIONS[normUser] = {
    connected: true,
    accessToken: "simulated_access_token_" + Date.now(),
    profile: {
      displayName: displayName,
      id: "simulated_" + displayName.replace(/[^a-zA-Z0-9]/g, ""),
      email: rawId.includes("@") ? rawId : `${displayName}@spotify-sim.com`,
      avatarUrl: ""
    },
    topTracks: simulatedTracks,
    trainedData: {
      soundAuraName: simulatedAuraName,
      auraDescription: simulatedDescription,
      audioFeatures: simulatedFeatures,
      matchedTracksAnalysis: `Successfully completed quick-sync simulation for ${rawId}. Your 6D coordinates are mapped to our neural catalog.`
    }
  };

  console.log(`[Spotify Simulation] Created simulated profile for user @${normUser} with ID: ${rawId}`);

  res.json({
    success: true,
    message: "Simulation Profile Synced Successfully",
    session: SPOTIFY_SESSIONS[normUser]
  });
});

app.get("/api/spotify/status", (req, res) => {
  const username = String(req.query.username || "").toLowerCase().trim();
  const session = SPOTIFY_SESSIONS[username];
  
  if (!session || !session.connected) {
    return res.json({ connected: false });
  }

  res.json({
    connected: true,
    profile: session.profile,
    topTracks: session.topTracks,
    trainedData: session.trainedData
  });
});

app.post("/api/spotify/train", async (req, res) => {
  const { username } = req.body;
  const normUser = String(username || "").toLowerCase().trim();
  const spotifySession = SPOTIFY_SESSIONS[normUser];

  if (!spotifySession || !spotifySession.connected || !spotifySession.topTracks) {
    return res.status(400).json({ error: "Spotify account not connected to this user profile" });
  }

  const ai = getGeminiClient();
  const tracksList = spotifySession.topTracks;

  if (ai) {
    try {
      const prompt = `You are the ultimate Music AI specialist and cognitive sound psychoanalyst 'AuraDJ'.
Analyze this user's Spotify listening fingerprint based on their real Spotify Top Tracks listed below:
${tracksList.map((t, idx) => `- #${idx + 1}: "${t.name}" by ${t.artist} (Popularity: ${t.popularity})`).join("\n")}

Synthesize their audio aesthetic preferences into a highly personalized 6D vector profile and analysis:
1. Poetic title of their "Sound Aura" (e.g. "Twilight Lofi Sanctuary", "Hyperpop Techno Surge", "Velvet Acoustic Solitude").
2. Description explaining their sensory taste.

You MUST respond with a JSON object containing EXACTLY these keys:
- "soundAuraName": Poetic Sound Aura title (2-3 words)
- "auraDescription": Aesthetic summary paragraph of their sensory details (2 descriptive sentences)
- "audioFeatures": Numeric 6D audio vector matching their Spotify habits:
  * "danceability": float from 0.0 to 1.0 (activity level)
  * "energy": float from 0.0 to 1.0 (intensity/speed)
  * "valence": float from 0.0 to 1.0 (happy/cheerful vs sad/dark)
  * "acousticness": float from 0.0 to 1.0 (analog instruments vs synth)
  * "tempo": float (BPM, typically 65 to 155)
  * "popularity": float (average popularity from 0 to 100)
- "matchedTracksAnalysis": 1-sentence comment describing how their Spotify taste maps to the acoustic inventory database.

Return only raw JSON. Do NOT wrap output in markdown code blocks like \`\`\`json.`;

      const geminiResponse = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              soundAuraName: { type: Type.STRING },
              auraDescription: { type: Type.STRING },
              audioFeatures: {
                type: Type.OBJECT,
                properties: {
                  danceability: { type: Type.NUMBER },
                  energy: { type: Type.NUMBER },
                  valence: { type: Type.NUMBER },
                  acousticness: { type: Type.NUMBER },
                  tempo: { type: Type.NUMBER },
                  popularity: { type: Type.NUMBER }
                },
                required: ["danceability", "energy", "valence", "acousticness", "tempo", "popularity"]
              },
              matchedTracksAnalysis: { type: Type.STRING }
            },
            required: ["soundAuraName", "auraDescription", "audioFeatures", "matchedTracksAnalysis"]
          }
        }
      });

      const parsedTrainedModel = JSON.parse(geminiResponse.text?.trim() || "{}");
      spotifySession.trainedData = parsedTrainedModel;

      return res.json({
        success: true,
        trainedData: parsedTrainedModel
      });

    } catch (gemError: any) {
      console.error("Gemini training fail, falling back to heuristics:", gemError);
    }
  }

  // Fallback heuristic model training engine
  console.log("[AuraMusic AI] Performing offline training heuristics on Spotify track dataset");
  const hasElectronic = tracksList.some(t => t.name.match(/(electro|synth|dj|rave|techno|digital|midnight|drive|frequency|laser)/i));
  const hasAcoustic = tracksList.some(t => t.name.match(/(acoustic|folk|pine|caf|wood|rain|unplugged|guitar|luthier|cello)/i));
  const avgPop = tracksList.reduce((acc, t) => acc + t.popularity, 0) / tracksList.length || 70;

  let modelFeatures = { danceability: 0.65, energy: 0.65, valence: 0.55, acousticness: 0.35, tempo: 112, popularity: avgPop };
  let soundAuraName = "Prismatic Hybrid Balance";
  let auraDescription = "Your sound footprint is incredibly versatile, blending electronic synthesis with organic timbres. You seek tracks that carry mathematical flow and acoustic weight.";
  
  if (hasElectronic && !hasAcoustic) {
    modelFeatures = { danceability: 0.78, energy: 0.85, valence: 0.44, acousticness: 0.05, tempo: 130, popularity: Math.min(avgPop, 80) };
    soundAuraName = "Liquid Synth Outrun";
    auraDescription = "You are drawn to rapid dual-oscillator frequencies and heavy ambient sequences. You find comfort in simulated digital spaces and driving evening BPMs.";
  } else if (hasAcoustic && !hasElectronic) {
    modelFeatures = { danceability: 0.48, energy: 0.30, valence: 0.52, acousticness: 0.84, tempo: 78, popularity: Math.min(avgPop, 85) };
    soundAuraName = "Nostalgic Cabin Warmth";
    auraDescription = "You favor quiet, organic instrumentation that provides sensory breathing space. Your listening habits skew towards warm, delicate timber strings and mellow rain rhythms.";
  }

  const fallbackTrained = {
    soundAuraName,
    auraDescription,
    audioFeatures: modelFeatures,
    matchedTracksAnalysis: "Synchronizing your 6D coordinates with our primary catalog inventory reveals high similarity scores with our chillout and synth libraries."
  };

  spotifySession.trainedData = fallbackTrained;
  res.json({
    success: true,
    trainedData: fallbackTrained
  });
});

// 2. Tracks Inventory Catalog
app.get("/api/tracks", (req, res) => {
  res.json({ tracks: TRACKS_DATABASE });
});

// 3. Sync User Audio Interactions (Track likes / skips / play history)
app.post("/api/tracks/interaction", (req, res) => {
  const { username, trackId, type } = req.body; // type: 'like' | 'unlike' | 'skip' | 'play'
  const normalized = (username || "melody").toLowerCase().trim();
  const user = USER_PROFILES[normalized] || USER_PROFILES["melody"]; // Default to guest melody mock if unsigned

  if (user) {
    if (type === 'like') {
      if (!user.likedSongIds.includes(trackId)) {
        user.likedSongIds.push(trackId);
        // Remove from skip if it was there
        user.skippedSongIds = user.skippedSongIds.filter(id => id !== trackId);
      }
    } else if (type === 'unlike') {
      user.likedSongIds = user.likedSongIds.filter(id => id !== trackId);
    } else if (type === 'skip') {
      if (!user.skippedSongIds.includes(trackId)) {
        user.skippedSongIds.push(trackId);
        user.likedSongIds = user.likedSongIds.filter(id => id !== trackId);
      }
    } else if (type === 'play') {
      user.playCounts[trackId] = (user.playCounts[trackId] || 0) + 1;
    }
    
    return res.json({
      message: "Interaction synchronized",
      likedSongIds: user.likedSongIds,
      skippedSongIds: user.skippedSongIds,
      playCounts: user.playCounts
    });
  }

  res.status(404).json({ error: "User profile context not found" });
});

// 4. Custom Recommendation Request
app.post("/api/recommend", (req, res) => {
  const { username, mood, targetFeatures } = req.body;
  const normalized = (username || "melody").toLowerCase().trim();
  const user = USER_PROFILES[normalized] || USER_PROFILES["melody"];

  const history: FeedbackHistory = {
    likedIds: user ? user.likedSongIds : [],
    skippedIds: user ? user.skippedSongIds : [],
    playedCounts: user ? user.playCounts : {}
  };

  const spotifySession = SPOTIFY_SESSIONS[normalized];
  let trainedTargetFeatures: Partial<AudioFeatures> | undefined = undefined;
  if (spotifySession?.connected && spotifySession?.trainedData?.audioFeatures) {
    trainedTargetFeatures = spotifySession.trainedData.audioFeatures;
    console.log(`[Spotify Recommender] Applying AI-trained habits baseline recommendation target vectors for @${normalized}`);
  }

  const finalTargetFeatures = { ...trainedTargetFeatures, ...targetFeatures };
  const recommendations = getAIRecommendations(history, mood, finalTargetFeatures);
  res.json({
    recommendations,
    userAffinityVector: user ? user.likedSongIds.length > 0 ? getAIRecommendations(history, undefined, finalTargetFeatures)[0]?.algorithmParts.userAffinityScore : null : null
  });
});

// 5. Intelligent Mood Classifier (NLP Mapping using Gemini or heuristic)
app.post("/api/mood-detect", async (req, res) => {
  const { text } = req.body;
  if (!text) {
    return res.status(400).json({ error: "Text statement parameter is required" });
  }

  const ai = getGeminiClient();

  if (ai) {
    try {
      const prompt = `You are the core parser for an AI recommendation music engine.
Analyze this user's emotional statement and output a JSON classification object.
Statement: "${text}"

Based on the emotional state, map it into ideal target metrics for an audio player:
- danceability (0.0 to 1.0): energy levels, physical tempo suitability.
- energy (0.0 to 1.0): perceptual speed, activity, intensity.
- valence (0.0 to 1.0): musical positiveness, happiness, cheerfulness. Darker/sadder songs are low, positive/happy songs are high.
- acousticness (0.0 to 1.0): organic instruments vs high electric/synth.
- tempo (60 to 160): BPM values.
- suggestedMoodName: A 1-word descriptor of the mood (e.g. calm, aggressive, ecstatic, nostalgic, lonely, focused).
- audioDeeperReason: A 1-sentence analytical reason why these audio characteristics match their words.

Respond ONLY with a JSON object. Do not include markdown code block formatting like \`\`\`json. Return the raw json text payload.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              danceability: { type: Type.NUMBER },
              energy: { type: Type.NUMBER },
              valence: { type: Type.NUMBER },
              acousticness: { type: Type.NUMBER },
              tempo: { type: Type.NUMBER },
              suggestedMoodName: { type: Type.STRING },
              audioDeeperReason: { type: Type.STRING }
            },
            required: ["danceability", "energy", "valence", "acousticness", "tempo", "suggestedMoodName", "audioDeeperReason"]
          }
        }
      });

      const parsed = JSON.parse(response.text?.trim() || "{}");
      return res.json({ success: true, classification: parsed });
    } catch (err: any) {
      console.error("Gemini Mood Analysis error: ", err);
      // Fall back to heuristic engine below
    }
  }

  // Pure NLP/Heuristics Fallback Engine when API key is missing or fails
  console.log("[AuraMusic AI] Running heuristic NLP mood analyzer");
  const words = text.toLowerCase();
  
  let target: AudioFeatures = { danceability: 0.6, energy: 0.6, valence: 0.5, acousticness: 0.4, tempo: 105, popularity: 70 };
  let suggestedMoodName = "balanced";
  let audioDeeperReason = "Mapping neutral sentiment to optimal hybrid pop features.";

  if (words.match(/(lonely|sad|cry|heartbreak|depressed|dark|cold)/)) {
    target = { danceability: 0.35, energy: 0.22, valence: 0.25, acousticness: 0.88, tempo: 72, popularity: 75 };
    suggestedMoodName = "nostalgic / melancholy";
    audioDeeperReason = "Lowering tempo and valence to mimic comforting organic isolation.";
  } else if (words.match(/(gym|workout|train|fast|heavy|adrenaline|run)/)) {
    target = { danceability: 0.65, energy: 0.94, valence: 0.45, acousticness: 0.02, tempo: 145, popularity: 70 };
    suggestedMoodName = "energetic / aggressive";
    audioDeeperReason = "Upregulation of audio energy and tempo values to trigger physical adrenaline.";
  } else if (words.match(/(sleep|calm|study|relax|chill|candle|bed|quiet)/)) {
    target = { danceability: 0.50, energy: 0.28, valence: 0.58, acousticness: 0.82, tempo: 78, popularity: 78 };
    suggestedMoodName = "calm / focused";
    audioDeeperReason = "Dampening energy and utilizing high acousticness elements to soothe neural frequencies.";
  } else if (words.match(/(party|club|rave|dance|electric|exciting|happy)/)) {
    target = { danceability: 0.85, energy: 0.88, valence: 0.85, acousticness: 0.05, tempo: 124, popularity: 82 };
    suggestedMoodName = "euphoric / playful";
    audioDeeperReason = "Elevating danceability, valence, and tempo coordinates to simulate natural crowd energy.";
  }

  res.json({
    success: true,
    classification: {
      ...target,
      suggestedMoodName,
      audioDeeperReason
    }
  });
});

// 6. Gemini-Powered Conversational DJ Chatbot Helper
app.post("/api/chat", async (req, res) => {
  const { messages, currentTrack, username } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Missing conversation history array" });
  }

  const ai = getGeminiClient();
  const normalizedUser = (username || "melody").toLowerCase().trim();
  const user = USER_PROFILES[normalizedUser] || USER_PROFILES["melody"];
  const likedTrackTitles = user ? TRACKS_DATABASE.filter(t => user.likedSongIds.includes(t.id)).map(t => `${t.title} by ${t.artist}`).join(", ") : "None";

  // System Instructions to shape Gemini into locked-in Musicologic Engine
  const systemInstruction = `You are 'AuraDJ', a highly sophisticated machine-learning music recommendation persona.
You act as a personal audio psychotherapist, AI club DJ, and musicologist.
You are talkative, warm, a bit poetic about sound textures, and incredibly smart.

Your primary directive is to discuss the user's feelings and thoughts, and recommend tracks that exist inside our database.
Here is the EXACT inventory of available audio tracks in our database:
${TRACKS_DATABASE.map(t => `- ID: "${t.id}", Title: "${t.title}", Artist: "${t.artist}", Genre: "${t.genre}", Features: [BPM: ${t.features.tempo}, Energy: ${t.features.energy}, Acousticness: ${t.features.acousticness}]`).join("\n")}

User Context:
- User is: ${username || "Anonymous Listener"}
- User's Liked Tracks are: [${likedTrackTitles}]
- Currently playing/selected track is: ${currentTrack ? `'${currentTrack.title}' by ${currentTrack.artist}` : "None"}

Formatting Constraint:
When referencing ANY of the available tracks in your database, you MUST format the name of the track EXACTLY like this: [PLAY_SNG:track_id] so our front-end client can parse the string and embed active, clickable playlist streams directly into the dialogue boxes!
Example: "If you feel melancholy, I highly recommend [PLAY_SNG:lofi_01] which captures that soft cozy rain feeling."
Only use existing IDs from the catalog above!`;

  if (ai) {
    try {
      // Reformat message history for GoogleGenAI SDK format (role: 'user' | 'model')
      const chatHistory = messages.map((m: any) => ({
        role: m.sender === "user" ? "user" : "model",
        parts: [{ text: m.text }]
      }));

      // Grab the latest message
      const latestMessage = chatHistory.pop();
      if (!latestMessage) {
        return res.status(400).json({ error: "No messages found in request history" });
      }

      // Start standard chat configuration
      const chat = ai.chats.create({
        model: "gemini-3.5-flash",
        config: {
          systemInstruction,
          temperature: 0.8,
        },
        history: chatHistory
      });

      const response = await chat.sendMessage({
        message: latestMessage.parts[0].text
      });

      return res.json({ success: true, text: response.text });
    } catch (err: any) {
      console.error("Gemini conversational DJ error: ", err);
      // Fall back to rule-based conversation helper
    }
  }

  // Rule-based fallback conversationalist if API Key is not configured
  console.log("[AuraMusic AI] Running offline conversational rule-based agent");
  const latestText = messages[messages.length - 1]?.text?.toLowerCase() || "";
  let answer = "Hm, I hear you. The acoustic textures of music have a powerful way of anchoring our conscious patterns. ";
  
  if (latestText.match(/(sad|lonely|heart|cry|dark)/)) {
    answer += "Since you mentioned feeling delicate, I suggest wrapping your senses in the comforting acoustic embrace of [PLAY_SNG:lofi_01] or the spacious, icy, yet majestic solitude of [PLAY_SNG:cinema_01]. Acoustic tracks provide gentle mental boundaries.";
  } else if (latestText.match(/(workout|gym|run|energy|fast|hype)/)) {
    answer += "Then let's spark the fire! Let the heavy analog crunch and rapid BPM velocities of [PLAY_SNG:rock_01] or the digital industrial rhythms of [PLAY_SNG:tech_01] fuel your physical output. Feel the bass line align with your heart rate!";
  } else if (latestText.match(/(peace|study|quiet|relax|chill|calm)/)) {
    answer += "If you are seeking focused cognitive space, we need mid-to-high acousticness with gentle BPMs. May I suggest the soft yellowed candlelight session of [PLAY_SNG:lofi_02] or the warm logs sounding in [PLAY_SNG:indie_01]? Click them to sink into the soundscape.";
  } else if (latestText.match(/(synth|80s|neon|drive|retro)/)) {
    answer += "Let's plunge into the outrun timeline. I strongly suggest starting with [PLAY_SNG:synth_03] or chasing lasers through the code matrix in [PLAY_SNG:synth_02]. Classic dual-oscillator magic!";
  } else {
    answer += "Tell me, friend: what's the emotional landscape look like for you today? Do you need a sparkling electronic heartbeat like [PLAY_SNG:pop_01], some lazy cozy morning vibes like [PLAY_SNG:lofi_03], or something majestic and orchestral like [PLAY_SNG:cinema_02]? Share your state and let's align the waves.";
  }

  res.json({ success: true, text: answer });
});

// 7. Lyrics Intelligence Analyzer API
app.post("/api/lyrics-intelligence", async (req, res) => {
  const { trackId } = req.body;
  if (!trackId) {
    return res.status(400).json({ error: "No track ID provided" });
  }

  const track = TRACKS_DATABASE.find(t => t.id === trackId);
  if (!track) {
    return res.status(404).json({ error: "Track not found in inventory catalog" });
  }

  const ai = getGeminiClient();

  if (ai) {
    try {
      const prompt = `You are a professional music therapist and senior literary analyst specializing in lyrical subtext.
Analyze the following lyrics for the song "${track.title}" by ${track.artist}:

"${track.lyrics}"

Provide a thorough, beautifully formatted analysis:
- "theme": Core emotional theme or narrative metaphor in 1 concise phrase.
- "emotionalResonance": Describe the emotional color wheel composition of these lyrics (e.g. nostalgic melancholy mixed with hope) in a short paragraph.
- "keywordsAnalyst": Identify 5 prominent emotional hashtags or keywords.
- "acousticPairing": Explain in 1 sentence why the song's audio statistics (Tempo: ${track.features.tempo} BPM, Energy: ${track.features.energy}, Acousticness: ${track.features.acousticness}) either reinforce or contrast the lyrical meaning.
- "lyricSnippetHighlight": Extract a single most meaningful phrase from the lyrics.

Respond ONLY with a JSON object. Do not wrap the JSON output in markdown formatting. Return the raw JSON string.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              theme: { type: Type.STRING },
              emotionalResonance: { type: Type.STRING },
              keywordsAnalyst: { type: Type.ARRAY, items: { type: Type.STRING } },
              acousticPairing: { type: Type.STRING },
              lyricSnippetHighlight: { type: Type.STRING }
            },
            required: ["theme", "emotionalResonance", "keywordsAnalyst", "acousticPairing", "lyricSnippetHighlight"]
          }
        }
      });

      const parsed = JSON.parse(response.text?.trim() || "{}");
      return res.json({ success: true, analysis: parsed });
    } catch (err: any) {
      console.error("Lyrics AI analyzer fault: ", err);
    }
  }

  // Heuristic Offline Sentiment Analyst fallback
  console.log("[AuraMusic AI] Triggering heuristic offline lyrics processor");
  const fallbackAnalystRecords: Record<string, any> = {
    "synth_02": {
      theme: "Cybernetic Grid Navigation and Escape",
      emotionalResonance: "A high-octane sense of cyberpunk urgency. It represents a physical desire to run faster as simulations collapse in the matrix.",
      keywordsAnalyst: ["Grid-Runner", "Laser-Chase", "Cyberpunk", "Kinetic-Release"],
      acousticPairing: "The rapid 132 BPM synth pulses structurally amplify the physical feeling of chasing holographic finish lines.",
      lyricSnippetHighlight: "lasers carving through the dark. Holographic projections showing the finish line."
    },
    "lofi_01": {
      theme: "Domestic Sanctuary and Emotional Cushioning",
      emotionalResonance: "Warm, grounding security mixed with quiet introversion. It highlights finding profound meditative comfort in simple domestic objects.",
      keywordsAnalyst: ["Sanctuary", "Comfort", "Sensory-Grounding", "Raindrops", "Introversion"],
      acousticPairing: "The acoustic guitar strings and rainy soundscape beautifully cushion the user's focus, syncing with the quiet coffee cup imagery.",
      lyricSnippetHighlight: "The world is asleep, leaving just these words and this soft hum to keep me centered."
    }
  };

  const selectedAnalysis = fallbackAnalystRecords[track.id] || {
    theme: "Harmonic Mood Reflection",
    emotionalResonance: "A complex sonic backdrop designed to shift neural patterns. It represents an interactive dialogue between the listener and acoustic spatial design.",
    keywordsAnalyst: ["Sonic-Vibration", "Mood-Match", "Auditory-Journey", "Aura-Sync", "Harmonics"],
    acousticPairing: "The tempo and synth vectors of this track provide a balanced scaffolding that lets listeners inject their own emotional colors.",
    lyricSnippetHighlight: "lose your shadow in the chroma waves, where color blends into pure feeling."
  };

  res.json({ success: true, analysis: selectedAnalysis });
});

// ----------------------------------------------------
// VITE AND PRODUCTION SERVING INTEGRATION
// ----------------------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("[AuraMusic AI] Dev Server: Vite middleware initialized successfully");
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log("[AuraMusic AI] Production Build: Host serving static assets from dist/");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[AuraMusic AI] Fullstack Server listening natively on port ${PORT}`);
    console.log(`[AuraMusic AI] Access Dev panel at http://localhost:${PORT}`);
  });
}

startServer();
