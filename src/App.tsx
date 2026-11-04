import React, { useState, useEffect } from "react";
import { Layers, BarChart2, Bot, Sliders, Headphones, LogOut, Radio, User, BookOpen, AlertCircle, Menu, X, ShieldCheck, GripHorizontal, Compass } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Track, RecommendationOutput, UserSession } from "./types";
import AuthOverlay from "./components/AuthOverlay";
import Dashboard from "./components/Dashboard";
import MainMenu from "./components/MainMenu";
import OnboardingWizard from "./components/OnboardingWizard";
import AuraRecommender from "./components/AuraRecommender";
import AiAssistant from "./components/AiAssistant";
import PlaylistGenerator from "./components/PlaylistGenerator";
import AnalyticsDashboard from "./components/AnalyticsDashboard";
import AudioPlayerControl from "./components/AudioPlayerControl";
import LyricsAnalyst from "./components/LyricsAnalyst";

export default function App() {
  // Session contexts
  const [userSession, setUserSession] = useState<UserSession | null>(null);
  const [activeMood, setActiveMood] = useState<string>("calm");
  
  // Guided interactive tour states on the live Dashboard
  const [guidedTourActive, setGuidedTourActive] = useState<boolean>(false);
  const [guidedTourStep, setGuidedTourStep] = useState<number>(1);

  // Spotify Integration State
  const [spotifyStatus, setSpotifyStatus] = useState<{
    connected: boolean;
    profile?: { displayName: string; id: string; email?: string; avatarUrl?: string };
    topTracks?: any[];
    trainedData?: any;
  } | null>(null);

  const fetchSpotifyStatus = async (username: string) => {
    try {
      const response = await fetch(`/api/spotify/status?username=${username}`);
      if (response.ok) {
        const data = await response.json();
        setSpotifyStatus(data);
      }
    } catch (err) {
      console.warn("Spotify status endpoint error:", err);
    }
  };

  // Sync spotify on login
  useEffect(() => {
    if (userSession) {
      fetchSpotifyStatus(userSession.username);
    } else {
      setSpotifyStatus(null);
    }
  }, [userSession]);

  // Listen for popup callback success message
  useEffect(() => {
    const handleOauthMessage = (event: MessageEvent) => {
      if (event.data?.type === "SPOTIFY_AUTH_SUCCESS") {
        console.log("Spotify callback received:", event.data);
        if (userSession) {
          fetchSpotifyStatus(userSession.username);
          // Recalculate dynamic recommendations with Spotify model influence!
          fetchAIRecommendations(userSession);
        }
      }
    };
    window.addEventListener("message", handleOauthMessage);
    return () => window.removeEventListener("message", handleOauthMessage);
  }, [userSession]);

  // Navigation
  const [activeTab, setActiveTab] = useState<"menu" | "dashboard" | "recommender" | "assistant" | "playlist" | "analytics">("menu");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Music Inventory lists
  const [tracks, setTracks] = useState<Track[]>([]);
  const [recommendations, setRecommendations] = useState<RecommendationOutput[]>([]);
  const [loadingTracks, setLoadingTracks] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Bottom Play bar triggers
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Side drawer detail
  const [analystTrack, setAnalystTrack] = useState<Track | null>(null);

  // 1. Download full tracks directory from Express ML inventory on boot
  useEffect(() => {
    const fetchCatalog = async () => {
      setLoadingTracks(true);
      try {
        const response = await fetch("/api/tracks");
        if (!response.ok) throw new Error("Catalog service error");
        const data = await response.json();
        setTracks(data.tracks || []);
      } catch (err: any) {
        setFetchError("Harmonic catalog database is sleeping. Booting offline fallback.");
        console.warn("Express server unmounted or sleeping:", err);
      } finally {
        setLoadingTracks(false);
      }
    };
    fetchCatalog();
  }, []);

  // Onboarding Wizard status state
  const [showOnboarding, setShowOnboarding] = useState<boolean>(false);

  // 2. Fetch or Recalculate AI matching outputs whenever User interaction history updates
  const fetchAIRecommendations = async (session: UserSession | null, customTargetFeatures?: any) => {
    if (!session) return;
    try {
      const response = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          username: session.username,
          targetFeatures: customTargetFeatures
        })
      });
      if (response.ok) {
        const data = await response.json();
        setRecommendations(data.recommendations || []);
      }
    } catch (err) {
      console.warn("ML computation service sleeping:", err);
    }
  };

  // Sync recommendations on session authorization
  useEffect(() => {
    if (userSession) {
      fetchAIRecommendations(userSession);
    }
  }, [userSession]);

  // Dynamically map current playing track variables into custom eye-safe background modes
  useEffect(() => {
    if (currentTrack) {
      const { danceability, energy, valence, acousticness } = currentTrack.features;
      if (acousticness > 0.6 && energy < 0.4 && valence < 0.45) {
        setActiveMood("sad");
      } else if (energy > 0.7 && danceability > 0.65) {
        setActiveMood("gym");
      } else if (acousticness > 0.65 && energy < 0.45) {
        setActiveMood("calm");
      } else if (valence > 0.58 && danceability > 0.52 && acousticness > 0.2) {
        setActiveMood("romantic");
      } else if (energy < 0.45 && danceability > 0.4 && acousticness < 0.45) {
        setActiveMood("latenight");
      } else {
        setActiveMood("focus");
      }
    }
  }, [currentTrack]);

  // Hook to handle login/auth confirmation
  const handleAuthSuccess = (session: UserSession) => {
    setUserSession(session);
    setShowOnboarding(true);
  };

  // Onboarding wizard responses handler
  const handleOnboardingComplete = (data: {
    userType: string;
    auraZone: "quartz" | "lotus" | "amethyst";
    vocalPreference: "instrumental" | "vocal";
    spotifyId?: string;
  }) => {
    setShowOnboarding(false);

    // Formulate target vectors matching user preferences
    const calculatedTarget: any = {};
    if (data.userType === "focus") {
      calculatedTarget.danceability = 0.45;
      calculatedTarget.energy = 0.45;
      calculatedTarget.acousticness = 0.65;
    } else if (data.userType === "mindful") {
      calculatedTarget.danceability = 0.35;
      calculatedTarget.energy = 0.25;
      calculatedTarget.acousticness = 0.85;
    } else if (data.userType === "energy") {
      calculatedTarget.danceability = 0.82;
      calculatedTarget.energy = 0.88;
      calculatedTarget.acousticness = 0.08;
    } else if (data.userType === "casual") {
      calculatedTarget.danceability = 0.62;
      calculatedTarget.energy = 0.58;
      calculatedTarget.acousticness = 0.38;
    }

    if (data.vocalPreference === "instrumental") {
      calculatedTarget.acousticness = Math.max(calculatedTarget.acousticness || 0.4, 0.75);
    } else {
      calculatedTarget.valence = 0.72; // Cheerfulness boost
    }

    // Trigger recommendations fetch based on direct onboarding inputs
    fetchAIRecommendations(userSession, calculatedTarget);

    // Sync Spotify status with synthesized profile if typed
    if (data.spotifyId && userSession) {
      setTimeout(() => {
        fetchSpotifyStatus(userSession.username);
      }, 700);
    }
  };

  // Skip handlers driven by bottom play bar
  const handleSkipNext = () => {
    if (recommendations.length > 0) {
      // Find current index in matches
      const currIdx = recommendations.findIndex(r => r.track.id === currentTrack?.id);
      const nextIdx = (currIdx + 1) % recommendations.length;
      setCurrentTrack(recommendations[nextIdx].track);
      setIsPlaying(true);
    } else if (tracks.length > 0) {
      const currIdx = tracks.findIndex(t => t.id === currentTrack?.id);
      const nextIdx = (currIdx + 1) % tracks.length;
      setCurrentTrack(tracks[nextIdx]);
      setIsPlaying(true);
    }
  };

  const handleSkipPrev = () => {
    if (recommendations.length > 0) {
      const currIdx = recommendations.findIndex(r => r.track.id === currentTrack?.id);
      const prevIdx = currIdx <= 0 ? recommendations.length - 1 : currIdx - 1;
      setCurrentTrack(recommendations[prevIdx].track);
      setIsPlaying(true);
    } else if (tracks.length > 0) {
      const currIdx = tracks.findIndex(t => t.id === currentTrack?.id);
      const prevIdx = currIdx <= 0 ? tracks.length - 1 : currIdx - 1;
      setCurrentTrack(tracks[prevIdx]);
      setIsPlaying(true);
    }
  };

  // Sync interaction records down back to session state to maintain accurate vectors
  const handleSyncInteractions = (likedIds: string[], skippedIds: string[], playCounts: Record<string, number>) => {
    if (!userSession) return;
    const updated = {
      ...userSession,
      likedSongIds: likedIds,
      skippedSongIds: skippedIds,
      playCounts
    };
    setUserSession(updated);
    // Recalculate recommendations instantly to establish real-time feedback loops!
    fetchAIRecommendations(updated);
  };

  const handleTrackSelector = (track: Track, forcePlay: boolean) => {
    setCurrentTrack(track);
    if (forcePlay) {
      setIsPlaying(true);
    }
  };

  const handleLogOut = () => {
    setUserSession(null);
    setCurrentTrack(null);
    setIsPlaying(false);
    setActiveTab("menu");
  };

  return (
    <div 
      id="app-root-container" 
      className={`min-h-screen flex font-sans grid-bg relative overflow-x-hidden transition-all duration-[1000ms] ${
        activeMood === "sad" ? "bg-mood-sad text-[#1a1218]" :
        activeMood === "gym" ? "bg-mood-gym text-[#1a1218]" :
        activeMood === "calm" ? "bg-mood-calm text-[#1a1218]" :
        activeMood === "romantic" ? "bg-mood-romantic text-[#1a1218]" :
        activeMood === "latenight" ? "bg-mood-latenight text-[#1a1218]" :
        activeMood === "focus" ? "bg-mood-focus text-[#1a1218]" : "theme-gradient-bg text-[#1a1218]"
      }`}
    >
      
      {/* AUTHENTICATION BLOCKER ZONE */}
      {!userSession && <AuthOverlay onAuthSuccess={handleAuthSuccess} />}

      {/* COGNITIVE ONBOARDING QUESTIONNAIRE */}
      {userSession && showOnboarding && (
        <OnboardingWizard
          username={userSession.username}
          onComplete={handleOnboardingComplete}
        />
      )}

      {/* BACKGROUND GRAPHICAL LIQUID BLURS */}
      <div className="absolute top-[-5%] right-[5%] w-[650px] h-[650px] bg-gradient-to-br from-[#9b7eb8]/10 via-[#d98a8a]/5 to-transparent rounded-full blur-[100px] pointer-events-none z-0 animate-float-slow"></div>
      <div className="absolute bottom-[5%] left-[-5%] w-[600px] h-[600px] bg-gradient-to-tr from-[#c9b8d4]/10 via-[#9b7eb8]/5 to-transparent rounded-full blur-[120px] pointer-events-none z-0 animate-float-reverse"></div>
      <div className="absolute top-[35%] left-[25%] w-[450px] h-[450px] bg-gradient-to-r from-[#d98a8a]/5 to-transparent rounded-full blur-[110px] pointer-events-none z-0 animate-pulse duration-[8000ms]"></div>

      {/* CORES LAYOUT SIDEBAR - Melted Liquid-Glass Contours */}
      <aside 
        id="side-navigation-dock" 
        className={`fixed inset-y-4 left-4 w-66 glass-liquid z-40 p-6 flex flex-col justify-between backdrop-blur-xl transition-transform duration-300 md:translate-x-0 shadow-2xl border border-white/40 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="space-y-8" id="sidebar-menu-wrapper">
          {/* LOGO */}
          <div className="flex items-center gap-3 border-b border-[#c8aac3]/20 pb-5" id="sidebar-logo">
            <div className="w-11 h-11 rounded-2xl bg-white/60 border border-[#d98a8a]/30 p-1.5 flex items-center justify-center shadow-[0_4px_20px_rgba(217,138,138,0.25)] backdrop-blur-md">
              <img 
                src="/assets/aistudio/image_652fd0a0.png" 
                alt="ZoneXza Logo" 
                className="w-full h-full object-contain filter drop-shadow-[0_2px_4px_rgba(217,138,138,0.4)] hover:scale-110 transition-transform duration-300"
              />
            </div>
            <div>
              <h1 className="text-xl font-light tracking-widest text-[#1a1218] font-display select-none">
                Zone<span className="italic text-[#9b7eb8] font-normal">Xza</span>
              </h1>
              <span className="text-[9px] font-bold font-mono text-[#9c8898] block tracking-widest leading-none mt-1">
                LIQUID MATRIX V2.5
              </span>
            </div>
          </div>

          {/* SENSORY NAVIGATION SECTION */}
          <nav className="flex flex-col gap-1.5" id="nav-item-stack">
            <span className="text-[10px] font-bold font-mono tracking-widest text-[#9c8898] uppercase block mb-3 px-3">
              Acoustic Consoles
            </span>

            {/* Main Menu Hub */}
            <button
              onClick={() => { setActiveTab("menu"); setMobileMenuOpen(false); }}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "menu"
                  ? "bg-[#9b7eb8]/15 text-[#1a1218] shadow-sm border border-[#9b7eb8]/20"
                  : "text-[#5c4a58] hover:text-[#1a1218] hover:bg-white/30"
              }`}
              id="sidebar-menu-btn"
            >
              <Compass className="w-4.5 h-4.5" />
              <span>Main Menu Hub</span>
            </button>

            {/* Match dashboard */}
            <button
              onClick={() => { setActiveTab("dashboard"); setMobileMenuOpen(false); }}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "dashboard"
                  ? "bg-[#9b7eb8]/15 text-[#1a1218] shadow-sm border border-[#9b7eb8]/20"
                  : "text-[#5c4a58] hover:text-[#1a1218] hover:bg-white/30"
              }`}
            >
              <Headphones className="w-4.5 h-4.5" />
              <span>Sensory Cockpit</span>
            </button>

            {/* Aura tuning workbench */}
            <button
              onClick={() => { setActiveTab("recommender"); setMobileMenuOpen(false); }}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "recommender"
                  ? "bg-[#9b7eb8]/15 text-[#1a1218] shadow-sm border border-[#9b7eb8]/20"
                  : "text-[#5c4a58] hover:text-[#1a1218] hover:bg-white/30"
              }`}
            >
              <Sliders className="w-4.5 h-4.5" />
              <span>Aura Workbench</span>
            </button>

            {/* AI DJ conversational dialogue assistant */}
            <button
              onClick={() => { setActiveTab("assistant"); setMobileMenuOpen(false); }}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "assistant"
                  ? "bg-[#9b7eb8]/15 text-[#1a1218] shadow-sm border border-[#9b7eb8]/20"
                  : "text-[#5c4a58] hover:text-[#1a1218] hover:bg-white/30"
              }`}
            >
              <Bot className="w-4.5 h-4.5" />
              <span>Conversational AI</span>
            </button>

            {/* AI Playlist Synthesizer */}
            <button
              onClick={() => { setActiveTab("playlist"); setMobileMenuOpen(false); }}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "playlist"
                  ? "bg-[#9b7eb8]/15 text-[#1a1218] shadow-sm border border-[#9b7eb8]/20"
                  : "text-[#5c4a58] hover:text-[#1a1218] hover:bg-white/30"
              }`}
            >
              <Layers className="w-4.5 h-4.5" />
              <span>Fluid Playlist Synth</span>
            </button>

            {/* Sensory alignment statistics brain graphs */}
            <button
              onClick={() => { setActiveTab("analytics"); setMobileMenuOpen(false); }}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "analytics"
                  ? "bg-[#9b7eb8]/15 text-[#1a1218] shadow-sm border border-[#9b7eb8]/20"
                  : "text-[#5c4a58] hover:text-[#1a1218] hover:bg-white/30"
              }`}
            >
              <BarChart2 className="w-4.5 h-4.5" />
              <span>Listening Mind</span>
            </button>
          </nav>
        </div>

        {/* PROFILE BOARD EXPORTS AND LOGOUT */}
        <div className="space-y-4 border-t border-[#c8aac3]/20 pt-5" id="sidebar-footer">
          {userSession && (
            <div className="flex items-center gap-3 px-3 py-2 bg-white/40 border border-white/50 rounded-2xl shadow-sm animate-fade-in" id="sidebar-username-block">
              <div className="w-8 h-8 rounded-full bg-[#9b7eb8]/15 border border-[#9b7eb8]/30 flex items-center justify-center text-xs font-bold text-[#9b7eb8]">
                {userSession.username.slice(0, 2).toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold text-[#1a1218] truncate">@{userSession.username}</p>
                <span className="text-[9px] font-mono text-[#d98a8a] block tracking-wide uppercase font-bold leading-none mt-1 animate-pulse">
                  Active Sandbox
                </span>
              </div>
            </div>
          )}

          <button
            onClick={handleLogOut}
            className="w-full flex items-center gap-3 text-[#5c4a58] hover:text-red-650 text-sm font-semibold py-2.5 px-4 rounded-full hover:bg-[#1a1218]/5 transition-all cursor-pointer"
            id="sidebar-logout-btn"
          >
            <LogOut className="w-4.5 h-4.5" />
            <span>Terminate Session</span>
          </button>
        </div>
      </aside>

      {/* MOBILE HEADER FOR RESPONSIVE PHONES */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-white/70 backdrop-blur-xl border-b border-[#c8aac3]/20 z-30 md:hidden flex items-center justify-between px-6 select-none">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-white/70 border border-[#d98a8a]/30 p-1 flex items-center justify-center shadow-sm">
            <img 
              src="/assets/aistudio/image_652fd0a0.png" 
              alt="ZoneXza Logo" 
              className="w-full h-full object-contain filter drop-shadow-[0_1px_3px_rgba(217,138,138,0.4)]"
            />
          </div>
          <h1 className="text-base font-light tracking-wider text-[#1a1218] font-display">
            Zone<span className="italic text-[#9b7eb8]">Xza</span>
          </h1>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-1.5 bg-white border border-[#c8aac3]/30 rounded-xl text-[#5c4a58] hover:text-[#1a1218] cursor-pointer"
          id="hamburger-btn"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* PRIMARY CENTRAL CORE AREA FOR CONSOLE PAGES */}
      <main className="flex-1 md:pl-80 px-6 md:px-10 pt-24 md:pt-10 pb-20 z-10 w-full overflow-hidden" id="app-central-panels">
        {loadingTracks ? (
          <div className="h-[75vh] flex flex-col items-center justify-center gap-4" id="tracks-loader">
            <span className="w-9 h-9 border-2 border-[#d98a8a] border-t-transparent rounded-full animate-spin"></span>
            <div className="text-center space-y-1">
              <span className="text-xs font-mono text-[#d98a8a] tracking-wider uppercase animate-pulse font-bold">
                Initializing cognitive audio tensors...
              </span>
              <p className="text-[10px] text-[#9b7eb8]/70 font-mono font-bold">Loading 6D matrix values</p>
            </div>
          </div>
        ) : fetchError ? (
          <div className="h-[75vh] flex flex-col items-center justify-center gap-4 text-center max-w-sm mx-auto" id="tracks-error">
            <AlertCircle className="w-10 h-10 text-amber-500 stroke-1" />
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-[#1a1218]">Catalog connection warning</h4>
              <p className="text-xs text-[#5c4a58]">{fetchError}</p>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-[#9b7eb8] hover:bg-[#9b7eb8]/90 text-xs font-sans font-semibold text-white rounded cursor-pointer mt-2 shadow-sm"
            >
              Re-initialize ML core
            </button>
          </div>
        ) : userSession ? (
          <>
            {/* Navigational page branches */}
            {activeTab === "menu" && (
              <MainMenu
                tracks={tracks}
                userSession={userSession}
                spotifyStatus={spotifyStatus}
                recommendations={recommendations}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                onNavigate={(tab) => {
                  setActiveTab(tab);
                }}
                onTrackSelect={handleTrackSelector}
              />
            )}

            {activeTab === "dashboard" && (
              <Dashboard
                tracks={tracks}
                onTrackSelect={handleTrackSelector}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                likedSongIds={userSession.likedSongIds}
                skippedSongIds={userSession.skippedSongIds}
                recommendations={recommendations}
                onOpenLyricsAnalyst={(t) => setAnalystTrack(t)}
                userSession={userSession}
                spotifyStatus={spotifyStatus}
                onRefreshSpotifyStatus={() => fetchSpotifyStatus(userSession.username)}
                onRefreshRecommendations={() => fetchAIRecommendations(userSession)}
              />
            )}

            {activeTab === "recommender" && (
              <AuraRecommender
                tracks={tracks}
                onTrackSelect={handleTrackSelector}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                username={userSession.username}
              />
            )}

            {activeTab === "assistant" && (
              <AiAssistant
                tracks={tracks}
                onTrackSelect={handleTrackSelector}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                username={userSession.username}
              />
            )}

            {activeTab === "playlist" && (
              <PlaylistGenerator
                tracks={tracks}
                onTrackSelect={handleTrackSelector}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                username={userSession.username}
              />
            )}

            {activeTab === "analytics" && (
              <AnalyticsDashboard
                tracks={tracks}
                userSession={userSession}
              />
            )}
          </>
        ) : null}
      </main>

      {/* Persistent Audio player and remote interface */}
      {userSession && tracks.length > 0 && (
        <AudioPlayerControl
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          onPlayPauseToggle={setIsPlaying}
          onSkipNext={handleSkipNext}
          onSkipPrev={handleSkipPrev}
          likedSongIds={userSession ? userSession.likedSongIds : []}
          skippedSongIds={userSession ? userSession.skippedSongIds : []}
          onSyncInteractions={handleSyncInteractions}
          username={userSession ? userSession.username : "melody"}
        />
      )}

      {/* Slide drawer for AI lyrics intelligence sentiment reports */}
      {analystTrack && userSession && (
        <LyricsAnalyst
          track={analystTrack}
          onClose={() => setAnalystTrack(null)}
          username={userSession.username}
        />
      )}
    </div>
  );
}
