import React, { useState } from "react";
import { LogIn, UserPlus, Sparkles, Music, ShieldCheck, Play, ArrowRight, Radio, Laptop, RefreshCw, Cpu, Layers, MessageSquare, Heart, Flame, Sliders, Check, HelpCircle, ShieldAlert, Sun, Moon, Zap, CloudRain, Coffee, Activity, Headphones } from "lucide-react";
import { UserSession } from "../types";

interface AuthOverlayProps {
  onAuthSuccess: (session: UserSession) => void;
}

export default function AuthOverlay({ onAuthSuccess }: AuthOverlayProps) {
  const [showAuthForm, setShowAuthForm] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // State variables for disabled pre-login tour to satisfy compile type checks
  const [showInteractiveTour, setShowInteractiveTour] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [selectedTourMood, setSelectedTourMood] = useState("Dreamy");
  const [tourMelancholy, setTourMelancholy] = useState(78);
  const [tourWarmth, setTourWarmth] = useState(65);
  const [tourDanceability, setTourDanceability] = useState(42);
  const [tourPlaylistPrompt, setTourPlaylistPrompt] = useState("");
  const [isTypingPrompt, setIsTypingPrompt] = useState(false);
  const [tourPlaylistGenerated, setTourPlaylistGenerated] = useState(false);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError("Please complete all fields.");
      return;
    }

    setError(null);
    setLoading(true);

    const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Authentication failed. Please verify credentials.");
      }

      onAuthSuccess({
        username: data.username,
        token: data.token,
        likedSongIds: data.likedSongIds || [],
        skippedSongIds: data.skippedSongIds || [],
        playCounts: data.playCounts || {}
      });
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoSignIn = () => {
    setLoading(true);
    fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "melody", password: "demo123" }),
    })
      .then(res => res.json())
      .then(data => {
        onAuthSuccess({
          username: data.username || "melody",
          token: data.token || "aura-token-demo",
          likedSongIds: data.likedSongIds || ["synth_02", "lofi_01"],
          skippedSongIds: data.skippedSongIds || ["rock_01"],
          playCounts: data.playCounts || { "synth_02": 5, "lofi_01": 2 }
        });
      })
      .catch(() => {
        onAuthSuccess({
          username: "melody",
          token: "aura-token-demo-fallback",
          likedSongIds: ["synth_02", "lofi_01"],
          skippedSongIds: ["rock_01"],
          playCounts: { "synth_02": 5, "lofi_01": 2 }
        });
      })
      .finally(() => setLoading(false));
  };

  return (
    <div 
      id="landing-viewport" 
      className="absolute inset-0 z-50 overflow-y-auto bg-[#f5ede8] text-[#1a1218] font-sans selection:bg-[#d98a8a]/20"
    >
      {/* Premium Ambient Colored Backdrop Layer */}
      <div 
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse 80% 60% at 20% 10%, rgba(214,175,210,0.4) 0%, transparent 60%),
            radial-gradient(ellipse 60% 80% at 85% 20%, rgba(240,196,196,0.35) 0%, transparent 55%),
            radial-gradient(ellipse 70% 50% at 50% 80%, rgba(184,155,200,0.3) 0%, transparent 60%),
            linear-gradient(145deg, #f5ede8 0%, #ecdbe8 30%, #e4d0e8 55%, #f0e4ed 75%, #f7ede4 100%)
          `
        }}
      />

      {/* Micro-Noise Texture Layer (Prong of Organic Aesthetics) */}
      <div 
        className="fixed inset-0 z-1 opacity-[0.025] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`
        }}
      />

      {/* Main Content Layout */}
      <div className="relative z-10 w-full min-h-screen flex flex-col justify-between">
        
        {/* Navigation Bar */}
        <nav className="flex justify-between items-center px-6 md:px-12 py-5 backdrop-blur-md bg-white/30 border-b border-[#c8aac3]/20 sticky top-0 z-50">
          <div className="flex items-center gap-3 font-serif text-2xl font-light tracking-[0.15em] text-[#1a1218]">
            <div className="w-9 h-9 rounded-2xl bg-white/70 border border-[#d98a8a]/30 p-1 flex items-center justify-center shadow-[0_4px_16px_rgba(217,138,138,0.25)]">
              <img 
                src="/assets/aistudio/image_652fd0a0.png" 
                alt="ZoneXza Logo" 
                className="w-full h-full object-contain filter drop-shadow-[0_2px_4px_rgba(217,138,138,0.4)]"
              />
            </div>
            <span>Zone<span className="italic text-[#9b7eb8] font-normal">Xza</span></span>
          </div>
          
          <div className="flex items-center">
            <button 
              onClick={() => {
                localStorage.setItem("start_guided_tour", "true");
                handleDemoSignIn();
              }}
              className="bg-[#1a1218] text-[#f7f0ea] hover:bg-[#3d2c38] px-6 py-2.5 rounded-full text-xs tracking-wider uppercase font-bold transition-all shadow-md cursor-pointer flex items-center gap-1.5"
            >
              Start Demo
            </button>
          </div>
        </nav>

        {/* HERO SECTION */}
        <section className="flex-1 w-full max-w-7xl mx-auto px-6 md:px-12 flex flex-col lg:flex-row items-center justify-between gap-12 py-10 md:py-16">
          
          {/* Left Text Box */}
          <div className="flex-1 max-w-xl text-left space-y-6">
            <div className="inline-flex items-center gap-3 text-xs tracking-[0.25em] uppercase text-[#9b7eb8] font-semibold">
              <span className="w-8 h-[1px] bg-[#9b7eb8]"></span>
              Emotionally Intelligent Music AI
            </div>

            <h1 className="font-serif text-5xl md:text-6.5xl font-light tracking-tight text-[#1a1218] leading-[1.05]">
              Music that <span className="font-normal italic text-[#9b7eb8] block sm:inline">feels</span><br />
              like you.
            </h1>

            <p className="text-sm md:text-base text-[#5c4a58] leading-relaxed max-w-md font-sans font-medium">
              ZoneXza learns your deep soul through live acoustics — recommending tracks from your real-time emotional state, mood waves, and cosmic music DNA. Pure localized AI guidance.
            </p>

            <div className="pt-4">
              <button 
                onClick={() => {
                  localStorage.setItem("start_guided_tour", "true");
                  handleDemoSignIn();
                }}
                className="bg-[#1a1218] text-[#f7f0ea] hover:bg-[#3d2c38] hover:shadow-xl hover:-translate-y-0.5 px-10 py-4.5 rounded-full text-xs tracking-wider uppercase font-bold transition-all flex items-center gap-2.5 shadow-lg cursor-pointer"
              >
                <Radio className="w-4.5 h-4.5 text-[#d98a8a] animate-pulse" /> Start Guided Demo
              </button>
            </div>
          </div>

          {/* Right Floating Visual Deck */}
          <div className="flex-1 w-full min-h-[460px] md:min-h-[520px] relative flex items-center justify-center">
            
            {/* Ambient Floating Orbs */}
            <div className="absolute w-20 h-20 top-[10%] left-[55%] rounded-full bg-gradient-to-tr from-white to-[#c8aac3]/30 border border-white/50 animate-bounce pointer-events-none" style={{ animationDuration: '9s' }} />
            <div className="absolute w-12 h-12 top-[28%] left-[70%] rounded-full bg-gradient-to-tr from-white to-[#f0c4c4]/40 border border-white/50 animate-bounce pointer-events-none" style={{ animationDuration: '7s', animationDelay: '2s' }} />
            <div className="absolute w-16 h-16 bottom-[18%] left-[45%] rounded-full bg-gradient-to-tr from-white to-[#9b7eb8]/25 border border-white/40 animate-pulse pointer-events-none" style={{ animationDuration: '8s', animationDelay: '1s' }} />

            {/* Core Music Player Card */}
            <div className="absolute w-[250px] md:w-[270px] p-6 rounded-[24px] bg-white/25 backdrop-blur-2xl border border-white/55 shadow-2xl space-y-4 animate-pulse" style={{ animationDuration: '6s', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 10 }}>
              <div className="flex gap-1 items-end height-[36px]">
                <div className="w-[3.5px] bg-gradient-to-t from-[#d98a8a] to-[#9b7eb8] rounded-full animate-bounce h-7" style={{ animationDelay: '0s' }} />
                <div className="w-[3.5px] bg-gradient-to-t from-[#d98a8a] to-[#9b7eb8] rounded-full animate-bounce h-12" style={{ animationDelay: '0.1s' }} />
                <div className="w-[3.5px] bg-gradient-to-t from-[#d98a8a] to-[#9b7eb8] rounded-full animate-bounce h-5" style={{ animationDelay: '0.2s' }} />
                <div className="w-[3.5px] bg-gradient-to-t from-[#d98a8a] to-[#9b7eb8] rounded-full animate-bounce h-9" style={{ animationDelay: '0.3s' }} />
                <div className="w-[3.5px] bg-gradient-to-t from-[#d98a8a] to-[#9b7eb8] rounded-full animate-bounce h-4" style={{ animationDelay: '0.4s' }} />
                <div className="w-[3.5px] bg-gradient-to-t from-[#d98a8a] to-[#9b7eb8] rounded-full animate-bounce h-11" style={{ animationDelay: '0.5s' }} />
                <div className="w-[3.5px] bg-gradient-to-t from-[#d98a8a] to-[#9b7eb8] rounded-full animate-bounce h-6" style={{ animationDelay: '0.6s' }} />
                <div className="w-[3.5px] bg-gradient-to-t from-[#d98a8a] to-[#9b7eb8] rounded-full animate-bounce h-8" style={{ animationDelay: '0.7s' }} />
                <div className="w-[3.5px] bg-gradient-to-t from-[#d98a8a] to-[#9b7eb8] rounded-full animate-bounce h-5" style={{ animationDelay: '0.8s' }} />
                <div className="w-[3.5px] bg-gradient-to-t from-[#d98a8a] to-[#9b7eb8] rounded-full animate-bounce h-10" style={{ animationDelay: '0.9s' }} />
                <div className="w-[3.5px] bg-gradient-to-t from-[#d98a8a] to-[#9b7eb8] rounded-full animate-bounce h-6" style={{ animationDelay: '1s' }} />
              </div>

              <div>
                <h4 className="font-serif text-lg font-normal text-[#1a1218]">Apocalypse</h4>
                <p className="text-[11px] text-[#9c8898] font-medium mt-0.5">Cigarettes After Sex · 2017</p>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1.5">
                <span className="text-[9px] tracking-widest uppercase bg-[#c9b8d4]/35 text-[#9b7eb8] px-2.5 py-1 rounded-full border border-[#9b7eb8]/30 font-bold">Late Night</span>
                <span className="text-[9px] tracking-widest uppercase bg-[#c9b8d4]/35 text-[#9b7eb8] px-2.5 py-1 rounded-full border border-[#9b7eb8]/30 font-bold">Dreamy</span>
              </div>
            </div>

            {/* Music DNA Card */}
            <div className="absolute w-[180px] p-4 rounded-[20px] bg-white/20 backdrop-blur-2xl border border-white/50 shadow-xl space-y-3 top-[10%] left-[8%] animate-bounce" style={{ animationDuration: '10s', zIndex: 5 }}>
              <span className="text-[10px] tracking-widest uppercase text-[#9b7eb8] font-bold block">Music DNA</span>
              
              <div className="space-y-1.5">
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[10px] text-[#9c8898] font-bold">
                    <span>Indie</span>
                    <span>82%</span>
                  </div>
                  <div className="w-full h-[3px] bg-[#b48cb4]/20 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-[#d98a8a] to-[#9b7eb8]" style={{ width: '82%' }}></div>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[10px] text-[#9c8898] font-bold">
                    <span>Ambient</span>
                    <span>67%</span>
                  </div>
                  <div className="w-full h-[3px] bg-[#b48cb4]/20 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-[#d98a8a] to-[#9b7eb8]" style={{ width: '67%' }}></div>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[10px] text-[#9c8898] font-bold">
                    <span>Alt R&B</span>
                    <span>58%</span>
                  </div>
                  <div className="w-full h-[3px] bg-[#b48cb4]/20 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-[#d98a8a] to-[#9b7eb8]" style={{ width: '58%' }}></div>
                  </div>
                </div>
              </div>
            </div>

            {/* AI Picks Panel */}
            <div className="absolute w-[200px] p-4 rounded-[20px] bg-white/25 backdrop-blur-2xl border border-white/50 shadow-2xl space-y-2 bottom-[10%] right-[5%] animate-pulse" style={{ animationDuration: '8s', zIndex: 6 }}>
              <span className="text-[10px] tracking-widest uppercase text-[#9b7eb8] font-bold block">AI Picks for You</span>
              
              <div className="space-y-1.5 division-y division-black/10">
                <div className="flex items-center gap-2.5 pb-1.5 border-b border-[#c8aac3]/20">
                  <div className="w-6 h-6 rounded bg-gradient-to-br from-[#d4a8c7] to-[#8b7aaa] flex-shrink-0" />
                  <div className="overflow-hidden">
                    <p className="text-xs text-[#1a1218] font-semibold truncate leading-tight">Motion Sickness</p>
                    <span className="text-[9px] text-[#9c8898] truncate block leading-none">Phoebe Bridgers</span>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-6 rounded bg-gradient-to-br from-[#c8aab8] to-[#7a6a9a] flex-shrink-0" />
                  <div className="overflow-hidden">
                    <p className="text-xs text-[#1a1218] font-semibold truncate leading-tight">Slow Burn</p>
                    <span className="text-[9px] text-[#9c8898] truncate block leading-none">Kacey Musgraves</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Mood status tag */}
            <div className="absolute bottom-[20%] left-[5%] bg-white/35 backdrop-blur-md border border-white/60 shadow-lg px-4 py-3 rounded-2xl flex items-center gap-2.5 animate-bounce" style={{ animationDuration: '5.5s', zIndex: 6 }}>
              <span className="w-2.5 h-2.5 bg-[#d98a8a] rounded-full animate-ping" />
              <div>
                <p className="text-[9px] text-[#9c8898] uppercase tracking-wide leading-none font-semibold">Detected Emotion</p>
                <span className="text-xs font-bold text-[#1a1218] mt-1 block">Melancholic</span>
              </div>
            </div>

          </div>

        </section>

        {/* CORE FEATURES SECTION - Grid alignment matches user's request */}
        <section className="w-full max-w-7xl mx-auto px-6 md:px-12 py-12 md:py-16">
          <div className="flex items-center gap-3 text-xs tracking-[0.25em] uppercase text-[#9b7eb8] font-semibold mb-3">
            <span className="w-6 h-[1px] bg-[#9b7eb8]"></span>
            Core Features
          </div>
          <h2 className="font-serif text-3xl md:text-5.5xl font-light tracking-tight text-[#1a1218] mb-10 leading-tight">
            Everything your music <span className="italic font-normal text-[#9b7eb8]">soul</span> needs.
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[1px] bg-[#c8aac3]/25 border border-[#c8aac3]/30 rounded-3xl overflow-hidden shadow-sm">
            
            <div className="bg-white/45 backdrop-blur-md p-8 hover:bg-white/70 transition-all duration-300">
              <div className="p-2 w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center mb-4">
                <Sliders className="w-5 h-5" />
              </div>
              <h4 className="font-serif text-xl font-normal text-[#1a1218] mb-2">Mood intelligence</h4>
              <p className="text-sm text-[#5c4a58] leading-relaxed font-sans font-medium">Type how your heart feels. ZoneXza's NLP engine maps your sentences directly into complex, personalized sound vectors.</p>
            </div>

            <div className="bg-white/45 backdrop-blur-md p-8 hover:bg-white/70 transition-all duration-300">
              <div className="p-2 w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center mb-4">
                <Layers className="w-5 h-5" />
              </div>
              <h4 className="font-serif text-xl font-normal text-[#1a1218] mb-2">Acoustic DNA</h4>
              <p className="text-sm text-[#5c4a58] leading-relaxed font-sans font-medium">A living diagram of your taste metrics — danceability vectors, melancholy ratios, listening behavior, and emotional patterns.</p>
            </div>

            <div className="bg-white/45 backdrop-blur-md p-8 hover:bg-white/70 transition-all duration-300">
              <div className="p-2 w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center mb-4">
                <Sparkles className="w-5 h-5" />
              </div>
              <h4 className="font-serif text-xl font-normal text-[#1a1218] mb-2">AI Playlist Forge</h4>
              <p className="text-sm text-[#5c4a58] leading-relaxed font-sans font-medium">Formulate specific vibe prompts. The synthesizer creates beautiful customized names, descriptions, and dynamic selections of tracks.</p>
            </div>

            <div className="bg-white/45 backdrop-blur-md p-8 hover:bg-white/70 transition-all duration-300">
              <div className="p-2 w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center mb-4">
                <Music className="w-5 h-5" />
              </div>
              <h4 className="font-serif text-xl font-normal text-[#1a1218] mb-2">Deep Recommendations</h4>
              <p className="text-sm text-[#5c4a58] leading-relaxed font-sans font-medium">Advanced mathematical calculations using multi-track cosine similarity metrics to trigger music recommendations you'll immediately love.</p>
            </div>

            <div className="bg-white/45 backdrop-blur-md p-8 hover:bg-white/70 transition-all duration-300">
              <div className="p-2 w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center mb-4">
                <MessageSquare className="w-5 h-5" />
              </div>
              <h4 className="font-serif text-xl font-normal text-[#1a1218] mb-2">Zone DJ Companion</h4>
              <p className="text-sm text-[#5c4a58] leading-relaxed font-sans font-medium">An AI sound assistant that remembers your preferences, accepts natural language requests, and details why sound waves match your mood.</p>
            </div>

            <div className="bg-white/45 backdrop-blur-md p-8 hover:bg-white/70 transition-all duration-300">
              <div className="p-2 w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center mb-4">
                <Activity className="w-5 h-5" />
              </div>
              <h4 className="font-serif text-xl font-normal text-[#1a1218] mb-2">Emotional Analytics</h4>
              <p className="text-sm text-[#5c4a58] leading-relaxed font-sans font-medium">Explore interactive vector coordinate planes and valence timelines. Track your listening trajectory not like a dashboard, but like a memoir.</p>
            </div>

          </div>

          {/* Quick preset chips */}
          <div className="flex flex-wrap gap-2 pt-8 justify-center">
            {["Late Night Drive", "Heartbreak Season", "Study Focus", "Sunrise Ritual", "Soft Rebellion", "Dreamscape", "Melancholic Hour"].map(tag => (
              <button 
                key={tag}
                onClick={() => { setUsername("melody"); setPassword("demo123"); setShowAuthForm(true); }}
                className="text-[10.5px] font-bold tracking-widest uppercase bg-transparent text-[#9b7eb8] hover:text-[#1a1218] border border-[#9b7eb8]/30 hover:border-[#9b7eb8] rounded-full px-4.5 py-2 transition-all cursor-pointer"
              >
                {tag}
              </button>
            ))}
          </div>
        </section>

        {/* SECURE POPUP CONNECT OVERLAY FORM */}
        {showAuthForm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm animate-fade-in">
            <div className="relative w-full max-w-sm bg-white/95 rounded-[24px] border border-[#c8aac3]/30 p-6 shadow-xl space-y-4">
              
              <button 
                onClick={() => { setShowAuthForm(false); setError(null); }}
                className="absolute top-4 right-4 w-7 h-7 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center text-[#5c4a58] hover:text-[#1a1218] transition-colors cursor-pointer text-sm font-bold"
              >
                ✕
              </button>

              <div className="text-center space-y-1 pb-2 border-b border-[#c8aac3]/20">
                <span className="text-[10px] uppercase tracking-wider font-mono text-[#9b7eb8] font-bold block">
                  Link Credentials
                </span>
                <h3 className="font-serif text-xl font-normal text-[#1a1218] tracking-tight">Enter the Studio</h3>
                <p className="text-xs text-[#5c4a58]/80 max-w-xs mx-auto">
                  Enter any handle and keyphrase to access your custom space.
                </p>
              </div>

              {error && (
                <div className="p-2.5 bg-red-400/5 border border-red-400/20 text-red-800 text-xs rounded-xl flex items-center gap-2 font-medium">
                  <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
                  <p className="flex-1 leading-tight">{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-[#9b7eb8] font-mono uppercase tracking-widest leading-none">
                    User Handle
                  </label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. moonlight_listener"
                    className="w-full px-4 py-2.5 bg-white/70 border border-[#967891]/20 focus:border-[#d98a8a] rounded-full text-[#1a1218] font-sans text-xs focus:outline-none transition-all placeholder:text-[#9c8898]/40 font-medium"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-[#9b7eb8] font-mono uppercase tracking-widest leading-none">
                    Session Keyphrase
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-2.5 bg-white/70 border border-[#967891]/20 focus:border-[#d98a8a] rounded-full text-[#1a1218] font-sans text-xs focus:outline-none transition-all placeholder:text-[#9c8898]/40 font-medium"
                  />
                </div>

                <div className="pt-1 flex flex-col gap-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 bg-gradient-to-r from-[#9b7eb8] to-[#d98a8a] hover:brightness-105 active:scale-[0.98] text-white font-sans font-bold text-xs uppercase tracking-wider rounded-full transition-all shadow-sm cursor-pointer disabled:opacity-40"
                  >
                    {loading ? (
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white/100 rounded-full animate-spin inline-block"></span>
                    ) : isLogin ? (
                      "Connect Spatial Profile"
                    ) : (
                      "Synthesize New Handle"
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleDemoSignIn}
                    className="w-full py-2.5 bg-[#1a1218] hover:bg-[#3d2c38] active:scale-[0.98] text-white font-sans font-bold text-xs uppercase tracking-wider rounded-full transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#d98a8a]" /> Fast-Track Guest Login
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsLogin(!isLogin)}
                    className="text-[11px] text-[#5c4a58] hover:text-[#1a1218] text-center mt-1 cursor-pointer underline font-medium font-sans"
                  >
                    {isLogin ? "Need a professional handle? Register" : "Already registered? Login"}
                  </button>
                </div>
              </form>

            </div>
          </div>
        )}

        {/* INTERACTIVE CUTE GUIDED DEMO POPUP */}
        {false && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-lg animate-fade-in">
            <div className="relative w-full max-w-lg bg-[#f7f0ea] rounded-[32px] border border-[#c8aac3]/30 p-6 md:p-8 shadow-2xl space-y-6 overflow-hidden">
              
              {/* Close Button */}
              <button 
                onClick={() => { setShowInteractiveTour(false); setTourStep(0); }}
                className="absolute top-5 right-5 w-8 h-8 rounded-full bg-black/5 hover:bg-[#d98a8a]/20 flex items-center justify-center text-[#5c4a58] hover:text-[#1a1218] transition-all cursor-pointer text-sm font-bold z-10"
              >
                ✕
              </button>

              {/* Step indicator bar */}
              <div className="flex gap-1.5 w-full pt-1">
                {[0, 1, 2, 3, 4].map((step) => (
                  <div 
                    key={step} 
                    className={`h-1.5 flex-1 rounded-full transition-all duration-350 ${
                      step <= tourStep ? "bg-[#d98a8a]" : "bg-[#c8aac3]/25"
                    }`}
                  />
                ))}
              </div>

              {/* STEP 0: Welcome */}
              {tourStep === 0 && (
                <div className="space-y-5 animate-fade-in text-center py-4">
                  <div className="w-16 h-16 bg-[#9b7eb8]/15 border border-[#9b7eb8]/30 rounded-full flex items-center justify-center mx-auto text-[#9b7eb8] shadow-[0_0_15px_rgba(155,126,184,0.15)] animate-bounce">
                    <Headphones className="w-7 h-7 text-[#9b7eb8] animate-pulse" />
                  </div>
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase tracking-[0.25em] font-mono text-[#9b7eb8] font-bold block">
                      Welcome to the Sound Studio
                    </span>
                    <h3 className="font-serif text-3xl font-light text-[#1a1218]">
                      Your Music Taste Has a <span className="italic font-normal text-[#9b7eb8]">Soul.</span>
                    </h3>
                    <p className="text-sm text-[#5c4a58] leading-relaxed max-w-sm mx-auto font-medium">
                      ZoneXza learns your deep soul through live acoustics. No boring dashboards — welcome to a playful, interactive pastel space!
                    </p>
                  </div>
                  <div className="p-4 bg-white/40 border border-white/60 rounded-2xl flex items-center gap-3 text-left max-w-sm mx-auto">
                    <div className="w-3.5 h-3.5 rounded-full bg-[#d98a8a] animate-ping flex-shrink-0" />
                    <p className="text-xs text-[#5c4a58] font-semibold leading-relaxed">
                      This 30-second guided interactive demo will show you exactly how our AI-powered music resonator functions. Let's begin!
                    </p>
                  </div>
                </div>
              )}

              {/* STEP 1: Mood Intelligence */}
              {tourStep === 1 && (
                <div className="space-y-5 animate-fade-in">
                  <div className="space-y-1.5 text-center">
                    <span className="text-[10px] uppercase tracking-widest font-mono text-[#9b7eb8] font-bold block">
                      Feature Demo 01 / Mood Mapping
                    </span>
                    <h3 className="font-serif text-2xl font-light text-[#1a1218]">Mood Intelligence</h3>
                    <p className="text-xs text-[#5c4a58] max-w-sm mx-auto font-medium">
                      Select one of our cute preset emotional signals to witness how the NLP engine maps it into acoustic wave vectors!
                    </p>
                  </div>

                  {/* Vibe Selection chips */}
                  <div className="flex flex-wrap gap-2 justify-center">
                    {[
                      { id: "Dreamy", track: "Space Song", artist: "Beach House" },
                      { id: "Energetic", track: "Midnight City", artist: "M83" },
                      { id: "Melancholic", track: "Apocalypse", artist: "Cigarettes After Sex" },
                      { id: "Sunset Warmth", track: "Slow Burn", artist: "Kacey Musgraves" }
                    ].map((mood) => (
                      <button
                        key={mood.id}
                        type="button"
                        onClick={() => setSelectedTourMood(mood.id)}
                        className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                          selectedTourMood === mood.id
                            ? "bg-[#1a1218] text-[#f7f0ea] border-[#1a1218]"
                            : "bg-white/50 text-[#5c4a58] border-[#c8aac3]/30 hover:border-[#9b7eb8]"
                        }`}
                      >
                        {mood.id}
                      </button>
                    ))}
                  </div>

                  {/* Simulated Output Card */}
                  <div className="bg-white/60 border border-white p-5 rounded-2xl shadow-sm space-y-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${
                        selectedTourMood.includes("Dreamy") ? "from-[#d4a8c7] to-[#8b7aaa]" :
                        selectedTourMood.includes("Energetic") ? "from-[#fbedf1] to-[#f3d1d1]" :
                        selectedTourMood.includes("Melancholic") ? "from-[#c9b8d4] to-[#9b7eb8]" :
                        "from-[#e8d5c4] to-[#d98a8a]"
                      } shadow-md flex-shrink-0`} />
                      <div className="overflow-hidden flex-1">
                        <span className="text-[9px] uppercase tracking-wider text-[#9b7eb8] font-bold block leading-none">
                          Current Simulated Resonator Match
                        </span>
                        <h4 className="font-serif text-base font-normal text-[#1a1218] truncate mt-0.5">
                          {selectedTourMood.includes("Dreamy") ? "Space Song" :
                           selectedTourMood.includes("Energetic") ? "Midnight City" :
                           selectedTourMood.includes("Melancholic") ? "Apocalypse" : "Slow Burn"}
                        </h4>
                        <p className="text-[10px] text-[#9c8898] font-medium leading-none">
                          {selectedTourMood.includes("Dreamy") ? "Beach House" :
                           selectedTourMood.includes("Energetic") ? "M83" :
                           selectedTourMood.includes("Melancholic") ? "Cigarettes After Sex" : "Kacey Musgraves"}
                        </p>
                      </div>
                      <div className="flex gap-1 items-end h-[16px]">
                        <div className="w-[2.5px] bg-[#d98a8a] rounded-full animate-bounce h-2.5" style={{ animationDelay: '0.1s' }} />
                        <div className="w-[2.5px] bg-[#d98a8a] rounded-full animate-bounce h-4" style={{ animationDelay: '0s' }} />
                        <div className="w-[2.5px] bg-[#d98a8a] rounded-full animate-bounce h-3" style={{ animationDelay: '0.3s' }} />
                      </div>
                    </div>

                    <div className="text-[11px] text-[#5c4a58] leading-relaxed font-sans font-medium bg-white/30 p-2.5 rounded-xl border border-white/40">
                      <strong>AI NLP Interpretation:</strong> "Your selected vibe triggers a high concentration of{" "}
                      {selectedTourMood.includes("Dreamy") ? "dreamy, celestial echo vectors, perfect for stargazing." :
                       selectedTourMood.includes("Energetic") ? "vibrant neon synthwave beats, matching focus and heart rate." :
                       selectedTourMood.includes("Melancholic") ? "reverb-soaked late night chords with rich acoustic melancholy." :
                       "warm vintage country-lofi and soft afternoon resonance."}
                      "
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: Acoustic DNA Slider */}
              {tourStep === 2 && (
                <div className="space-y-5 animate-fade-in">
                  <div className="space-y-1.5 text-center">
                    <span className="text-[10px] uppercase tracking-widest font-mono text-[#9b7eb8] font-bold block">
                      Feature Demo 02 / DNA Builder
                    </span>
                    <h3 className="font-serif text-2xl font-light text-[#1a1218]">Sensory DNA Analyzer</h3>
                    <p className="text-xs text-[#5c4a58] max-w-sm mx-auto font-medium">
                      Your Music DNA is a gorgeous interactive map. Drag these sliders below to adjust the parameters in real time!
                    </p>
                  </div>

                  {/* Sliders Container */}
                  <div className="bg-white/50 border border-white/70 p-5 rounded-2xl shadow-sm space-y-4">
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-[10px] font-bold text-[#9b7eb8] font-mono tracking-wider leading-none">
                        <span>Melancholy Ratio</span>
                        <span>{tourMelancholy}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={tourMelancholy} 
                        onChange={(e) => setTourMelancholy(Number(e.target.value))}
                        className="w-full cursor-pointer h-1 rounded-lg bg-[#c8aac3]/20 appearance-none accent-[#9b7eb8]"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-[10px] font-bold text-[#9b7eb8] font-mono tracking-wider leading-none">
                        <span>Acoustic Warmth</span>
                        <span>{tourWarmth}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={tourWarmth} 
                        onChange={(e) => setTourWarmth(Number(e.target.value))}
                        className="w-full cursor-pointer h-1 rounded-lg bg-[#c8aac3]/20 appearance-none accent-[#9b7eb8]"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-[10px] font-bold text-[#9b7eb8] font-mono tracking-wider leading-none">
                        <span>Vibe Danceability</span>
                        <span>{tourDanceability}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={tourDanceability} 
                        onChange={(e) => setTourDanceability(Number(e.target.value))}
                        className="w-full cursor-pointer h-1 rounded-lg bg-[#c8aac3]/20 appearance-none accent-[#9b7eb8]"
                      />
                    </div>
                  </div>

                  {/* Interactive Live Output Badge */}
                  <div className="p-4 rounded-xl bg-white/70 border border-[#c8aac3]/20 shadow-sm flex items-center justify-between">
                    <div>
                      <span className="text-[9px] uppercase tracking-wide text-[#9c8898] font-bold block">
                        Estimated Listening Persona
                      </span>
                      <p className="font-serif text-lg text-[#1a1218] font-normal mt-0.5">
                        {tourMelancholy > 70 ? "Deep Cosmic Dreamer" :
                         tourDanceability > 70 ? "Neon Electro Voyager" :
                         tourWarmth > 60 ? "Fireside Warmth Seeker" : "Balanced Resonance"}
                      </p>
                    </div>
                    <div className="w-12 h-12 rounded-full border border-dashed border-[#d98a8a]/40 flex items-center justify-center text-[10px] font-bold text-[#d98a8a] animate-spin" style={{ animationDuration: '20s' }}>
                      DNA
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: AI Playlist Forge */}
              {tourStep === 3 && (
                <div className="space-y-5 animate-fade-in">
                  <div className="space-y-1.5 text-center">
                    <span className="text-[10px] uppercase tracking-widest font-mono text-[#9b7eb8] font-bold block">
                      Feature Demo 03 / AI Playlist Forge
                    </span>
                    <h3 className="font-serif text-2xl font-light text-[#1a1218]">Generative Playlist Forge</h3>
                    <p className="text-xs text-[#5c4a58] max-w-sm mx-auto font-medium">
                      Enter complex vibe coordinates in natural language, and let the generator forge beautiful matching soundscapes!
                    </p>
                  </div>

                  {/* Typing Prompter */}
                  <div className="space-y-3 bg-white/50 border border-white/70 p-4 rounded-2xl shadow-sm">
                    <div className="space-y-1">
                      <span className="text-[9px] uppercase tracking-widest font-mono text-[#9c8898] font-bold block">
                        Prompt input box
                      </span>
                      <div className="flex items-center gap-2">
                        <input 
                          type="text" 
                          readOnly
                          value={tourPlaylistPrompt}
                          className="w-full bg-white/80 border border-[#c8aac3]/20 px-4 py-2.5 rounded-full text-xs font-semibold focus:outline-none text-[#1a1218]"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const prompts = [
                            "Warm autumn rainy day in a cozy coffee shop",
                            "Midnight drive down rainy streets of Tokyo with neon lofi",
                            "Sunset bonfire on a misty beach with acoustic folk",
                            "Mellow morning reading session with classical piano"
                          ];
                          const random = prompts[Math.floor(Math.random() * prompts.length)];
                          setTourPlaylistPrompt(random);
                          setTourPlaylistGenerated(false);
                        }}
                        className="px-3.5 py-2 bg-white/80 hover:bg-white text-[#9b7eb8] border border-[#c8aac3]/30 rounded-full text-[10.5px] font-bold transition-all cursor-pointer"
                      >
                        Shuffle Prompt
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsTypingPrompt(true);
                          setTimeout(() => {
                            setIsTypingPrompt(false);
                            setTourPlaylistGenerated(true);
                          }, 1000);
                        }}
                        className="flex-1 px-4 py-2 bg-[#1a1218] text-white rounded-full text-[10.5px] font-bold hover:brightness-110 transition-all shadow-sm cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        {isTypingPrompt ? (
                          <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white/100 rounded-full animate-spin inline-block"></span>
                        ) : "Forge Playlist"}
                      </button>
                    </div>
                  </div>

                  {/* Output playlist visual */}
                  {tourPlaylistGenerated ? (
                    <div className="bg-white/80 border border-white p-4 rounded-xl shadow-md animate-fade-in flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-gradient-to-tr from-[#9b7eb8] to-[#d98a8a] flex items-center justify-center text-white shadow-sm font-bold shrink-0">
                        <Music className="w-5 h-5 text-white animate-pulse" />
                      </div>
                      <div className="overflow-hidden flex-1">
                        <span className="text-[8px] uppercase tracking-widest text-[#d98a8a] font-bold leading-none block">
                          Generative Synthesis Completed!
                        </span>
                        <h4 className="font-serif text-sm font-bold text-[#1a1218] mt-0.5 truncate">
                          {tourPlaylistPrompt.split(" in ").length > 1 
                            ? "Kyoto " + tourPlaylistPrompt.split(" in ")[0].replace(/[^a-zA-Z ]/g, "")
                            : "Cosmic Resonance Room"}
                        </h4>
                        <p className="text-[10px] text-[#5c4a58] font-medium truncate mt-0.5 leading-none">
                          Inspired by: "{tourPlaylistPrompt}"
                        </p>
                      </div>
                      <div className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 rounded-full text-[9px] font-bold flex items-center gap-1 shrink-0">
                        <Check className="w-2.5 h-2.5" /> Ready
                      </div>
                    </div>
                  ) : (
                    <div className="p-5 border border-dashed border-[#c8aac3]/30 rounded-xl text-center text-xs text-[#9c8898] font-medium bg-white/20">
                      Click "Forge Playlist" to simulate playlist synthesis.
                    </div>
                  )}
                </div>
              )}

              {/* STEP 4: Ready! */}
              {tourStep === 4 && (
                <div className="space-y-6 animate-fade-in text-center py-4">
                  <div className="w-16 h-16 bg-[#d98a8a]/15 border border-[#d98a8a]/30 rounded-full flex items-center justify-center mx-auto text-[#d98a8a] shadow-[0_0_15px_rgba(217,138,138,0.15)] animate-pulse">
                    <Radio className="w-8 h-8 text-[#d98a8a]" />
                  </div>
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase tracking-[0.25em] font-mono text-[#d98a8a] font-bold block">
                      Demo Profile Compiled
                    </span>
                    <h3 className="font-serif text-3xl font-light text-[#1a1218]">
                      Your Portal is <span className="italic font-normal text-[#d98a8a]">Ready.</span>
                    </h3>
                    <p className="text-sm text-[#5c4a58] leading-relaxed max-w-sm mx-auto font-medium">
                      All systems are active. We've compiled your temporary guest credentials so you can start testing immediately.
                    </p>
                  </div>

                  <div className="max-w-xs mx-auto pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowInteractiveTour(false);
                        setTourStep(0);
                        handleDemoSignIn();
                      }}
                      className="w-full py-4 bg-[#1a1218] hover:bg-[#3d2c38] text-[#f7f0ea] font-sans font-bold text-xs uppercase tracking-wider rounded-full transition-all flex items-center justify-center gap-2.5 cursor-pointer shadow-lg hover:-translate-y-0.5"
                    >
                      <ShieldCheck className="w-4 h-4 text-[#d98a8a]" /> Launch Recruiter Sandbox
                    </button>
                    <p className="text-[9.5px] text-[#9c8898] mt-3 font-semibold">
                      Fast-track portfolio login. No account setup required.
                    </p>
                  </div>
                </div>
              )}

              {/* Tour Controls (Footer) */}
              <div className="flex justify-between items-center pt-3 border-t border-[#c8aac3]/20">
                <button
                  type="button"
                  disabled={tourStep === 0}
                  onClick={() => setTourStep(tourStep - 1)}
                  className="px-4 py-2 bg-transparent hover:bg-black/5 text-[#5c4a58] disabled:opacity-30 rounded-full text-xs font-bold transition-all cursor-pointer"
                >
                  Back
                </button>

                <div className="text-xs font-bold text-[#9c8898] font-mono">
                  {tourStep + 1} / 5
                </div>

                {tourStep < 4 ? (
                  <button
                    type="button"
                    onClick={() => setTourStep(tourStep + 1)}
                    className="px-5 py-2 bg-[#1a1218] hover:bg-[#3d2c38] text-white rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                  >
                    Next <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setShowInteractiveTour(false);
                      setTourStep(0);
                      handleDemoSignIn();
                    }}
                    className="px-5 py-2 bg-gradient-to-r from-[#9b7eb8] to-[#d98a8a] text-white rounded-full text-xs font-bold transition-all cursor-pointer"
                  >
                    Launch
                  </button>
                )}
              </div>

            </div>
          </div>
        )}

        {/* CTA FOOTER BANNER */}
        <footer className="w-full bg-[#c8aac3]/10 border-t border-[#c8aac3]/20 py-16 text-center space-y-6">
          <div className="max-w-xl mx-auto px-4 space-y-4">
            <h3 className="font-serif text-3xl md:text-5xl font-light text-[#1a1218]">
              Find your <span className="italic font-normal text-[#9b7eb8]">zone.</span>
            </h3>
            <p className="text-sm text-[#5c4a58] leading-relaxed">
              Step into an emotionally intelligent AI music universe designed around you.
            </p>
            <div className="flex justify-center pt-2">
              <button 
                onClick={() => {
                  localStorage.setItem("start_guided_tour", "true");
                  handleDemoSignIn();
                }}
                className="bg-[#1a1218] text-[#f7f0ea] hover:bg-[#3d2c38] px-10 py-4 rounded-full text-xs tracking-wider uppercase font-bold transition-all shadow-md flex items-center gap-2.5"
              >
                <Radio className="w-4 h-4 text-[#d98a8a] animate-pulse" /> Launch Guided Demo
              </button>
            </div>
            <p className="text-[10px] font-mono tracking-widest text-[#9c8898] pt-8">
              ZONEXZA · MOOD RESONANCE ENGINE V2.5
            </p>
          </div>
        </footer>

      </div>
    </div>
  );
}
