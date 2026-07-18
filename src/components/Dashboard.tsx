import React, { useState } from "react";
import { 
  Play, 
  Pause, 
  Flame, 
  Heart, 
  Headphones, 
  Search, 
  Plus, 
  Filter, 
  Sliders, 
  ChevronRight, 
  Music, 
  Zap, 
  User, 
  Clock, 
  Link2, 
  Loader2, 
  CheckCircle2, 
  AlertCircle, 
  Compass, 
  Disc,
  Check,
  Info
} from "lucide-react";
import { Track, RecommendationOutput, UserSession } from "../types";

interface DashboardProps {
  tracks: Track[];
  onTrackSelect: (track: Track, andPlay: boolean) => void;
  currentTrack: Track | null;
  isPlaying: boolean;
  likedSongIds: string[];
  skippedSongIds: string[];
  recommendations: RecommendationOutput[];
  onOpenLyricsAnalyst: (track: Track) => void;
  userSession: UserSession;
  spotifyStatus: {
    connected: boolean;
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
  } | null;
  onRefreshSpotifyStatus: () => void;
  onRefreshRecommendations: () => void;
}

export default function Dashboard({
  tracks,
  onTrackSelect,
  currentTrack,
  isPlaying,
  likedSongIds,
  skippedSongIds,
  recommendations,
  onOpenLyricsAnalyst,
  userSession,
  spotifyStatus,
  onRefreshSpotifyStatus,
  onRefreshRecommendations
}: DashboardProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("All");
  
  // Dynamic sensory atmosphere mood selector
  const [activeAuraZone, setActiveAuraZone] = useState<"quartz" | "lotus" | "amethyst">("quartz");

  // AI Training local state
  const [trainingLoader, setTrainingLoader] = useState(false);
  const [trainingStep, setTrainingStep] = useState("");
  const [trainingError, setTrainingError] = useState<string | null>(null);

  // Direct Spotify input simulation state
  const [directSpotifyId, setDirectSpotifyId] = useState("");
  const [directSubmitting, setDirectSubmitting] = useState(false);

  const handleSimulateSync = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!directSpotifyId.trim()) return;
    setDirectSubmitting(true);
    setTrainingError(null);
    try {
      const response = await fetch("/api/spotify/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: userSession.username,
          spotifyIdentifier: directSpotifyId.trim(),
          auraZone: activeAuraZone
        })
      });
      if (!response.ok) {
        throw new Error("Simulation link service error.");
      }
      onRefreshSpotifyStatus();
      onRefreshRecommendations();
      setDirectSpotifyId("");
    } catch (err: any) {
      setTrainingError("Direct sync simulation failed: " + err.message);
    } finally {
      setDirectSubmitting(false);
    }
  };

  const genres = ["All", "Gym / Energetic", "Synthwave / Drive", "Pop / Shower", "Lo-Fi / Study", "Synthwave", "Lo-Fi Lounge", "Metal / Rock", "Cinematic / Classical", "Indie / Folk", "Pop / Dance", "Techno / Electronic"];

  const filteredTracks = tracks.filter((track) => {
    const matchesKeyword =
      track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      track.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
      track.album.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesGenre = selectedGenre === "All" || track.genre === selectedGenre;
    const notSkipped = !skippedSongIds.includes(track.id);

    return matchesKeyword && matchesGenre && notSkipped;
  });

  const totalLikesCount = likedSongIds.length;
  const popularPlayCount = Object.values(userSession.playCounts).reduce((acc, curr) => acc + curr, 0);

  // Trigger Spotify Connect Popup Flow
  const handleConnectSpotify = async () => {
    try {
      setTrainingError(null);
      const res = await fetch(`/api/auth/spotify-url?username=${userSession.username}&origin=${encodeURIComponent(window.location.origin)}`);
      const data = await res.json();
      if (data.url) {
        // Center the popup screen
        const width = 500;
        const height = 650;
        const left = window.screenX + (window.innerWidth - width) / 2;
        const top = window.screenY + (window.innerHeight - height) / 2;
        window.open(data.url, "spotify_auth", `width=${width},height=${height},left=${left},top=${top}`);
      } else {
        setTrainingError("Failed to initiate Spotify connection endpoint.");
      }
    } catch (err: any) {
      console.error("Spotify popup error:", err);
      setTrainingError("Failed to open connection request popup: " + err.message);
    }
  };

  // Trigger server-side Gemini Machine Learning Habit Training
  const handleSynthesizeHabits = async () => {
    setTrainingLoader(true);
    setTrainingError(null);
    
    const steps = [
      "Extracting 6D track acoustic velocities...",
      "Aligning playlist habits with collaborative cohorts...",
      "Mapping cosmic valences via Gemini AI...",
      "Finalizing calibrated target reference vectors..."
    ];

    try {
      // Animate the training steps for a highly polished ML feel
      for (let i = 0; i < steps.length - 1; i++) {
        setTrainingStep(steps[i]);
        await new Promise((r) => setTimeout(r, 900));
      }
      setTrainingStep(steps[steps.length - 1]);

      const response = await fetch("/api/spotify/train", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: userSession.username })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Acoustic habit training crashed.");
      }

      await response.json();
      onRefreshSpotifyStatus();
      onRefreshRecommendations();
    } catch (err: any) {
      console.error("Spotify habit synthesis error:", err);
      setTrainingError(err.message || "Failed to train core recommendation vectors.");
    } finally {
      setTrainingLoader(false);
      setTrainingStep("");
    }
  };

  // Track state for click audio-resonance preview inside the flowing capsules
  const [simulatedFrequency, setSimulatedFrequency] = useState<string>("Dune Resonance (432Hz)");

  return (
    <div id="dashboard-viewport" className="pb-32 font-sans text-[#1a1218] flex flex-col gap-8 w-full relative">
      
      {/* IRIDESCENT TRANSLUCENT DRIFTING GLASS ORBS (AURAEL LIQUID-GLASS DEPTH) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 select-none">
        
        {/* Iridescent bubble 1 */}
        <div className="absolute top-[8%] left-[2%] w-36 h-36 rounded-full glass-bubble-orb molten-blob-1 opacity-70 animate-drift-bubble-1 z-0">
          <div className="absolute top-4 right-6 w-5 h-2 bg-white/60 rounded-full blur-[1px] rotate-[22deg]"></div>
        </div>

        {/* Iridescent bubble 2 */}
        <div className="absolute top-[55%] right-[-3%] w-48 h-48 rounded-full glass-bubble-orb molten-blob-2 opacity-[0.65] animate-drift-bubble-2 z-0">
          <div className="absolute top-8 right-10 w-8 h-3.5 bg-white/70 rounded-full blur-[2px] rotate-[15deg]"></div>
        </div>

        {/* Small background bead */}
        <div className="absolute bottom-[20%] left-[10%] w-16 h-16 rounded-full glass-bubble-orb molten-blob-3 opacity-60 animate-float-medium z-0">
          <div className="absolute top-1.5 right-2.5 w-2 h-1 bg-white/80 rounded-full blur-[1px] rotate-[30deg]"></div>
        </div>

        {/* Decorative elements behind content */}
        <div className="absolute top-[35%] left-[45%] w-20 h-20 rounded-full bg-[#9b7eb8]/5 border border-[#c8aac3]/25 animate-pulse duration-[10000ms] blur-sm"></div>
      </div>

      {/* COCKPIT HERO BANNER - Overhauled with editorial space-cyber typography & molten structure */}
      <div 
        className={`relative overflow-hidden p-8 md:p-10 border rounded-[40px] shadow-2xl flex flex-col xl:flex-row items-center justify-between gap-8 z-10 transition-all duration-700 ${
          activeAuraZone === "quartz" 
            ? "glass-liquid bg-gradient-to-br from-[#d98a8a]/20 via-[#9b7eb8]/10 to-white/40 shadow-[0_15px_45px_-10px_rgba(155,126,184,0.15)] border-[#d98a8a]/30 text-[#1a1218]"
            : activeAuraZone === "lotus"
            ? "glass-liquid bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-white/40 shadow-[0_15px_45px_-10px_rgba(16,185,129,0.15)] border-emerald-500/20 text-[#1a1218]"
            : "glass-liquid bg-gradient-to-br from-indigo-500/15 via-[#9b7eb8]/10 to-white/40 shadow-[0_15px_45px_-10px_rgba(99,102,241,0.15)] border-violet-500/20 text-[#1a1218]"
        }`} 
        id="dashboard-hero-card"
      >
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-[#d98a8a]/10 via-white/5 to-transparent rounded-full blur-[110px] pointer-events-none"></div>

        <div className="flex-1 space-y-4 relative z-10" id="hero-pitch-set">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#9b7eb8]/10 border border-[#9b7eb8]/20 rounded-full text-[10px] font-bold text-[#9b7eb8] uppercase tracking-widest font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-[#9b7eb8] animate-ping"></span>
            AURAEL LIQUID MATRIX v2.5
          </div>

          <div className="space-y-2">
            <h2 className="text-5xl md:text-6xl font-black tracking-tight text-[#1a1218] leading-[1.05]">
              Experience Zone<span className="editorial-serif font-black text-[#d98a8a] text-coral-glow ml-1">Xza</span>
            </h2>
            <p className="text-sm uppercase font-mono tracking-widest text-[#9b7eb8] font-extrabold">
              Cognitive sound synthesis &bull; Active sandbox of @{userSession.username}
            </p>
          </div>

          <div className="space-y-3">
            <p className="max-w-xl text-base md:text-lg text-[#5c4a58]/95 leading-relaxed font-sans font-medium">
              Immerse yourself in a beautiful fluid music biome. We harmonize multi-dimensional vector similarities with collaborative audience neighborhoods. Customize your ambient state below or trigger your real Spotify habit model.
            </p>
          </div>

          {/* Quick Metrics display styled like luxurious product labels */}
          <div className="flex flex-wrap gap-3.5 pt-2" id="hero-quick-data-boards">
            <div className="px-5 py-3 bg-white/60 border border-[#c8aac3]/30 rounded-2xl flex items-center gap-3.5 shadow-sm hover:translate-y-[-1px] transition-transform duration-300">
              <div className="w-9 h-9 rounded-full bg-[#9b7eb8]/15 flex items-center justify-center text-[#9b7eb8]">
                <Headphones className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] text-[#9b7eb8] font-bold font-mono uppercase tracking-widest leading-none mb-1">Total Plays</p>
                <p className="text-sm font-extrabold font-mono text-[#1a1218]">{popularPlayCount || 0} Sessions</p>
              </div>
            </div>

            <div className="px-5 py-3 bg-white/60 border border-[#c8aac3]/30 rounded-2xl flex items-center gap-3.5 shadow-sm hover:translate-y-[-1px] transition-transform duration-300">
              <div className="w-9 h-9 rounded-full bg-[#d98a8a]/15 flex items-center justify-center text-[#d98a8a]">
                <Heart className="w-5 h-5 fill-[#d98a8a]" />
              </div>
              <div>
                <p className="text-[11px] text-[#9b7eb8] font-bold font-mono uppercase tracking-widest leading-none mb-1">Favorites</p>
                <p className="text-sm font-extrabold font-mono text-[#1a1218]">{totalLikesCount} Audio Tags</p>
              </div>
            </div>

            <div className="px-5 py-3 bg-white/60 border border-[#c8aac3]/30 rounded-2xl flex items-center gap-3.5 shadow-sm hover:translate-y-[-1px] transition-transform duration-300">
              <div className="w-9 h-9 rounded-full bg-amber-500/15 flex items-center justify-center text-amber-600">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] text-[#9b7eb8] font-bold font-mono uppercase tracking-widest leading-none mb-1">Active Vibe</p>
                <span className="text-sm font-extrabold text-[#d98a8a] uppercase font-mono">
                  {spotifyStatus?.trainedData ? "SPOTIFY AI" : activeAuraZone.toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* FLOWING CAPSULE PILOT (THE INTEGRATED INTERACTIVE OPTION FLOW COLUMN FROM PRESET) */}
        <div className="relative w-full xl:w-72 bg-white/70 border border-[#c8aac3]/30 p-5 rounded-[28px] shadow-2xl flex flex-col gap-3" id="hero-flowing-capsules-panel">
          <p className="text-[10px] font-bold font-mono text-[#9b7eb8] uppercase tracking-widest border-b border-[#c8aac3]/20 pb-2 mb-1 flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-[#d98a8a]" />
            Ambient Resonator Flow
          </p>

          {/* Connected floating interactive pills (just like Stays/Flights in Ref Image) */}
          <button 
            onClick={() => { setActiveAuraZone("quartz"); setSimulatedFrequency("Dune Resonance (432Hz)"); }}
            className={`w-full p-3 rounded-full flex items-center justify-between text-left transition-all duration-500 hover:scale-[1.03] cursor-pointer ${
              activeAuraZone === "quartz" 
                ? "bg-gradient-to-r from-[#d98a8a] to-[#9b7eb8] text-white shadow-lg shadow-[#d98a8a]/20" 
                : "bg-white/50 text-[#5c4a58] border border-[#c8aac3]/15 hover:bg-white/80"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${activeAuraZone === "quartz" ? "bg-white/20 text-white" : "bg-[#9b7eb8]/15 text-[#9b7eb8]"}`}>
                <span className="text-xs font-mono">01</span>
              </div>
              <div>
                <h4 className="text-xs font-bold tracking-wide">Quartz Shimmer</h4>
                <p className={`text-[9px] font-medium leading-none ${activeAuraZone === "quartz" ? "text-white/80" : "text-[#9b7eb8]/70"}`}>Warm Sunset &bull; Dry Sand</p>
              </div>
            </div>
            <div className={`w-2 h-2 rounded-full ${activeAuraZone === "quartz" ? "bg-white animate-ping" : "bg-transparent"}`}></div>
          </button>

          <button 
            onClick={() => { setActiveAuraZone("lotus"); setSimulatedFrequency("Foliage Dew (528Hz)"); }}
            className={`w-full p-3 rounded-full flex items-center justify-between text-left transition-all duration-500 hover:scale-[1.03] cursor-pointer ${
              activeAuraZone === "lotus" 
                ? "bg-gradient-to-r from-emerald-650 to-teal-600 text-white shadow-lg shadow-emerald-500/20" 
                : "bg-white/50 text-[#5c4a58] border border-[#c8aac3]/15 hover:bg-white/80"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${activeAuraZone === "lotus" ? "bg-white/20 text-white" : "bg-emerald-100 text-emerald-800"}`}>
                <span className="text-xs font-mono">02</span>
              </div>
              <div>
                <h4 className="text-xs font-bold tracking-wide">Lotus Garden</h4>
                <p className={`text-[9px] font-medium leading-none ${activeAuraZone === "lotus" ? "text-white/80" : "text-[#9b7eb8]/70"}`}>Spring Dew &bull; Pink Sage</p>
              </div>
            </div>
            <div className={`w-2 h-2 rounded-full ${activeAuraZone === "lotus" ? "bg-white animate-ping" : "bg-transparent"}`}></div>
          </button>

          <button 
            onClick={() => { setActiveAuraZone("amethyst"); setSimulatedFrequency("Velvet Dreamscape (396Hz)"); }}
            className={`w-full p-3 rounded-full flex items-center justify-between text-left transition-all duration-500 hover:scale-[1.03] cursor-pointer ${
              activeAuraZone === "amethyst" 
                ? "bg-gradient-to-r from-[#9b7eb8] to-[#9b7eb8]/80 text-white shadow-lg shadow-[#9b7eb8]/20" 
                : "bg-white/50 text-[#5c4a58] border border-[#c8aac3]/15 hover:bg-white/80"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${activeAuraZone === "amethyst" ? "bg-white/20 text-white" : "bg-[#9b7eb8]/15 text-[#9b7eb8]"}`}>
                <span className="text-xs font-mono">03</span>
              </div>
              <div>
                <h4 className="text-xs font-bold tracking-wide">Amethyst Dust</h4>
                <p className={`text-[9px] font-medium leading-none ${activeAuraZone === "amethyst" ? "text-white/85" : "text-[#9b7eb8]/70"}`}>Indigo Mood &bull; Velvet Rain</p>
              </div>
            </div>
            <div className={`w-2 h-2 rounded-full ${activeAuraZone === "amethyst" ? "bg-white animate-ping" : "bg-transparent"}`}></div>
          </button>

          {/* Simulated frequency monitor */}
          <div className="bg-[#9b7eb8]/5 rounded-2xl p-2.5 mt-1 border border-[#c8aac3]/25 text-center shadow-md">
            <span className="text-[8px] font-bold font-mono tracking-widest text-[#9b7eb8] uppercase block leading-none mb-1">Acoustic Signal Calibration</span>
            <span className="text-[10px] font-bold text-[#1a1218] tracking-tight inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#d98a8a] animate-pulse"></span>
              {activeAuraZone === "quartz" ? "Dune Resonance (432Hz)" : activeAuraZone === "lotus" ? "Foliage Dew (528Hz)" : "Velvet Dreamscape (396Hz)"}
            </span>
          </div>
        </div>

      </div>

      {/* SENSORY INSTRUMENTS / SPOTIFY WORKBENCH (Addressing exact connection problems) */}
      <section id="spotify-habit-workbench" className="z-10">
        <div className="rounded-[40px] overflow-hidden glass-liquid border border-[#c8aac3]/25 p-6 md:p-8 shadow-2xl relative">
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-gradient-to-bl from-emerald-500/5 via-teal-500/5 to-transparent rounded-full blur-[90px] pointer-events-none"></div>
          
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-6 border-b border-[#c8aac3]/20">
            <div className="space-y-2 max-w-xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-xs font-mono uppercase font-extrabold text-emerald-750 tracking-wider">
                Spotify Developer Client Configured
              </span>
              <h3 className="text-3xl font-black text-[#1a1218] leading-tight">
                Identify Spotify Taste <span className="editorial-serif text-[#d98a8a] font-black text-coral-glow ml-1">Fingerprints</span>
              </h3>
              <p className="text-sm md:text-base text-[#5c4a58]/90 font-medium leading-relaxed">
                Unlock custom recommendations built precisely around your actual listening profile. If you have been having trouble logging in, please refer to the visual helpdesk guidelines below.
              </p>
            </div>

            <div>
              {!spotifyStatus?.connected ? (
                <div className="flex flex-col gap-3 items-end w-full sm:w-auto">
                  <button
                    onClick={handleConnectSpotify}
                    className="w-full sm:w-auto px-8 py-4 bg-emerald-600 hover:bg-emerald-550 font-sans font-bold text-white text-sm rounded-full flex items-center justify-center gap-2.5 transition-all shadow-lg shadow-emerald-650/25 hover:translate-y-[-2px] cursor-pointer"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping"></span>
                    Connect Real Spotify Client
                  </button>

                  <form onSubmit={handleSimulateSync} className="w-full sm:w-[320px] flex gap-2 items-center p-1.5 bg-white/80 rounded-full border border-emerald-500/30 shadow-2xl mt-1">
                    <input
                      type="text"
                      required
                      value={directSpotifyId}
                      onChange={(e) => setDirectSpotifyId(e.target.value)}
                      placeholder="Username, Email, or Phone"
                      className="flex-1 bg-transparent px-4 py-1.5 text-[11px] font-sans text-[#1a1218] outline-none placeholder:text-[#9b7eb8]/50 font-bold"
                    />
                    <button
                      type="submit"
                      disabled={directSubmitting}
                      className="px-4 py-2 bg-gradient-to-r from-emerald-650 to-teal-650 text-white font-sans font-bold text-[9px] uppercase tracking-wider rounded-full hover:brightness-110 shadow-lg disabled:opacity-50 cursor-pointer"
                    >
                      {directSubmitting ? "Syncing" : "Direct Link"}
                    </button>
                  </form>
                </div>
              ) : (
                <div className="flex items-center gap-3 bg-white/70 p-2.5 px-5 border border-[#c8aac3]/30 rounded-full shadow-xl">
                  {spotifyStatus.profile?.avatarUrl ? (
                    <img
                      src={spotifyStatus.profile.avatarUrl}
                      alt="Spotify profile"
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-full border border-emerald-450 shrink-0 animate-fade-in"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 flex items-center justify-center text-xs font-bold font-mono shrink-0">
                      {spotifyStatus.profile?.displayName.slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <h4 className="text-xs font-extrabold text-[#1a1218] leading-tight">
                      @{spotifyStatus.profile?.displayName}
                    </h4>
                     <span className="text-[9px] font-mono text-emerald-600 font-extrabold leading-none uppercase tracking-widest block mt-0.5 animate-pulse">
                      Spotify Linked &amp; Synced
                     </span>
                  </div>
                  <button
                    onClick={handleConnectSpotify}
                    className="text-[10px] text-[#9b7eb8] hover:underline font-bold px-1.5 focus:outline-none shrink-0"
                    title="Switch linked Spotify profile"
                  >
                    Change Account
                  </button>
                </div>
              )}
            </div>
          </div>

          {trainingError && (
            <div className="p-4 my-4 bg-red-500/10 border border-red-500/35 text-red-700 text-xs rounded-2xl flex items-center gap-3 font-medium animate-shake">
              <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-500" />
              <p className="flex-1 font-sans">{trainingError}</p>
            </div>
          )}

          {/* COMPREHENSIVE SPOTIFY CONNECTION HELPDESK & ERROR DIAGNOSIS */}
          {!spotifyStatus?.connected && (
            <div className="mt-6 bg-[#9b7eb8]/5 border border-[#c8aac3]/25 rounded-2xl p-4 flex gap-3.5 text-xs text-[#5c4a58] shadow-sm">
              <Info className="w-5 h-5 text-[#9b7eb8] shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <h4 className="font-bold text-[#1a1218] flex items-center gap-1.5">
                  Spotify Login Trouble? "No Account Found" or Authorization Blocked?
                </h4>
                <p className="text-[#5c4a58]/90 leading-relaxed font-sans font-medium">
                  Since the custom Spotify application client credentials are in <strong>"Development mode"</strong> in Spotify's developer portal, <strong>Spotify strictly rejects</strong> any account that has not been invited explicitly by the owner.
                </p>
                <div className="bg-white/60 p-3 rounded-xl border border-[#c8aac3]/20 mt-2 space-y-1 text-[#5c4a58] leading-relaxed">
                  <p>🔹 <strong>To log in successfully:</strong> Please log into your <a href="https://developer.spotify.com/dashboard" target="_blank" rel="noopener noreferrer" className="underline text-[#9b7eb8] font-bold hover:text-[#9b7eb8]/80">Spotify Developer Dashboard</a>, open your application, click the <strong>"User Management"</strong> tab on top, and explicitly add your Spotify account's registration email there.</p>
                  <p className="mt-1">🔹 If you prefer to bypass Spotify integration, you can play and analyze and get recommendations instantly utilizing our custom fallback algorithm tuned directly in the cockpit.</p>
                </div>
              </div>
            </div>
          )}

          {/* Connected view layout */}
          {spotifyStatus?.connected && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
              
              {/* Left Column: Spotify Playlist Profile and raw stats */}
              <div className="lg:col-span-5 space-y-4">
                <div className="bg-white/60 rounded-2xl border border-[#c8aac3]/20 p-4 shadow-xl flex flex-col justify-between h-full min-h-[300px]">
                  <div>
                    <div className="flex items-center justify-between mb-3.5 border-b border-[#c8aac3]/20 pb-2">
                      <span className="text-[10px] font-bold font-mono tracking-widest text-[#9b7eb8] uppercase flex items-center gap-1.5">
                        <Music className="w-4 h-4 text-emerald-500 animate-spin" style={{ animationDuration: "10s" }} />
                        Top Spotify Tracks ({spotifyStatus.topTracks?.length || 0})
                      </span>
                      <span className="text-[9px] font-mono text-emerald-600 font-bold bg-emerald-500/10 border border-emerald-500/20 p-0.5 px-2 rounded-full">
                        ACTIVE
                      </span>
                    </div>

                    <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                      {spotifyStatus.topTracks?.map((track, trackIdx) => (
                        <div key={trackIdx} className="flex items-center gap-2.5 p-2 bg-white/50 border border-[#c8aac3]/10 rounded-xl hover:bg-white/80 transition-all text-xs text-[#1a1218]">
                          <span className="font-mono text-[10px] text-[#9b7eb8] font-bold w-4 text-right">
                            {trackIdx + 1}
                          </span>
                          <div className="overflow-hidden flex-1">
                            <h5 className="font-bold text-[#1a1218] truncate leading-tight">
                              {track.name}
                            </h5>
                            <p className="text-[10px] text-[#5c4a58] truncate mt-0.5">
                              {track.artist}
                            </p>
                          </div>
                          <span className="text-[9px] font-mono text-[#9b7eb8] font-semibold bg-[#9b7eb8]/10 p-0.5 px-1.5 rounded" title="Spotify Popularity Index">
                            {track.popularity}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3">
                    <button
                      onClick={handleSynthesizeHabits}
                      disabled={trainingLoader}
                      className="w-full py-3.5 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:brightness-105 active:brightness-95 text-white font-sans font-extrabold text-xs rounded-full flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/15 disabled:opacity-50 duration-250 cursor-pointer"
                    >
                      {trainingLoader ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-white" />
                          <span>{trainingStep}</span>
                        </>
                      ) : (
                        <>
                          <Zap className="w-4 h-4 text-white animate-bounce" />
                          <span>Synthesize Spotify Habits (Train Core AI)</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Column: AI Trained Model Vectors & Visual output */}
              <div className="lg:col-span-7">
                {spotifyStatus.trainedData ? (
                  <div className="bg-white/60 rounded-2xl border border-[#c8aac3]/20 p-5 shadow-xl h-full flex flex-col justify-between text-[#1a1218]">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-[#c8aac3]/20 pb-3">
                        <div className="space-y-1">
                          <span className="text-[10px] font-mono uppercase bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 p-0.5 px-2 rounded-full font-bold">
                            Trained Model Active
                          </span>
                          <h4 className="text-lg font-black tracking-tight text-[#1a1218] font-display mt-1">
                            Your Sound Aura: <span className="text-[#9b7eb8] text-coral-glow">{spotifyStatus.trainedData.soundAuraName}</span>
                          </h4>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600">
                          <Check className="w-5.5 h-5.5" />
                        </div>
                      </div>

                      <p className="text-xs text-[#5c4a58] leading-relaxed font-sans font-medium italic">
                        "{spotifyStatus.trainedData.auraDescription}"
                      </p>

                      {/* Display generated model 6D Audio Characteristics */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 pt-1.5">
                        <div className="bg-white/50 p-3 rounded-2xl border border-[#c8aac3]/15 shadow-sm relative overflow-hidden">
                          <div className="absolute top-0 left-0 bg-[#9b7eb8] w-1.5 h-full"></div>
                          <span className="text-[9px] font-bold font-mono text-[#9b7eb8] uppercase block mb-1">Danceability</span>
                          <p className="text-sm font-bold font-mono text-[#1a1218]">
                            {(spotifyStatus.trainedData.audioFeatures.danceability * 100).toFixed(0)}%
                          </p>
                        </div>

                        <div className="bg-white/50 p-3 rounded-2xl border border-[#c8aac3]/15 shadow-sm relative overflow-hidden">
                          <div className="absolute top-0 left-0 bg-orange-400 w-1.5 h-full"></div>
                          <span className="text-[9px] font-bold font-mono text-[#9b7eb8] uppercase block mb-1">Energy</span>
                          <p className="text-sm font-bold font-mono text-[#1a1218]">
                            {(spotifyStatus.trainedData.audioFeatures.energy * 100).toFixed(0)}%
                          </p>
                        </div>

                        <div className="bg-white/50 p-3 rounded-2xl border border-[#c8aac3]/15 shadow-sm relative overflow-hidden">
                          <div className="absolute top-0 left-0 bg-yellow-400 w-1.5 h-full"></div>
                          <span className="text-[9px] font-bold font-mono text-[#9b7eb8] uppercase block mb-1">Valence</span>
                          <p className="text-sm font-bold font-mono text-[#1a1218]">
                            {(spotifyStatus.trainedData.audioFeatures.valence * 100).toFixed(0)}%
                          </p>
                        </div>

                        <div className="bg-white/50 p-3 rounded-2xl border border-[#c8aac3]/15 shadow-sm relative overflow-hidden">
                          <div className="absolute top-0 left-0 bg-emerald-400 w-1.5 h-full"></div>
                          <span className="text-[9px] font-bold font-mono text-[#9b7eb8] uppercase block mb-1">Acousticness</span>
                          <p className="text-sm font-bold font-mono text-[#1a1218]">
                            {(spotifyStatus.trainedData.audioFeatures.acousticness * 100).toFixed(0)}%
                          </p>
                        </div>

                        <div className="bg-white/50 p-3 rounded-2xl border border-[#c8aac3]/15 shadow-sm relative overflow-hidden">
                          <div className="absolute top-0 left-0 bg-indigo-400 w-1.5 h-full"></div>
                          <span className="text-[9px] font-bold font-mono text-[#9b7eb8] uppercase block mb-1">BPM Tempo</span>
                          <p className="text-sm font-bold font-mono text-[#1a1218]">
                            {spotifyStatus.trainedData.audioFeatures.tempo.toFixed(0)} BPM
                          </p>
                        </div>

                        <div className="bg-white/50 p-3 rounded-2xl border border-[#c8aac3]/15 shadow-sm relative overflow-hidden">
                          <div className="absolute top-0 left-0 bg-rose-450 w-1.5 h-full"></div>
                          <span className="text-[9px] font-bold font-mono text-[#9b7eb8] uppercase block mb-1">Avg Popularity</span>
                          <p className="text-sm font-bold font-mono text-[#1a1218]">
                            {spotifyStatus.trainedData.audioFeatures.popularity.toFixed(0)}%
                          </p>
                        </div>
                      </div>
                    </div>

                    <p className="text-[10px] text-emerald-800 bg-emerald-500/5 p-3 border border-emerald-550/20 rounded-xl leading-relaxed mt-4 font-semibold">
                      <strong>AI Overlap Analysis:</strong> {spotifyStatus.trainedData.matchedTracksAnalysis}
                    </p>
                  </div>
                ) : (
                  <div className="h-full min-h-[300px] border border-dashed border-[#c8aac3]/40 rounded-2xl flex flex-col items-center justify-center p-6 text-center space-y-3 bg-white/40">
                    <Sliders className="w-10 h-10 text-[#9b7eb8] stroke-1 animate-pulse" />
                    <div className="max-w-xs space-y-1">
                      <h4 className="text-sm font-bold text-[#1a1218]">Acoustic Habits AI Model untuned</h4>
                      <p className="text-xs text-[#5c4a58] font-medium">
                        Our advanced recommendations are reading default profiles. Click "Synthesize Spotify Habits" to train Gemini on your unique sound taste footprint!
                      </p>
                    </div>
                  </div>
                )}
              </div>

            </div>
          )}
        </div>
      </section>

      {/* TOP AI ML HYBRID RECOMMENDATIONS ROW */}
      <section id="ai-recommender-row" className="space-y-4 z-10">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h3 className="text-3xl font-black text-[#1a1218] tracking-tight">
              Acoustic Resonance <span className="editorial-serif text-[#9b7eb8] font-black text-coral-glow ml-1">Recommendations</span>
            </h3>
            <p className="text-sm md:text-base text-[#5c4a58]/90 font-sans font-semibold">
              {spotifyStatus?.trainedData ? (
                <span className="text-emerald-750">Trained on Spotify sound footprint using 6D vector cosine algorithms</span>
              ) : (
                <span className="text-[#9b7eb8]">Calculated dynamically on the server using 6D vector cosine values and neighborhood coordinates</span>
              )}
            </p>
          </div>
          <span className="text-xs font-mono text-[#9b7eb8] uppercase tracking-widest font-extrabold flex items-center gap-1">
            {spotifyStatus?.trainedData && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 inline animate-bounce" />}
            {spotifyStatus?.trainedData ? "SPOTIFY AI ACTIVE" : "CALCULATED LIVE"}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" id="recommendation-grid">
          {recommendations.slice(0, 3).map((output, idx) => {
            const isSngPlaying = currentTrack?.id === output.track.id && isPlaying;
            const cosimPercent = (output.overallScore * 100).toFixed(0);

            return (
              <div
                key={output.track.id}
                className="glass-liquid hover:border-[#9b7eb8]/30 group p-5 rounded-[32px] transition-all flex flex-col justify-between gap-4 relative overflow-hidden glass-liquid-hover shadow-xl bg-white/60 border border-[#c8aac3]/20"
                id={`recommender-card-${output.track.id}`}
              >
                {/* Ranking Emblem */}
                <div className="absolute top-0 right-0 bg-[#9b7eb8]/10 border-l border-b border-[#c8aac3]/20 text-[#9b7eb8] text-[10px] font-mono font-extrabold px-3 py-1.5 rounded-bl-2xl">
                  #{idx + 1}
                </div>

                <div className="flex gap-4 items-center">
                  <div className="relative w-16 h-16 rounded-2xl overflow-hidden border border-[#c8aac3]/20 flex-shrink-0 group-hover:scale-105 transition-transform duration-300">
                    <img
                      src={output.track.imageUrl}
                      alt={output.track.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <button
                      onClick={() => onTrackSelect(output.track, true)}
                      className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
                    >
                      {isSngPlaying ? (
                        <Pause className="w-6 h-6 text-white fill-white" />
                      ) : (
                        <Play className="w-6 h-6 text-white fill-white ml-0.5" />
                      )}
                    </button>
                  </div>
                  <div className="overflow-hidden pr-8">
                    <h4 className="text-sm font-bold text-[#1a1218] truncate group-hover:text-[#9b7eb8] transition-colors cursor-pointer font-sans" onClick={() => onTrackSelect(output.track, false)}>
                      {output.track.title}
                    </h4>
                    <p className="text-xs text-[#5c4a58] truncate mt-0.5 font-semibold">{output.track.artist}</p>
                    <span className="text-[9px] uppercase font-bold px-2 py-0.5 bg-[#d98a8a]/10 border border-[#d98a8a]/20 rounded-full text-[#d98a8a] mt-1.5 inline-block font-mono tracking-wide">
                      {output.track.genre}
                    </span>
                  </div>
                </div>

                {/* Score and reasons breakdown */}
                <div className="space-y-3 pt-2 border-t border-[#c8aac3]/20" id="recommender-insights">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#5c4a58] font-semibold font-sans">Similarity Alignment</span>
                    <span className="font-mono font-bold text-[#9b7eb8] text-[13px]">{cosimPercent}%</span>
                  </div>
                  
                  {/* Miniature feature bars detailing math vectors */}
                  <div className="flex gap-[1.5px] h-1.5 rounded-full overflow-hidden bg-[#9b7eb8]/5" title="Audio vector match breakdown">
                    <div className="h-full bg-[#d98a8a]" style={{ width: `${output.overallScore * 100}%` }}></div>
                    <div className="h-full bg-[#9b7eb8]" style={{ width: `${output.track.features.energy * 100}%` }}></div>
                    <div className="h-full bg-indigo-400" style={{ width: `${output.track.features.valence * 100}%` }}></div>
                  </div>

                  {/* Math alignment justification */}
                  <div className="text-[11px] text-[#5c4a58] space-y-1 bg-[#9b7eb8]/5 p-2.5 rounded-2xl border border-[#c8aac3]/10 font-sans leading-relaxed font-medium">
                    {output.reasons.map((r, ri) => (
                      <div key={ri} className="flex items-center gap-1.5 animate-pulse" style={{ animationDuration: "5s" }}>
                        <span className="text-[#d98a8a] text-[10px]">✦</span>
                        <p>{r}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2 text-xs pt-1">
                  <button
                    onClick={() => onTrackSelect(output.track, true)}
                    className="flex-1 py-2 bg-gradient-to-r from-[#d98a8a] to-[#9b7eb8] hover:brightness-105 active:scale-95 text-white font-bold rounded-full transition-all text-center text-[11px] cursor-pointer shadow-md"
                  >
                    Load & Play
                  </button>
                  <button
                    onClick={() => onOpenLyricsAnalyst(output.track)}
                    className="px-4 py-2 bg-white/60 hover:bg-[#9b7eb8]/10 border border-[#c8aac3]/30 text-[#1a1218] font-bold rounded-full transition-all text-center text-[11px] cursor-pointer"
                  >
                    AI Analytics
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* COMPREHENSIVE MUSIC CATALOG REPOSITORY SECTION */}
      <section id="full-catalog-repository" className="space-y-4 z-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#c8aac3]/20 pb-3">
          <div className="space-y-1.5">
            <h3 className="text-2xl md:text-3xl font-black text-[#1a1218] tracking-tight flex items-center gap-2">
              <Sliders className="w-5 h-5 text-[#9b7eb8]" />
              Music Inventory Database
            </h3>
            <p className="text-sm md:text-base text-[#5c4a58]/90 font-semibold">
              Telemetry adapts your collaborative affinity profiles when interacting with elements below
            </p>
          </div>

          {/* CATALOG SEARCH BAR */}
          <div className="flex items-center bg-white/70 border border-[#c8aac3]/30 rounded-full px-4 py-2 w-full md:w-80 gap-2" id="catalog-search-wrap">
            <Search className="w-4 h-4 text-[#9b7eb8]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, artist, or album..."
              className="bg-transparent text-sm text-[#1a1218] w-full focus:outline-none placeholder:text-[#9b7eb8]/40 font-sans font-semibold"
            />
          </div>
        </div>

        {/* GENRE SELECTOR HORIZONTAL SCROLLER */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none" id="genre-filters-scroller">
          {genres.map((g) => (
            <button
              key={g}
              onClick={() => setSelectedGenre(g)}
              className={`px-4 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer whitespace-nowrap ${
                selectedGenre === g
                  ? "bg-gradient-to-r from-[#d98a8a] to-[#9b7eb8] border-[#9b7eb8]/20 text-white shadow-md"
                  : "bg-white/50 border-[#c8aac3]/20 hover:bg-[#9b7eb8]/10 text-[#5c4a58] hover:text-[#1a1218]"
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        {/* TRACK TABLE LIST */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3" id="catalog-grid">
          {filteredTracks.map((track) => {
            const isPlayingThisTrack = currentTrack?.id === track.id && isPlaying;

            return (
              <div
                key={track.id}
                className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all group cursor-pointer ${
                  currentTrack?.id === track.id
                    ? "bg-[#9b7eb8]/10 border-[#9b7eb8]/40 shadow-md"
                    : "bg-white/50 border-[#c8aac3]/20 hover:bg-[#9b7eb8]/5"
                }`}
                id={`catalog-card-${track.id}`}
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <div
                    onClick={() => onTrackSelect(track, true)}
                    className="relative w-12 h-12 rounded-xl overflow-hidden border border-[#c8aac3]/20 flex-shrink-0 cursor-pointer"
                  >
                    <img
                      src={track.imageUrl}
                      alt={track.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      {isPlayingThisTrack ? (
                        <Pause className="w-5 h-5 text-white fill-white" />
                      ) : (
                        <Play className="w-5 h-5 text-white fill-white ml-0.5" />
                      )}
                    </div>
                  </div>

                  <div className="overflow-hidden">
                    <h4
                      onClick={() => onTrackSelect(track, false)}
                      className={`text-sm font-bold truncate hover:text-[#9b7eb8] transition-colors cursor-pointer font-sans ${
                        currentTrack?.id === track.id ? "text-[#9b7eb8]" : "text-[#1a1218]"
                      }`}
                    >
                      {track.title}
                    </h4>
                    <p className="text-xs text-[#5c4a58] truncate mt-0.5 font-sans font-semibold">{track.artist}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0 font-mono">
                  <span className="text-[10px] text-[#5c4a58]/80 font-bold font-mono hidden sm:inline mr-1">{track.album}</span>
                  <span className="text-[9px] text-[#9b7eb8] bg-[#9b7eb8]/10 border border-[#9b7eb8]/20 px-2.5 py-0.5 rounded-full uppercase font-bold tracking-wider">
                    {track.genre.split(" ")[0]}
                  </span>
                  <button
                    onClick={() => onOpenLyricsAnalyst(track)}
                    className="p-1 px-3 bg-white hover:bg-[#9b7eb8]/10 border border-[#c8aac3]/30 text-[10px] text-[#1a1218] font-bold rounded-full duration-300 font-sans cursor-pointer"
                    title="Lyric Subtext Analysis"
                  >
                    Lyric AI
                  </button>
                </div>
              </div>
            );
          })}

          {filteredTracks.length === 0 && (
            <div className="col-span-2 text-center py-12 bg-white/40 rounded-2xl border border-dashed border-[#c8aac3]/30" id="catalog-empty">
              <Sliders className="w-8 h-8 text-[#9b7eb8] mx-auto stroke-1 animate-bounce mb-2" />
              <p className="text-sm font-bold text-[#1a1218]">Inventory match negative</p>
              <p className="text-xs text-[#5c4a58] mt-1 font-semibold">Try adjusting your search query filters</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
