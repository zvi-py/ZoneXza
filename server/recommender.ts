/**
 * AuraMusic AI - Advanced Custom Machine Learning & Recommendation Engine
 * Core Mathematical Inference Pipelines for Item-Item Matching, Dynamic Session Adaptation,
 * K-Nearest Neighbor (KNN) Collaborative Clustering, and Multidimensional Sentiment Mapping.
 */

export interface AudioFeatures {
  danceability: number; // 0.0 to 1.0 (suitability for dancing)
  energy: number;       // 0.0 to 1.0 (perceptual intensity/activity)
  valence: number;      // 0.0 to 1.0 (musical positiveness/emotion)
  acousticness: number; // 0.0 to 1.0 (acoustic vs electric)
  tempo: number;        // Beats Per Minute (BPM, normalized from 40 to 200 in calculations)
  popularity: number;   // 0 to 100 (Spotify popularity proxy)
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  genre: string;
  durationMs: number;
  imageUrl: string;
  audioUrl: string; // Preview audio stream path
  features: AudioFeatures;
  lyrics: string;
  releaseYear: number;
  lyricsKeywords: string[];
}

// Highly descriptive mock tracks to enable mathematically sound content matches
export const TRACKS_DATABASE: Track[] = [
  // SYNTHWAVE & CYBERPUNK

  {
    id: "synth_02",
    title: "Grid Runner",
    artist: "Vector Prime",
    album: "Code Horizon",
    genre: "Synthwave",
    durationMs: 198000,
    imageUrl: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    features: { danceability: 0.68, energy: 0.90, valence: 0.45, acousticness: 0.02, tempo: 132, popularity: 69 },
    releaseYear: 2025,
    lyricsKeywords: ["grid", "cyber", "laser", "future", "chase", "hologram", "run", "simulation"],
    lyrics: "Stepping into the matrix grid, lasers carving through the dark. Holographic projections showing the finish line. Run faster, the simulations are collapsing."
  },
  {
    id: "synth_03",
    title: "Chroma Shift",
    artist: "Aetheria",
    album: "Spectrum Shift",
    genre: "Synthwave",
    durationMs: 245000,
    imageUrl: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    features: { danceability: 0.80, energy: 0.76, valence: 0.82, acousticness: 0.12, tempo: 118, popularity: 72 },
    releaseYear: 2024,
    lyricsKeywords: ["color", "chroma", "waves", "vibrant", "sunlight", "prism", "dance", "synth"],
    lyrics: "Shifting colors in the air, electric pink and twilight purple. Prism lines bending the rays of the late afternoon sun. Lose your shadow in the chroma waves."
  },

  // LO-FI & CHILLOUT
  {
    id: "lofi_01",
    title: "Raindrops on Warm Asphalt",
    artist: "Nostalgia Trip",
    album: "Coffee & Raindrops",
    genre: "Lo-Fi Lounge",
    durationMs: 145000,
    imageUrl: "https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    features: { danceability: 0.52, energy: 0.32, valence: 0.40, acousticness: 0.88, tempo: 80, popularity: 82 },
    releaseYear: 2023,
    lyricsKeywords: ["rain", "cozy", "cup", "coffee", "window", "relax", "shelter", "calm"],
    lyrics: "Soft drop rain drums against the window pane, hot coffee cup heating cold fingertips. Quiet thoughts rolling like clouds above. No place we'd rather be."
  },
  {
    id: "lofi_02",
    title: "Late Night Library",
    artist: "Study Session",
    album: "Quiet Hours",
    genre: "Lo-Fi Lounge",
    durationMs: 160000,
    imageUrl: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    features: { danceability: 0.48, energy: 0.25, valence: 0.52, acousticness: 0.92, tempo: 74, popularity: 75 },
    releaseYear: 2024,
    lyricsKeywords: ["book", "candle", "pages", "study", "quiet", "hours", "peaceful", "focus"],
    lyrics: "Flipping yellowed book pages, dust motes floating in candlelight. The world is asleep, leaving just these words and this soft hum to keep me centered."
  },
  {
    id: "lofi_03",
    title: "Sunder Lounge",
    artist: "Quiet Storm",
    album: "Lazy Sundays",
    genre: "Lo-Fi Lounge",
    durationMs: 180000,
    imageUrl: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
    features: { danceability: 0.60, energy: 0.38, valence: 0.68, acousticness: 0.75, tempo: 85, popularity: 70 },
    releaseYear: 2025,
    lyricsKeywords: ["bed", "lazy", "sunday", "breeze", "curtains", "warmth", "morning", "sun"],
    lyrics: "Muted sun beams filtering through thin white curtains. A gentle summer breeze cooling the bedroom. Keep your eyes closed, let Sunday linger."
  },

  // HARD ROCK, METAL & PUNK
  {
    id: "rock_01",
    title: "Concrete Jungle",
    artist: "Iron Catalyst",
    album: "Shattered Pillars",
    genre: "Metal / Rock",
    durationMs: 255000,
    imageUrl: "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
    features: { danceability: 0.40, energy: 0.92, valence: 0.22, acousticness: 0.01, tempo: 155, popularity: 68 },
    releaseYear: 2024,
    lyricsKeywords: ["concrete", "iron", "anger", "fight", "machine", "fury", "metal", "chains"],
    lyrics: "Locked away in the concrete fortress, smoke rising from iron smokestacks. Break the chains, crush the machine! This anger fuels our rebel heart."
  },
  {
    id: "rock_02",
    title: "Tidal Wave",
    artist: "Static Shock",
    album: "Amp Energy",
    genre: "Metal / Rock",
    durationMs: 212000,
    imageUrl: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
    features: { danceability: 0.55, energy: 0.88, valence: 0.38, acousticness: 0.04, tempo: 142, popularity: 61 },
    releaseYear: 2024,
    lyricsKeywords: ["wave", "crash", "guitar", "thunder", "distortion", "power", "adrenaline", "lightning"],
    lyrics: "Heavy chords strike like a tidal wave crashing down on coastal piers. Lightning split the horizon, thunder shook the foundations of your doubts."
  },

  // CINEMATIC & CLASSICAL
  {
    id: "cinema_01",
    title: "Aura of the Alps",
    artist: "Vienna Symphony Ensemble",
    album: "Glacial Resonance",
    genre: "Cinematic / Classical",
    durationMs: 310000,
    imageUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3",
    features: { danceability: 0.25, energy: 0.18, valence: 0.30, acousticness: 0.95, tempo: 68, popularity: 77 },
    releaseYear: 2023,
    lyricsKeywords: ["mountain", "glacier", "wind", "snow", "majestic", "silence", "violin", "orchestra"],
    lyrics: "[Instrumental] Solitary violins paint the icy silence of remote snow peaks. Deep cello harmonics represent glacier movements grinding against ancient rocks."
  },
  {
    id: "cinema_02",
    title: "Starlight Voyage",
    artist: "Celestia",
    album: "Nebula Dreams",
    genre: "Cinematic / Classical",
    durationMs: 290000,
    imageUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3",
    features: { danceability: 0.32, energy: 0.42, valence: 0.48, acousticness: 0.82, tempo: 92, popularity: 73 },
    releaseYear: 2024,
    lyricsKeywords: ["space", "nebula", "stars", "gravity", "orbit", "infinite", "voyage", "cosmos"],
    lyrics: "Floating away into the deep vacuum, stars aligned like sparkling diamonds. Gravity pulling us into orbit. Exploring infinite nebula tunnels."
  },

  // INDIE, DREAM POP & FOLK
  {
    id: "indie_01",
    title: "Cedar Wood Cabins",
    artist: "Whisperwood Trio",
    album: "Pine Needles",
    genre: "Indie / Folk",
    durationMs: 205000,
    imageUrl: "https://images.unsplash.com/photo-1449034446853-66c86144b0ad?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3",
    features: { danceability: 0.58, energy: 0.45, valence: 0.70, acousticness: 0.80, tempo: 104, popularity: 81 },
    releaseYear: 2022,
    lyricsKeywords: ["wood", "cedar", "fire", "smoke", "rustic", "cabin", "nostalgia", "together"],
    lyrics: "Log cabins smelling of fresh pine, wood smoke curling up into twilight clouds. Strumming guitars on porch steps, talking of old years and things we hold dear."
  },
  {
    id: "indie_02",
    title: "Ethereal Echoes",
    artist: "The Dream Catchers",
    album: "Subconscious",
    genre: "Indie / Folk",
    durationMs: 232000,
    imageUrl: "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3",
    features: { danceability: 0.65, energy: 0.58, valence: 0.50, acousticness: 0.42, tempo: 112, popularity: 74 },
    releaseYear: 2024,
    lyricsKeywords: ["dream", "echo", "fog", "subconscious", "ghost", "memory", "hazy", "floating"],
    lyrics: "Hazy silhouettes walking in maritime fog, calling your name across tidal estuaries. Subconscious signals playing inside echoes of past promises."
  },
  {
    id: "indie_lord_huron",
    title: "The Night We Met",
    artist: "Lord Huron",
    album: "Strange Trails",
    genre: "Indie / Folk",
    durationMs: 208000,
    imageUrl: "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3",
    features: { danceability: 0.45, energy: 0.38, valence: 0.28, acousticness: 0.85, tempo: 94, popularity: 92 },
    releaseYear: 2015,
    lyricsKeywords: ["ghost", "past", "night", "met", "haunting", "trace", "lost", "regret", "traveler", "trail"],
    lyrics: "I am not the only traveler who has not repaid his debt. I've been searching for a trail to follow again. Take me back to the night we met."
  },

  // MODERN POP & ELECTRONIC VIBES
  {
    id: "pop_01",
    title: "Electric Pulse",
    artist: "Velocity High",
    album: "Laser Love",
    genre: "Pop / Dance",
    durationMs: 185000,
    imageUrl: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-13.mp3",
    features: { danceability: 0.85, energy: 0.82, valence: 0.88, acousticness: 0.08, tempo: 121, popularity: 89 },
    releaseYear: 2025,
    lyricsKeywords: ["heart", "pulse", "club", "lights", "dance", "adrenaline", "heat", "electric"],
    lyrics: "Your pulse aligned with the speaker cone, feeling the bass register deeply in the room. Laser strokes blinding the panic, neon sweat turning active on our skin."
  },
  {
    id: "pop_02",
    title: "Daylight Illusion",
    artist: "Sasha & The Stars",
    album: "Neon Oasis",
    genre: "Pop / Dance",
    durationMs: 195000,
    imageUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-14.mp3",
    features: { danceability: 0.78, energy: 0.74, valence: 0.79, acousticness: 0.15, tempo: 115, popularity: 84 },
    releaseYear: 2025,
    lyricsKeywords: ["daylight", "oasis", "illusion", "sand", "mirage", "spark", "summer", "heat"],
    lyrics: "Running towards the warm shimmering beach, seeking the cool oasis under palm shade. You are our favorite daydream visual, a spark of summer."
  },

  // TECHNO, PROGRESSIVE & TRANCE
  {
    id: "tech_01",
    title: "Subterranean Rave",
    artist: "Berlin Core",
    album: "Heavy Frequency",
    genre: "Techno / Electronic",
    durationMs: 270000,
    imageUrl: "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-15.mp3",
    features: { danceability: 0.82, energy: 0.94, valence: 0.15, acousticness: 0.00, tempo: 138, popularity: 66 },
    releaseYear: 2024,
    lyricsKeywords: ["underground", "industrial", "strobe", "bass", "concrete", "reverb", "darkness", "transcend"],
    lyrics: "Industrial concrete echoing with deep sub-bass frequencies. Strobes blinking in absolute synchronization. Fall into the collective dark, transcend the noise."
  },
  {
    id: "tech_02",
    title: "Deep Sequence",
    artist: "Hypnotic Loop",
    album: "Analog Modular",
    genre: "Techno / Electronic",
    durationMs: 305000,
    imageUrl: "https://images.unsplash.com/photo-1487180142328-054b783fc471?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-16.mp3",
    features: { danceability: 0.74, energy: 0.81, valence: 0.35, acousticness: 0.04, tempo: 128, popularity: 58 },
    releaseYear: 2023,
    lyricsKeywords: ["sequence", "modular", "synthesizer", "loop", "trance", "hypnotic", "frequency", "wave"],
    lyrics: "[Instrumental] Rich synth sweeps shifting across stereo channels. Oscillators modulated slowly, inducing a deep hypnotic neural response."
  },

  // === DYNAMIC WORKOUT & GYM ANTHEMS ===
  {
    id: "gym_eminem",
    title: "Till I Collapse",
    artist: "Eminem",
    album: "The Eminem Show",
    genre: "Gym / Energetic",
    durationMs: 297000,
    imageUrl: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    features: { danceability: 0.75, energy: 0.93, valence: 0.53, acousticness: 0.06, tempo: 171, popularity: 92 },
    releaseYear: 2002,
    lyricsKeywords: ["gym", "power", "adrenaline", "workout", "eminem", "motivation", "beast", "collapse"],
    lyrics: "Sometimes you just feel tired, you feel weak. But you gotta search within you, you gotta find that inner strength, and just get that motivation to not give up, and not be a quitter, no matter how bad you wanna just fall on your face and collapse."
  },
  {
    id: "gym_kanye",
    title: "Stronger",
    artist: "Kanye West",
    album: "Graduation",
    genre: "Gym / Energetic",
    durationMs: 311000,
    imageUrl: "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    features: { danceability: 0.80, energy: 0.82, valence: 0.49, acousticness: 0.01, tempo: 104, popularity: 88 },
    releaseYear: 2007,
    lyricsKeywords: ["workout", "stronger", "power", "gym", "daft", "faster", "adrenaline", "active"],
    lyrics: "Now that don't kill me can only make me stronger. I need you to hurry up now, 'cause I can't wait much longer. I know I got to be right now, 'cause I can't get much wronger."
  },
  {
    id: "gym_lilnas",
    title: "Industry Baby",
    artist: "Lil Nas X & Jack Harlow",
    album: "Montero",
    genre: "Gym / Energetic",
    durationMs: 212000,
    imageUrl: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    features: { danceability: 0.74, energy: 0.70, valence: 0.89, acousticness: 0.02, tempo: 150, popularity: 87 },
    releaseYear: 2021,
    lyricsKeywords: ["gym", "hype", "brass", "champion", "jack", "industry", "fast", "energy"],
    lyrics: "I ain't fall off, I will explain. I ain't get lazy, I'm back in my lane. This is my kingdom, this is my reign. Funny how you thought I would fall, now watch me build it up!"
  },
  {
    id: "gym_dualipa",
    title: "Physical",
    artist: "Dua Lipa",
    album: "Future Nostalgia",
    genre: "Pop / Dance",
    durationMs: 193000,
    imageUrl: "https://images.unsplash.com/photo-1518310383802-640c2de311b2?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    features: { danceability: 0.79, energy: 0.89, valence: 0.75, acousticness: 0.01, tempo: 147, popularity: 85 },
    releaseYear: 2020,
    lyricsKeywords: ["gym", "cardio", "dance", "workout", "dua", "tempo", "adrenaline", "hype"],
    lyrics: "Adrenaline keeps on rushing in. Common love isn't for us, we created something phenomenal. Let's get physical! Lights out, follow the noise, baby keep on dancing like you ain't got a choice."
  },

  // === ATMOSPHERIC ROAD ESCAPES & DRIVE TUNES ===
  {
    id: "drive_weeknd",
    title: "Blinding Lights",
    artist: "The Weeknd",
    album: "After Hours",
    genre: "Synthwave / Drive",
    durationMs: 200000,
    imageUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    features: { danceability: 0.75, energy: 0.80, valence: 0.65, acousticness: 0.00, tempo: 171, popularity: 98 },
    releaseYear: 2020,
    lyricsKeywords: ["drive", "highway", "midnight", "weeknd", "lights", "blinding", "retro", "neon"],
    lyrics: "I've been on my own for long enough, maybe you can show me how to love. I look around and Sin City's cold and empty, no one's around to judge me. I can't sleep until I feel your touch."
  },
  {
    id: "drive_m83",
    title: "Midnight City",
    artist: "M83",
    album: "Hurry Up, We're Dreaming",
    genre: "Synthwave / Drive",
    durationMs: 243000,
    imageUrl: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
    features: { danceability: 0.70, energy: 0.78, valence: 0.52, acousticness: 0.01, tempo: 105, popularity: 84 },
    releaseYear: 2011,
    lyricsKeywords: ["drive", "city", "midnight", "synthwave", "saxophone", "m83", "retro", "highway"],
    lyrics: "Waiting in a car, waiting for a ride in the dark. The night city grows, look at the neon rows. The streets are alive, we ride to survive inside the golden grid."
  },
  {
    id: "drive_kavinsky",
    title: "Nightcall",
    artist: "Kavinsky",
    album: "OutRun",
    genre: "Synthwave / Drive",
    durationMs: 259000,
    imageUrl: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
    features: { danceability: 0.82, energy: 0.88, valence: 0.39, acousticness: 0.03, tempo: 116, popularity: 81 },
    releaseYear: 2013,
    lyricsKeywords: ["drive", "kavinsky", "nightcall", "cyberpunk", "retro", "neon", "highway", "midnight"],
    lyrics: "I'm giving you a night call to tell you how I feel. I want to drive you through the night, down the neon hills. There's something inside you that is hard to explain, a silver drive through the rain."
  },
  {
    id: "drive_tswift",
    title: "Style",
    artist: "Taylor Swift",
    album: "1989",
    genre: "Synthwave / Drive",
    durationMs: 231000,
    imageUrl: "https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
    features: { danceability: 0.78, energy: 0.79, valence: 0.48, acousticness: 0.00, tempo: 95, popularity: 90 },
    releaseYear: 2014,
    lyricsKeywords: ["drive", "style", "cruising", "highway", "taylor", "midnight", "romantic", "pop"],
    lyrics: "Midnight, you come and pick me up, no headlights. Long drive, could end in burning flames or paradise. You got that James Dean daydream look in your eye, and I got that red lip classic thing that you like."
  },
  {
    id: "drive_daftpunk",
    title: "Instant Crush",
    artist: "Daft Punk ft. Julian Casablancas",
    album: "Random Access Memories",
    genre: "Synthwave / Drive",
    durationMs: 337000,
    imageUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    features: { danceability: 0.78, energy: 0.81, valence: 0.52, acousticness: 0.04, tempo: 110, popularity: 91 },
    releaseYear: 2013,
    lyricsKeywords: ["drive", "daft", "crush", "synth", "vocoder", "melancholy", "trending", "highway"],
    lyrics: "And I will take you any way you want, I will lay down with you if you say it's done. I don't wanna play the game of who is smart, or who is right, or who has a broken heart. A late night drive with an instant crush."
  },
  {
    id: "drive_frankocean",
    title: "Pink + White",
    artist: "Frank Ocean",
    album: "Blonde",
    genre: "Synthwave / Drive",
    durationMs: 184000,
    imageUrl: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    features: { danceability: 0.55, energy: 0.54, valence: 0.55, acousticness: 0.67, tempo: 80, popularity: 94 },
    releaseYear: 2016,
    lyricsKeywords: ["drive", "ocean", "pink", "white", "acoustic", "sunset", "trending", "highway", "chill"],
    lyrics: "That's the way everyday goes, every time we driving around. If you could fly then you'd feel south. Up ahead, the pink and white clouds in the horizon line as we cruise through the warm breeze."
  },
  {
    id: "drive_lanadelrey",
    title: "West Coast",
    artist: "Lana Del Rey",
    album: "Ultraviolence",
    genre: "Synthwave / Drive",
    durationMs: 257000,
    imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    features: { danceability: 0.51, energy: 0.44, valence: 0.35, acousticness: 0.12, tempo: 123, popularity: 88 },
    releaseYear: 2014,
    lyricsKeywords: ["drive", "lana", "coast", "california", "moody", "sunset", "coastal", "trending", "highway"],
    lyrics: "Down on the West Coast they got their icon, their silver screens. I can see my baby swing, his music's sweet as cherry wine. Driving down the coastal highway as the sun sets over the dark blue ocean waves."
  },
  {
    id: "drive_rufus",
    title: "Innerbloom",
    artist: "RÜFÜS DU SOL",
    album: "Bloom",
    genre: "Synthwave / Drive",
    durationMs: 578000,
    imageUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    features: { danceability: 0.68, energy: 0.68, valence: 0.32, acousticness: 0.05, tempo: 122, popularity: 85 },
    releaseYear: 2016,
    lyricsKeywords: ["drive", "rufus", "innerbloom", "melancholy", "electronic", "midnight", "hypnotic", "trending"],
    lyrics: "If you want me, if you need me, I'm yours. Just let me stay here, let me bloom. Driving through the desert grid under a canopy of bright stardust. Deep electronic frequencies guiding the journey."
  },

  // === TROPICAL SINGING & FEEL-GOOD SHOWER VIBES ===
  {
    id: "shower_miley",
    title: "Flowers",
    artist: "Miley Cyrus",
    album: "Endless Summer Vacation",
    genre: "Pop / Shower",
    durationMs: 200000,
    imageUrl: "https://images.unsplash.com/photo-1504196606672-aef5c9cefc92?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3",
    features: { danceability: 0.87, energy: 0.68, valence: 0.65, acousticness: 0.06, tempo: 118, popularity: 95 },
    releaseYear: 2023,
    lyricsKeywords: ["shower", "feel-good", "miley", "flowers", "singing", "splash", "happy"],
    lyrics: "We were good, we were gold, kinda dream that can't be sold. Started to cry but then remembered I... I can buy myself flowers, write my name in the sand, talk to myself for hours, say things you don't understand!"
  },
  {
    id: "shower_harry",
    title: "As It Was",
    artist: "Harry Styles",
    album: "Harry's House",
    genre: "Pop / Shower",
    durationMs: 167000,
    imageUrl: "https://images.unsplash.com/photo-1520110120185-6078d194e523?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3",
    features: { danceability: 0.74, energy: 0.73, valence: 0.66, acousticness: 0.12, tempo: 174, popularity: 93 },
    releaseYear: 2022,
    lyricsKeywords: ["shower", "feel-good", "harry", "asitwas", "water", "singing", "grooves", "tempo"],
    lyrics: "Holdin' me back, gravity's holdin' me back. I want you to hold out the palm of your hand. Why are we sitting on the floor? In this world, it's just us, you know it's not the same as it was!"
  },
  {
    id: "shower_tyla",
    title: "Water",
    artist: "Tyla",
    album: "Tyla",
    genre: "Pop / Shower",
    durationMs: 200000,
    imageUrl: "https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3",
    features: { danceability: 0.85, energy: 0.75, valence: 0.82, acousticness: 0.09, tempo: 117, popularity: 90 },
    releaseYear: 2023,
    lyricsKeywords: ["shower", "water", "tyla", "splash", "afrobeats", "tropical", "singing", "feel-good"],
    lyrics: "Make me sweat, make me hotter, make me lose my breath, make me water! Can you keep up the tempo? Let the water pour down, steam in the mirror, singing at the top of our lungs."
  },
  {
    id: "shower_dua",
    title: "Levitating",
    artist: "Dua Lipa",
    album: "Future Nostalgia",
    genre: "Pop / Shower",
    durationMs: 203000,
    imageUrl: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3",
    features: { danceability: 0.83, energy: 0.84, valence: 0.91, acousticness: 0.02, tempo: 103, popularity: 89 },
    releaseYear: 2020,
    lyricsKeywords: ["shower", "singing", "dua", "levitating", "happy", "grooves", "disco", "tropical"],
    lyrics: "If you wanna run away with me, I know a galaxy, and I can take you for a ride. I had a premonition that we fell into a rhythm, where the music don't stop for life. Glitter in the sky, glitter in my eyes, shining just the way I like."
  },

  // === INTELLECTUAL CALM & LO-FI STUDY HAVENS ===
  {
    id: "study_fkj",
    title: "Ylang Ylang",
    artist: "FKJ",
    album: "Ylang Ylang EP",
    genre: "Lo-Fi / Study",
    durationMs: 215000,
    imageUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-13.mp3",
    features: { danceability: 0.35, energy: 0.22, valence: 0.38, acousticness: 0.88, tempo: 75, popularity: 82 },
    releaseYear: 2019,
    lyricsKeywords: ["study", "focus", "fkj", "relax", "calm", "lofi", "acoustic", "instrumental"],
    lyrics: "[Instrumental] Soft cascading piano melodies accompanied by a lush, warm synth bed and delicate environmental rain textures. Perfectly formulated to calm neural waves."
  },
  {
    id: "study_xx",
    title: "Intro",
    artist: "The xx",
    album: "xx",
    genre: "Lo-Fi / Study",
    durationMs: 128000,
    imageUrl: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-14.mp3",
    features: { danceability: 0.61, energy: 0.38, valence: 0.52, acousticness: 0.15, tempo: 120, popularity: 80 },
    releaseYear: 2009,
    lyricsKeywords: ["study", "focus", "intro", "xx", "minimal", "relax", "guitars", "instrumental"],
    lyrics: "[Instrumental] A legendary looping minimal guitar chord progression supported by a deep, slow sub-bass heart-beat and a soft double-hand-clap snare. An icon of focus music."
  },
  {
    id: "study_sofia",
    title: "Coffee Breath",
    artist: "Sofia Mills",
    album: "Coffee Breath",
    genre: "Lo-Fi / Study",
    durationMs: 180000,
    imageUrl: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-15.mp3",
    features: { danceability: 0.50, energy: 0.25, valence: 0.40, acousticness: 0.82, tempo: 80, popularity: 78 },
    releaseYear: 2020,
    lyricsKeywords: ["study", "cozy", "relax", "sofia", "coffee", "acoustic", "lofi", "focus"],
    lyrics: "Woke up with your coffee breath, wrap your arms around my neck. You look so cute in my oversized sweater, studying in the corner while the rain gets heavier. Let the pages turn slowly."
  },
  {
    id: "study_debussy",
    title: "Clair de Lune (Lofi Chill)",
    artist: "Claude Debussy / ChillHop",
    album: "Lofi Classical",
    genre: "Lo-Fi / Study",
    durationMs: 210000,
    imageUrl: "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=400&auto=format&fit=crop&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-16.mp3",
    features: { danceability: 0.40, energy: 0.18, valence: 0.30, acousticness: 0.95, tempo: 70, popularity: 81 },
    releaseYear: 2022,
    lyricsKeywords: ["study", "focus", "lofi", "debussy", "classical", "relax", "calm", "cozy"],
    lyrics: "[Instrumental] Claude Debussy's classical masterpiece Clair de Lune spun into a mellow lo-fi chillhop beat, combining timeless piano chords with a dusty vinyl crackle."
  }
];

// Normalize tempo values (assuming range of 40 BPM to 200 BPM)
export function normalizeTempo(tempo: number): number {
  const minTempo = 40;
  const maxTempo = 200;
  return Math.max(0, Math.min(1, (tempo - minTempo) / (maxTempo - minTempo)));
}

/**
 * Computes Cosine Similarity between two numeric feature arrays of equal length.
 * Cosine Similarity = (A • B) / (||A|| ||B||)
 */
export function calculateCosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length) return 0;
  
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Converts a track's audio features into a 6-dimensional array for mathematical calculations.
 * Features: [danceability, energy, valence, acousticness, normalizedTempo, popularity/100]
 */
export function trackToVector(features: AudioFeatures): number[] {
  return [
    features.danceability * 1.5, // Amplified weight for primary indicators
    features.energy * 1.5,
    features.valence * 1.2,
    features.acousticness * 1.0,
    normalizeTempo(features.tempo) * 1.0,
    (features.popularity / 100) * 0.5 // Lower weight for popularity to focus on musicology
  ];
}

/**
 * Computes Keyword Semantic Overlap (Jaccard similarity style + keyword intersections)
 */
export function calculateKeywordOverlap(keywordsA: string[], keywordsB: string[]): number {
  const setA = new Set(keywordsA.map(k => k.toLowerCase()));
  const setB = new Set(keywordsB.map(k => k.toLowerCase()));
  
  const intersectionSum = [...setA].filter(k => setB.has(k)).length;
  const unionSum = new Set([...setA, ...setB]).size;
  
  if (unionSum === 0) return 0;
  return intersectionSum / unionSum;
}

/**
 * Generates an implicit User Preference Vector representing user target features.
 * Takes user listening events (likes, skips, full plays) and yields a weighted feature vector.
 */
export interface FeedbackHistory {
  likedIds: string[];
  skippedIds: string[];
  playedCounts: Record<string, number>; // trackId -> count
}

export function computeUserAffinityVector(history: FeedbackHistory): AudioFeatures {
  const defaultVector: AudioFeatures = {
    danceability: 0.6,
    energy: 0.6,
    valence: 0.5,
    acousticness: 0.4,
    tempo: 105,
    popularity: 70
  };

  const tracks = TRACKS_DATABASE;
  let totalWeight = 0;

  // Initial sum configuration
  const sum = { danceability: 0, energy: 0, valence: 0, acousticness: 0, tempo: 0, popularity: 0 };

  // Calculate premium positive signals (liked songs weight: 2.5x, playcounts weight: 1.0x)
  tracks.forEach(track => {
    let weight = 0;
    if (history.likedIds.includes(track.id)) weight += 3.0;
    
    const count = history.playedCounts[track.id] || 0;
    weight += count * 1.2;

    if (history.skippedIds.includes(track.id)) {
      weight -= 2.0; // Heavy negative adjustment
    }

    if (weight !== 0) {
      sum.danceability += track.features.danceability * weight;
      sum.energy += track.features.energy * weight;
      sum.valence += track.features.valence * weight;
      sum.acousticness += track.features.acousticness * weight;
      sum.tempo += track.features.tempo * weight;
      sum.popularity += track.features.popularity * weight;
      totalWeight += weight;
    }
  });

  if (totalWeight <= 0) {
    return defaultVector;
  }

  return {
    danceability: Math.max(0, Math.min(1, sum.danceability / totalWeight)),
    energy: Math.max(0, Math.min(1, sum.energy / totalWeight)),
    valence: Math.max(0, Math.min(1, sum.valence / totalWeight)),
    acousticness: Math.max(0, Math.min(1, sum.acousticness / totalWeight)),
    tempo: Math.max(60, Math.min(180, sum.tempo / totalWeight)),
    popularity: Math.max(0, Math.min(100, sum.popularity / totalWeight))
  };
}

/**
 * KNN Collaborative filtering (cohort alignment).
 * Recommends tracks that similar mock "listening cohorts" also enjoyed.
 */
export interface UserVibePersona {
  name: string;
  avatar: string;
  preferences: AudioFeatures;
  playlistIds: string[];
}

// Fixed mock listener cohorts (recursively processed by KNN algorithm)
export const VIBE_PERSONAS: UserVibePersona[] = [
  {
    name: "Cyber Alchemist",
    avatar: "🤖",
    preferences: { danceability: 0.78, energy: 0.88, valence: 0.5, acousticness: 0.03, tempo: 130, popularity: 75 },
    playlistIds: ["synth_02", "tech_01", "synth_03"]
  },
  {
    name: "Rainy Cafe Wanderer",
    avatar: "☕",
    preferences: { danceability: 0.45, energy: 0.28, valence: 0.45, acousticness: 0.85, tempo: 78, popularity: 80 },
    playlistIds: ["lofi_01", "lofi_02", "lofi_03", "indie_01"]
  },
  {
    name: "Heartbroken Romantic",
    avatar: "💔",
    preferences: { danceability: 0.35, energy: 0.25, valence: 0.28, acousticness: 0.90, tempo: 72, popularity: 82 },
    playlistIds: ["cinema_01", "lofi_02", "indie_02", "lofi_01"]
  },
  {
    name: "High Adrenaline Gym Rat",
    avatar: "🔥",
    preferences: { danceability: 0.65, energy: 0.94, valence: 0.4, acousticness: 0.01, tempo: 145, popularity: 65 },
    playlistIds: ["rock_01", "rock_02", "tech_01", "synth_02"]
  },
  {
    name: "Sunshine Pop Dreamer",
    avatar: "🌅",
    preferences: { danceability: 0.82, energy: 0.78, valence: 0.85, acousticness: 0.12, tempo: 118, popularity: 86 },
    playlistIds: ["pop_01", "pop_02", "synth_03", "indie_01"]
  }
];

export interface RecommendationOutput {
  track: Track;
  overallScore: number;
  reasons: string[];
  similarToTrackId?: string;
  algorithmParts: {
    contentScore: number;
    userAffinityScore: number;
    collaborativeScore: number;
    keywordScore: number;
  };
}

/**
 * Recommends songs with scores broken down into Content, User Affinity, Collaborative, and Jaccard Keyword overlaps.
 */
export function getAIRecommendations(
  userHistory: FeedbackHistory,
  userSelectedMood?: string,
  targetFeatures?: Partial<AudioFeatures>
): RecommendationOutput[] {
  
  // 1. Calculate the active listener's affinity vector
  const userAffinity = computeUserAffinityVector(userHistory);
  const userAffinityVector = trackToVector(userAffinity);

  // 2. Map explicit overrides (e.g., slider adjustments, mood mappings)
  const targetedFeatures = { ...userAffinity, ...targetFeatures };
  const targetVector = trackToVector(targetedFeatures);

  // 3. KNN Collaborative Calculation (Calculate cohort similarity)
  const personaSimilarities = VIBE_PERSONAS.map(p => {
    const sim = calculateCosineSimilarity(targetVector, trackToVector(p.preferences));
    return { persona: p, similarity: sim };
  }).sort((a, b) => b.similarity - a.similarity);

  const nearestNeighbours = personaSimilarities.slice(0, 2); // K = 2

  // 4. Calculate recommendations for ALL items in database
  const outputs: RecommendationOutput[] = TRACKS_DATABASE.map(track => {
    const trackVector = trackToVector(track.features);

    // B1: Content similarity to User Affinity/Target Vector
    const userAffinityScore = calculateCosineSimilarity(targetVector, trackVector);

    // B2: Cosine Similarity to User's Liked Tracks (Content Filtering)
    let maxContentTrackScore = 0;
    let closestLikedId: string | undefined = undefined;

    userHistory.likedIds.forEach(likedId => {
      const likedTrack = TRACKS_DATABASE.find(t => t.id === likedId);
      if (likedTrack) {
        const score = calculateCosineSimilarity(trackToVector(likedTrack.features), trackVector);
        if (score > maxContentTrackScore) {
          maxContentTrackScore = score;
          closestLikedId = likedId;
        }
      }
    });

    // B3: Collaborative Scoring (Average of similarity with nearest cohorts, weighted by if they liked the track)
    let collaborativeScoreSum = 0;
    let totalNeighbourWeights = 0;

    nearestNeighbours.forEach(nn => {
      const cohortSim = nn.similarity;
      const isSongInPlaylist = nn.persona.playlistIds.includes(track.id);
      collaborativeScoreSum += cohortSim * (isSongInPlaylist ? 1.0 : 0.1);
      totalNeighbourWeights += cohortSim;
    });

    const collaborativeScore = totalNeighbourWeights > 0 ? (collaborativeScoreSum / totalNeighbourWeights) : 0.5;

    // B4: Keyword / Mood Overlap
    let keywordScore = 0.5;
    if (userSelectedMood) {
      const moodLower = userSelectedMood.toLowerCase();
      // Simple custom bag-of-words similarity
      const moodKeywords = moodLower.split(/\x20+/);
      const matched = track.lyricsKeywords.filter(kw => 
        moodKeywords.some(mw => mw.includes(kw) || kw.includes(mw))
      ).length;
      keywordScore = 0.5 + (matched * 0.15);
      if (keywordScore > 1.0) keywordScore = 1.0;
    }

    // Combine into a hybrid ensemble score (Weighted blend)
    const w1 = 0.40; // Target/User Affinity weights
    const w2 = 0.25; // Content-Based Liked weights
    const w3 = 0.20; // KNN Collaborative filtering weight
    const w4 = 0.15; // NLP Keyword/Mood weight

    let overallScore = (userAffinityScore * w1) + (maxContentTrackScore * w2) + (collaborativeScore * w3) + (keywordScore * w4);

    // Apply strict penalization threshold for skipped files
    if (userHistory.skippedIds.includes(track.id)) {
      overallScore *= 0.15; // De-prioritize heavily
    }

    // Boost score if requested mood category exactly matches track genre
    if (userSelectedMood && track.genre.toLowerCase().includes(userSelectedMood.toLowerCase())) {
      overallScore += 0.08;
    }

    overallScore = Math.max(0, Math.min(1, overallScore));

    // Construct explanation reasons
    const reasons: string[] = [];
    if (historyContains(userHistory.likedIds, track.id)) {
      reasons.push("You previously liked this track");
    } else {
      if (userAffinityScore > 0.85) {
        reasons.push(`Perfect match for your visual audio footprint`);
      }
      if (closestLikedId) {
        const refTrack = TRACKS_DATABASE.find(t => t.id === closestLikedId);
        if (refTrack && maxContentTrackScore > 0.88) {
          reasons.push(`Acoustically matches your favorite '${refTrack.title}'`);
        }
      }
      if (nearestNeighbours.some(nn => nn.persona.playlistIds.includes(track.id))) {
        const pName = nearestNeighbours.find(nn => nn.persona.playlistIds.includes(track.id))?.persona.name;
        reasons.push(`Popular in the ${pName} cohort`);
      }
      if (keywordScore > 0.6) {
        reasons.push(`Aligns with your mood context ('${userSelectedMood}')`);
      }
    }

    if (reasons.length === 0) {
      reasons.push("Based on signature harmonic characteristics");
    }

    return {
      track,
      overallScore,
      reasons: reasons.slice(0, 3),
      similarToTrackId: closestLikedId,
      algorithmParts: {
        contentScore: maxContentTrackScore,
        userAffinityScore,
        collaborativeScore,
        keywordScore
      }
    };
  });

  // Sort by final hybrid score descending, omitting skipped items unless desperate
  return outputs.sort((a, b) => b.overallScore - a.overallScore);
}

function historyContains(arr: string[], val: string): boolean {
  return arr.includes(val);
}
