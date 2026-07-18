import React from "react";
import { 
  Headphones, 
  Sliders, 
  Bot, 
  Layers, 
  BarChart2, 
  Music, 
  Compass, 
  Sparkles, 
  ArrowRight, 
  Globe,
  ChevronRight,
  Activity,
  TrendingUp,
  Volume2,
  BookOpen
} from "lucide-react";
import { motion } from "motion/react";
import { Track, RecommendationOutput, UserSession } from "../types";

interface MainMenuProps {
  tracks: Track[];
  userSession: UserSession;
  spotifyStatus: {
    connected: boolean;
    profile?: { displayName: string; id: string; email?: string; avatarUrl?: string };
    topTracks?: any[];
    trainedData?: any;
  } | null;
  recommendations: RecommendationOutput[];
  currentTrack: Track | null;
  isPlaying: boolean;
  onNavigate: (tab: "dashboard" | "recommender" | "assistant" | "playlist" | "analytics") => void;
  onTrackSelect: (track: Track, playNow?: boolean) => void;
}

export default function MainMenu({
  tracks,
  userSession,
  spotifyStatus,
  recommendations,
  currentTrack,
  isPlaying,
  onNavigate,
  onTrackSelect
}: MainMenuProps) {
  
  // Determine greeting based on local time
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const topRecommended = recommendations[0]?.track;

  // Beginner-friendly names, descriptions, and taglines
  const consoles = [
    {
      id: "dashboard" as const,
      title: "Music Player",
      subtitle: "Main Music Dashboard",
      description: "Browse the premium song catalog, select ambient background tracks, link your Spotify account, and control current audio playbacks easily.",
      icon: Headphones,
      color: "from-[#d98a8a] to-[#9b7eb8]",
      accentText: "#d98a8a",
      bgClass: "hover:border-[#d98a8a]/40 hover:shadow-[#d98a8a]/10",
      badge: "Music Player",
      gradientBg: "rgba(217, 138, 138, 0.04)"
    },
    {
      id: "recommender" as const,
      title: "Aura Sound Tuner",
      subtitle: "Fine-tune Your Music Style",
      description: "Easily adjust danceability, energy, and acoustic levels with simple slider controls to tailor recommended songs to your direct taste.",
      icon: Sliders,
      color: "from-[#9b7eb8] to-indigo-500",
      accentText: "#9b7eb8",
      bgClass: "hover:border-[#9b7eb8]/40 hover:shadow-[#9b7eb8]/10",
      badge: "Sound Tuner",
      gradientBg: "rgba(155, 126, 184, 0.04)"
    },
    {
      id: "assistant" as const,
      title: "Conversational AI DJ",
      subtitle: "Chat & Discover Songs with AI",
      description: "Have a friendly conversation with our smart AI assistant. Tell the DJ how your day is going or what your current mood is to find the perfect tracks.",
      icon: Bot,
      color: "from-[#9b7eb8] to-violet-600",
      accentText: "#9b7eb8",
      bgClass: "hover:border-violet-400/40 hover:shadow-violet-500/10",
      badge: "Gemini AI DJ",
      gradientBg: "rgba(139, 92, 246, 0.04)"
    },
    {
      id: "playlist" as const,
      title: "Playlist Creator",
      subtitle: "Create Custom Vibe Playlists",
      description: "Instantly build lists of songs for any occasion using cozy aesthetic themes like Late Night Drive, Sunny Cafe, or Peaceful Studying.",
      icon: Layers,
      color: "from-[#d98a8a] to-rose-450",
      accentText: "#d98a8a",
      bgClass: "hover:border-rose-400/40 hover:shadow-rose-400/10",
      badge: "Playlist Builder",
      gradientBg: "rgba(244, 63, 94, 0.04)"
    },
    {
      id: "analytics" as const,
      title: "My Music Insights",
      subtitle: "See Your Listening Habits",
      description: "View simple, beautiful charts that illustrate your top music genres, popular songs, and general listening statistics over time.",
      icon: BarChart2,
      color: "from-emerald-500 to-teal-500",
      accentText: "#10b981",
      bgClass: "hover:border-emerald-500/40 hover:shadow-emerald-500/10",
      badge: "Music Stats",
      gradientBg: "rgba(16, 185, 129, 0.04)"
    }
  ];

  // Animation variants for staggered layouts
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100, damping: 15 } }
  };

  return (
    <div id="main-menu-viewport" className="pb-32 font-sans text-[#1a1218] flex flex-col gap-10 w-full relative">
      
      {/* BACKGROUND ORBS & GLASS ART - HIGH LUXURY AMBIENCE */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 select-none">
        <div className="absolute top-[3%] left-[-5%] w-[380px] h-[380px] rounded-full bg-gradient-to-tr from-[#d98a8a]/20 to-[#9b7eb8]/5 blur-[80px] opacity-70 animate-pulse" style={{ animationDuration: "12s" }}></div>
        <div className="absolute top-[35%] right-[-8%] w-[450px] h-[450px] rounded-full bg-gradient-to-br from-[#9b7eb8]/15 to-indigo-500/10 blur-[100px] opacity-65 animate-pulse" style={{ animationDuration: "16s" }}></div>
        <div className="absolute top-[75%] left-[10%] w-[320px] h-[320px] rounded-full bg-gradient-to-tr from-emerald-500/10 to-teal-500/5 blur-[90px] opacity-50 animate-pulse" style={{ animationDuration: "14s" }}></div>
      </div>

      {/* LUXURIOUS WELCOME HERO PANEL WITH MOTION */}
      <motion.div 
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative overflow-hidden p-10 md:p-14 border rounded-[48px] shadow-3xl bg-gradient-to-br from-white/80 via-[#fcf8fb]/95 to-white/70 border-[#c8aac3]/30 text-[#1a1218] z-10 backdrop-blur-xl"
        id="menu-welcome-hero"
      >
        {/* Subtle geometric grid backdrop overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(155,126,184,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(155,126,184,0.03)_1px,transparent_1px)] bg-[size:32px_32px] opacity-60 pointer-events-none"></div>
        
        {/* Abstract glowing aura core */}
        <div className="absolute top-[-10%] right-[-5%] w-[420px] h-[420px] bg-gradient-to-br from-[#d98a8a]/20 via-[#9b7eb8]/15 to-transparent rounded-full blur-[70px] pointer-events-none animate-spin-slow"></div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 relative z-10 items-center">
          
          <div className="lg:col-span-8 space-y-6">
            <div className="inline-flex items-center gap-2.5 px-4.5 py-2 bg-[#9b7eb8]/10 border border-[#9b7eb8]/20 rounded-full text-xs font-bold text-[#9b7eb8] uppercase tracking-widest font-mono">
              <span className="w-2.5 h-2.5 rounded-full bg-[#9b7eb8] animate-ping"></span>
              AURAEL MUSIC COMPANION
            </div>

            <div className="space-y-3">
              <h2 className="text-5xl md:text-6xl font-black tracking-tight text-[#1a1218] leading-[1.08]">
                {getGreeting()}, <span className="editorial-serif font-black text-[#d98a8a] text-coral-glow">@{userSession.username}</span>
              </h2>
              <p className="text-xs md:text-sm uppercase font-mono tracking-widest text-[#9c8898] font-black flex items-center gap-2">
                <span>Your Personalized Hub</span>
                <span className="inline-block w-1.5 h-1.5 bg-[#9c8898] rounded-full"></span>
                <span>Cozy Ambient Experience</span>
              </p>
            </div>

            <p className="max-w-2xl text-base md:text-lg text-[#5c4a58]/95 leading-relaxed font-sans font-medium">
              Welcome to ZoneXza! We've crafted a simple, beautiful, and intuitive sound space just for you. Browse our music players, fine-tune your aesthetic style, or chat with our friendly AI DJ helper below to start creating the perfect ambient background vibes.
            </p>

            <div className="flex flex-wrap gap-4 pt-3">
              <button
                onClick={() => onNavigate("dashboard")}
                className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-[#d98a8a] to-[#9b7eb8] hover:brightness-105 hover:scale-[1.02] active:scale-95 text-white text-sm font-extrabold rounded-full transition-all cursor-pointer shadow-xl shadow-[#9b7eb8]/25"
              >
                <Headphones className="w-5.5 h-5.5" />
                <span>Open Music Player</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* ACTIVE GRAPHIC VIBE WIDGET (LUXURY SOUND RESOUNDER STATUS) */}
          <div className="lg:col-span-4 bg-gradient-to-b from-white/90 to-white/50 border border-[#c8aac3]/30 p-6 md:p-8 rounded-[36px] shadow-2xl relative overflow-hidden backdrop-blur-md">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-[#d98a8a]/10 to-transparent rounded-full blur-2xl"></div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase text-[#9c8898] tracking-widest flex items-center gap-1.5">
                  <Activity className="w-4.5 h-4.5 text-[#d98a8a] animate-pulse" />
                  Now Resonating
                </span>
                <span className="text-xs font-mono font-extrabold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
                  ONLINE
                </span>
              </div>

              {/* Animated Waveform Visual Graphics */}
              <div className="h-16 flex items-end justify-between gap-1.5 px-4 bg-gradient-to-b from-transparent to-[#9b7eb8]/5 rounded-2xl border border-[#c8aac3]/15 overflow-hidden">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map((bar) => {
                  const randomDuration = 0.6 + Math.random() * 0.9;
                  const delay = Math.random() * 0.4;
                  return (
                    <motion.div 
                      key={bar}
                      animate={{
                        height: isPlaying ? ["20%", "85%", "15%", "95%", "25%"] : ["20%", "30%", "15%", "25%", "20%"]
                      }}
                      transition={{
                        duration: randomDuration,
                        repeat: Infinity,
                        repeatType: "reverse",
                        ease: "easeInOut",
                        delay: delay
                      }}
                      className="w-1.5 rounded-full bg-gradient-to-t from-[#9b7eb8] to-[#d98a8a]"
                    />
                  );
                })}
              </div>

              <div className="space-y-1 text-center">
                <span className="text-xs font-mono uppercase font-bold text-[#9c8898] tracking-wider block">Current Song</span>
                <p className="text-base font-black text-[#1a1218] truncate px-2">
                  {currentTrack ? currentTrack.title : "Relaxing Ocean Waves"}
                </p>
                <p className="text-sm text-[#5c4a58]/90 truncate font-semibold">
                  {currentTrack ? `by ${currentTrack.artist}` : "Aura Calm Ambience"}
                </p>
              </div>
            </div>
          </div>

        </div>
      </motion.div>

      {/* CORE ACOUSTIC CONSOLES NAVIGATION GRID (STAGGERED ANIMATIONS) */}
      <section className="space-y-6 z-10" id="menu-consoles-grid-section">
        <div className="border-b border-[#c8aac3]/30 pb-4 flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <h3 className="text-2xl md:text-3xl font-black text-[#1a1218] tracking-tight flex items-center gap-3">
              <Compass className="w-7 h-7 text-[#9b7eb8]" />
              Acoustic Music Decks
            </h3>
            <p className="text-sm md:text-base text-[#5c4a58]/90 font-semibold mt-1">
              Select one of our easy-to-use music panels below to begin customization
            </p>
          </div>
          <div className="shrink-0 flex items-center gap-2 text-xs font-mono font-bold text-[#9c8898] uppercase tracking-wider">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#d98a8a] animate-pulse"></span>
            5 Modular Tuning Decks
          </div>
        </div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {consoles.map((consoleItem) => {
            const IconComponent = consoleItem.icon;
            return (
              <motion.div
                key={consoleItem.id}
                variants={itemVariants}
                onClick={() => onNavigate(consoleItem.id)}
                className={`group p-8 md:p-9 rounded-[40px] bg-white/70 border border-[#c8aac3]/25 shadow-xl hover:shadow-3xl transition-all duration-300 flex flex-col justify-between gap-8 relative overflow-hidden cursor-pointer ${consoleItem.bgClass}`}
                style={{ background: `linear-gradient(135deg, rgba(255, 255, 255, 0.85) 0%, ${consoleItem.gradientBg} 100%)` }}
              >
                {/* Visual Glow Core */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-b from-[#9b7eb8]/10 to-transparent rounded-bl-[40px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>

                {/* Card Header & Decorative Grid Accent */}
                <div className="flex items-start justify-between">
                  <div className={`p-4 rounded-2xl bg-gradient-to-br ${consoleItem.color} text-white shadow-lg shadow-[#9b7eb8]/15 group-hover:scale-110 group-hover:rotate-2 transition-all duration-300`}>
                    <IconComponent className="w-6.5 h-6.5" />
                  </div>
                  <span className="text-[10px] font-mono font-extrabold uppercase bg-[#9b7eb8]/10 border border-[#9b7eb8]/20 px-3.5 py-1.5 rounded-full text-[#9b7eb8] tracking-widest">
                    {consoleItem.badge}
                  </span>
                </div>

                {/* Card Content with larger text sizes (beginner friendly) */}
                <div className="space-y-3">
                  <h4 className="text-2xl font-black text-[#1a1218] group-hover:text-[#9b7eb8] transition-colors leading-snug">
                    {consoleItem.title}
                  </h4>
                  <p className="text-xs font-black uppercase font-mono tracking-widest text-[#9c8898]">
                    {consoleItem.subtitle}
                  </p>
                  <p className="text-sm md:text-base text-[#5c4a58]/95 leading-relaxed font-semibold">
                    {consoleItem.description}
                  </p>
                </div>

                {/* Card Footer with luxury arrow graphic indicator */}
                <div className="flex items-center justify-between pt-4 border-t border-[#c8aac3]/20">
                  <span className="text-sm md:text-base font-extrabold text-[#9b7eb8] group-hover:text-[#1a1218] transition-colors">
                    Open This Panel
                  </span>
                  <div className="w-9 h-9 rounded-full bg-[#9b7eb8]/5 border border-[#9b7eb8]/10 flex items-center justify-center group-hover:bg-[#9b7eb8] group-hover:text-white group-hover:translate-x-1.5 transition-all duration-300">
                    <ChevronRight className="w-5.5 h-5.5" />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* DASHBOARD LIVE QUICK-WIDGETS & INSIGHTS (WITH EXPANDED VISUAL GRAPHICS) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 z-10" id="menu-live-widgets">
        
        {/* Widget 1: Spotify Integration Hub (Luxury status graphic card) */}
        <div className="lg:col-span-7 bg-white/70 border border-[#c8aac3]/20 rounded-[40px] p-8 md:p-9 shadow-xl flex flex-col justify-between gap-8 relative overflow-hidden backdrop-blur-md">
          {/* Decorative graphic background */}
          <div className="absolute bottom-0 right-0 w-48 h-48 bg-gradient-to-tl from-emerald-500/10 to-transparent rounded-full blur-3xl pointer-events-none"></div>

          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-xs font-mono uppercase font-extrabold text-emerald-700 tracking-wider">
              {spotifyStatus?.connected ? "Sync Verified" : "Acoustic Connection Link"}
            </span>
            <h4 className="text-2xl font-black text-[#1a1218] flex items-center gap-3">
              <Globe className="w-7 h-7 text-emerald-600 animate-spin-slow" />
              Spotify Taste Sync status
            </h4>
            <p className="text-sm md:text-base text-[#5c4a58]/95 font-semibold leading-relaxed">
              Easily connect and match your real-world listening habits with ZoneXza. Connect your profile inside the main Music Player page to unlock extra personalization options.
            </p>
          </div>

          <div className="bg-[#9b7eb8]/5 p-5 md:p-6 rounded-3xl border border-[#c8aac3]/20 flex flex-col sm:flex-row items-center justify-between gap-5 relative z-10">
            {spotifyStatus?.connected ? (
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 flex items-center justify-center text-lg font-bold font-mono">
                  {spotifyStatus.profile?.displayName.slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <h5 className="text-base font-extrabold text-[#1a1218]">@{spotifyStatus.profile?.displayName}</h5>
                  <span className="text-xs font-mono text-emerald-600 font-extrabold uppercase tracking-wide">Sync Connected & Active</span>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3.5 text-sm md:text-base text-[#5c4a58]/95 font-bold">
                <span className="w-3.5 h-3.5 rounded-full bg-amber-400 animate-pulse shrink-0"></span>
                <span>Ready to link with your Spotify account.</span>
              </div>
            )}

            <button
              onClick={() => onNavigate("dashboard")}
              className="w-full sm:w-auto px-6 py-3 bg-white hover:bg-[#9b7eb8]/10 border border-[#c8aac3]/40 rounded-full text-sm font-extrabold text-[#1a1218] transition-all cursor-pointer shadow-sm flex items-center justify-center gap-1.5"
            >
              <span>Manage Connection</span>
              <ChevronRight className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>

        {/* Widget 2: Recommended Tune Snapshot (Stunning graphic music visual card) */}
        <div className="lg:col-span-5 bg-white/70 border border-[#c8aac3]/20 rounded-[40px] p-8 md:p-9 shadow-xl flex flex-col justify-between gap-6 relative overflow-hidden backdrop-blur-md">
          
          <div className="space-y-1.5">
            <span className="text-xs font-extrabold font-mono text-[#d98a8a] uppercase tracking-wider block">Acoustic Choice Vibe</span>
            <h4 className="text-2xl font-black text-[#1a1218] flex items-center gap-2">
              <Sparkles className="w-6.5 h-6.5 text-[#d98a8a] animate-pulse" />
              Top Recommended Vibe
            </h4>
          </div>

          {topRecommended ? (
            <div className="relative group p-4 bg-[#9b7eb8]/5 border border-[#c8aac3]/20 rounded-3xl flex items-center gap-5 transition-all duration-300 hover:bg-[#9b7eb8]/10 overflow-hidden">
              <div className="relative w-16 h-16 rounded-2xl overflow-hidden border border-[#c8aac3]/25 shrink-0 shadow-lg group-hover:scale-105 transition-transform">
                <img src={topRecommended.imageUrl} alt={topRecommended.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors"></div>
              </div>
              <div className="overflow-hidden flex-1 space-y-1">
                <h5 className="text-base font-black text-[#1a1218] truncate">{topRecommended.title}</h5>
                <p className="text-sm text-[#5c4a58]/95 truncate font-semibold">{topRecommended.artist}</p>
                <span className="text-[10px] uppercase font-mono bg-[#d98a8a]/10 text-[#d98a8a] px-3 py-1 rounded-full inline-block font-black tracking-wider">
                  {topRecommended.genre}
                </span>
              </div>
              <button
                onClick={() => onTrackSelect(topRecommended, true)}
                className="p-3.5 bg-gradient-to-r from-[#d98a8a] to-[#9b7eb8] text-white rounded-full hover:scale-110 active:scale-95 shadow-lg transition-all cursor-pointer shrink-0"
                id="menu-play-recommended-btn"
              >
                <Music className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <p className="text-sm text-[#5c4a58] font-medium italic">No recommended track loaded. Try selecting a mood preference.</p>
          )}

          <button
            onClick={() => onNavigate("recommender")}
            className="w-full py-3.5 bg-gradient-to-r from-[#d98a8a] to-[#9b7eb8] hover:brightness-105 text-white text-sm font-extrabold rounded-full transition-all text-center cursor-pointer shadow-lg shadow-[#9b7eb8]/15"
          >
            Explore Complete Recommendations
          </button>
        </div>

      </section>

    </div>
  );
}
