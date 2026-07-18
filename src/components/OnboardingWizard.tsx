import React, { useState, useEffect } from "react";
import { Sparkles, Sliders, Volume2, User, Check, Flame, ArrowRight, ShieldCheck, Mail, Phone, Headphones, BarChart2, Radio, Zap, ShieldAlert, Cpu } from "lucide-react";

interface OnboardingWizardProps {
  username: string;
  onComplete: (onboardingData: {
    userType: string;
    auraZone: "quartz" | "lotus" | "amethyst";
    vocalPreference: "instrumental" | "vocal";
    spotifyId?: string;
  }) => void;
}

export default function OnboardingWizard({ username, onComplete }: OnboardingWizardProps) {
  const [step, setStep] = useState(1);

  // Form states
  const [userType, setUserType] = useState<string>("focus");
  const [auraZone, setAuraZone] = useState<"quartz" | "lotus" | "amethyst">("quartz");
  const [vocalPreference, setVocalPreference] = useState<"instrumental" | "vocal">("instrumental");
  const [spotifyId, setSpotifyId] = useState("");
  const [submittingSim, setSubmittingSim] = useState(false);

  // Simulated AI training state
  const [trainingProgress, setTrainingProgress] = useState(0);
  const [trainingLog, setTrainingLog] = useState("Extracting liked song vectors...");

  const totalSteps = 6; // 4 questions + 1 training + 1 DNA preview

  // Set up AI Training simulator when state shifts to step 5
  useEffect(() => {
    if (step === 5) {
      setTrainingProgress(0);
      const logs = [
        "Initializing neural sound topology parameters...",
        "Analysing liked song histories and repeat behavior...",
        "Identifying favorite genres: Ambient, Synthwave, Classical...",
        "Synthesizing 6D physical velocities (tempo, valence)...",
        "Calibrating emotional listening profiles...",
        "Resolving collaborative filter neighborhoods...",
        "Generating dynamic music DNA profile keys..."
      ];
      
      let currentProgress = 0;
      let logIndex = 0;
      
      const interval = setInterval(() => {
        currentProgress += 4;
        if (currentProgress < 100) {
          setTrainingProgress(currentProgress);
          // Pick a log periodically
          const calculatedIndex = Math.floor((currentProgress / 100) * logs.length);
          if (calculatedIndex !== logIndex && calculatedIndex < logs.length) {
            logIndex = calculatedIndex;
            setTrainingLog(logs[calculatedIndex]);
          }
        } else {
          setTrainingProgress(100);
          setTrainingLog("Profile successfully compiled! Access keys assigned.");
          clearInterval(interval);
          // Auto move to DNA preview after short delay
          setTimeout(() => {
            setStep(6);
          }, 800);
        }
      }, 100);

      return () => clearInterval(interval);
    }
  }, [step]);

  const handleNext = () => {
    if (step < 4) {
      setStep(prev => prev + 1);
    } else if (step === 4) {
      // Trigger simulate call on backend if they inputted identifier
      handleSubmit();
    } else if (step === 6) {
      // Complete onboarding
      onComplete({
        userType,
        auraZone,
        vocalPreference,
        spotifyId: spotifyId.trim() || undefined
      });
    }
  };

  const handleBack = () => {
    if (step > 1 && step < 5) {
      setStep(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    setSubmittingSim(true);
    try {
      // Synthesize direct link profile data via simulator
      const response = await fetch("/api/spotify/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username,
          spotifyIdentifier: spotifyId.trim() || "AuraResonator",
          auraZone: auraZone
        })
      });
      if (!response.ok) {
        console.warn("Could not sync simulated Spotify on backend. Continuing offline fallback.");
      } else {
        window.postMessage({ type: "SPOTIFY_AUTH_SUCCESS", username: username }, "*");
      }
    } catch (err) {
      console.warn("Simulated sync error:", err);
    } finally {
      setSubmittingSim(false);
      // Move to step 5: AI Training experience
      setStep(5);
    }
  };

  // Setup dynamic profile traits
  const getDnaDescriptor = () => {
    if (userType === "focus") {
      return {
        title: "Midnight Focus Architect",
        tagline: "Your sound orbits around steady, non-distractible structural soundwaves & electronic focus matrixes.",
        percents: { indie: 35, emotional: 15, lateNight: 40, experimental: 10 }
      };
    } else if (userType === "mindful") {
      return {
        title: "Celestial Quiet Bloom",
        tagline: "You find peace inside deep ambient natural wind flutes, rain echoes, & organic sonic textures.",
        percents: { indie: 45, emotional: 30, lateNight: 15, experimental: 10 }
      };
    } else if (userType === "energy") {
      return {
        title: "Nocturnal Pulse Chaser",
        tagline: "You crave powerful analog basslines, 80s synthesizer sweeps, and deep high-frequency nightwave tempos.",
        percents: { indie: 15, emotional: 20, lateNight: 45, experimental: 20 }
      };
    } else {
      return {
        title: "Cosmic Easygrower",
        tagline: "Balanced and warm. You love having a friendly backdrop while floating across workspace platforms.",
        percents: { indie: 30, emotional: 30, lateNight: 20, experimental: 20 }
      };
    }
  };

  const dna = getDnaDescriptor();

  return (
    <div id="onboarding-modal-container" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#fdfaf7]/90 backdrop-blur-md overflow-y-auto grid-bg select-none animate-fade-in">
      
      {/* Decorative Blur Orbs */}
      <div className="absolute top-[15%] left-[10%] w-[250px] h-[250px] bg-[#9b7eb8]/5 rounded-full blur-[80px] pointer-events-none animate-float-slow"></div>
      <div className="absolute bottom-[15%] right-[10%] w-[300px] h-[300px] bg-[#d98a8a]/5 rounded-full blur-[100px] pointer-events-none animate-float-reverse"></div>

      <div className="w-full max-w-md p-6 rounded-[24px] bg-white border border-[#c8aac3]/30 shadow-xl relative overflow-hidden z-20">
        
        {/* Elegant Accent Top Bar */}
        <div className="absolute top-0 inset-x-0 h-[4px] bg-gradient-to-r from-[#9b7eb8] via-[#d98a8a] to-[#c8aac3] animate-pulse"></div>

        {/* Header Indicator */}
        <div className="flex items-center justify-between mb-4 border-b border-[#c8aac3]/20 pb-3" id="onboarding-steps-indicator">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold font-mono text-[#9b7eb8] uppercase tracking-widest block leading-none">
              Acoustic Matrix Calibration
            </span>
            <h2 className="text-lg font-black text-[#1a1218] tracking-tight">
              Calibrate <span className="editorial-serif text-[#9b7eb8]">ZoneXza</span>
            </h2>
          </div>
          {step <= 4 && (
            <div className="bg-[#9b7eb8]/10 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold text-[#9b7eb8]">
              Step {step}/4
            </div>
          )}
          {step === 5 && (
            <div className="bg-[#d98a8a]/10 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold text-[#d98a8a] animate-pulse">
              Training
            </div>
          )}
          {step === 6 && (
            <div className="bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold text-emerald-700">
              Complete
            </div>
          )}
        </div>

        {/* Dynamic Panels */}
        <div className="min-h-[220px] flex flex-col justify-center" id="onboarding-content-panel">
          
          {/* STEP 1: CATEGORY SELECTION */}
          {step === 1 && (
            <div className="space-y-4 animate-fade-in" id="onboarding-step-1">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-[#1a1218] font-sans tracking-tight">
                  What category of music listener best represents you?
                </h3>
                <p className="text-xs text-[#5c4a58]/80">Helps us customize recommendations for your brain focus state.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {[
                  {
                    id: "focus",
                    title: "Focus & Flow Builder",
                    desc: "Steady synth loops and lofi tempos for deep work.",
                    icon: <Sliders className="w-4 h-4 text-[#9b7eb8]" />
                  },
                  {
                    id: "mindful",
                    title: "Mindful Explorer",
                    desc: "Nature acoustics and slower-paced peaceful tones.",
                    icon: <Headphones className="w-4 h-4 text-[#d98a8a]" />
                  },
                  {
                    id: "energy",
                    title: "Nocturnal Beat Chaser",
                    desc: "Upbeat cinematic wave and cyber space frequencies.",
                    icon: <Flame className="w-4 h-4 text-[#9b7eb8] animate-pulse" />
                  },
                  {
                    id: "casual",
                    title: "Casual Easygrower",
                    desc: "Soft sound canvas backdrop for background reading.",
                    icon: <Volume2 className="w-4 h-4 text-[#d98a8a]" />
                  }
                ].map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => setUserType(opt.id)}
                    className={`p-3 rounded-xl text-left border transition-all relative cursor-pointer ${
                      userType === opt.id
                        ? "bg-[#9b7eb8]/10 text-[#1a1218] border-[#9b7eb8] shadow-sm"
                        : "bg-white text-[#5c4a58] border-[#c8aac3]/20 hover:bg-white/95 hover:border-[#9b7eb8]/30"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <div className="p-1 rounded-full bg-black/5">
                        {opt.icon}
                      </div>
                      <h4 className="text-xs font-bold font-sans text-[#1a1218]">{opt.title}</h4>
                    </div>
                    <p className="text-[11px] leading-tight text-[#5c4a58]/80 font-sans">
                      {opt.desc}
                    </p>
                    {userType === opt.id && (
                      <div className="absolute top-3 right-3 w-4 h-4 rounded-full bg-[#9b7eb8] flex items-center justify-center text-white shadow-sm">
                        <Check className="w-2.5 h-2.5" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 2: SENSORY ENVIRONMENT */}
          {step === 2 && (
            <div className="space-y-4 animate-fade-in" id="onboarding-step-2">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-[#1a1218] font-sans tracking-tight">
                  Which sensory environment represents your sanctuary?
                </h3>
                <p className="text-xs text-[#5c4a58]/80">Establishes your baseline color aura vibe and sound properties.</p>
              </div>

              <div className="space-y-2 pt-1">
                {[
                  {
                    id: "quartz",
                    title: "Quartz Sunset Vibe",
                    tag: "Mindful 432Hz",
                    desc: "Warm acoustic chords, bamboo flutes, and earthy wood wind waves.",
                  },
                  {
                    id: "lotus",
                    title: "Lotus Zen Garden",
                    tag: "Healing 528Hz",
                    desc: "Muted gentle synths, organic rain drops, and light spring dews.",
                  },
                  {
                    id: "amethyst",
                    title: "Amethyst Outrun Twilight",
                    tag: "Cyber Space Freq",
                    desc: "Cinematic synthesizers, deep nightwave drives, and cyber sweeps.",
                  }
                ].map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => setAuraZone(opt.id as any)}
                    className={`w-full p-3 rounded-xl text-left border transition-all relative flex items-center justify-between cursor-pointer ${
                      auraZone === opt.id
                        ? `border-[#9b7eb8] bg-[#9b7eb8]/10 text-[#1a1218] shadow-sm`
                        : "bg-white text-[#5c4a58] border-[#c8aac3]/20 hover:bg-white/95 hover:border-[#9b7eb8]/30"
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold tracking-wide text-[#1a1218]">{opt.title}</h4>
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#9b7eb8]/15 text-[#9b7eb8] font-bold">
                          {opt.tag}
                        </span>
                      </div>
                      <p className="text-[11px] leading-tight text-[#5c4a58]/80 font-sans">
                        {opt.desc}
                      </p>
                    </div>
                    {auraZone === opt.id && (
                      <span className="w-4 h-4 rounded-full bg-[#9b7eb8] flex items-center justify-center text-white shrink-0 shadow-sm">
                        <Check className="w-2.5 h-2.5" />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 3: VOCALS VS INSTRUMENTALS */}
          {step === 3 && (
            <div className="space-y-4 animate-fade-in" id="onboarding-step-3">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-[#1a1218] font-sans tracking-tight">
                  Do you prefer lyrics or pure musical beats?
                </h3>
                <p className="text-xs text-[#5c4a58]/80">Sets word-density constraints and semantic narrative limits.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  onClick={() => setVocalPreference("instrumental")}
                  className={`p-4 rounded-xl text-center border transition-all flex flex-col items-center justify-center gap-2 cursor-pointer ${
                    vocalPreference === "instrumental"
                      ? "bg-[#9b7eb8]/10 text-[#1a1218] border-[#9b7eb8] shadow-sm"
                      : "bg-white text-[#5c4a58] border-[#c8aac3]/20 hover:bg-white/95 hover:border-[#9b7eb8]/30"
                  }`}
                >
                  <div className="w-8 h-8 rounded-full bg-black/5 flex items-center justify-center text-[#9b7eb8]">
                    <Sliders className="w-4 h-4 animate-pulse" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase text-[#1a1218]">Instrumental &amp; Beats</h4>
                    <p className="text-[10px] mt-1 leading-tight text-[#5c4a58]/80 font-sans">
                      Maximizes acoustic loops, strings, and synth patterns. Blocks speech vocals.
                    </p>
                  </div>
                </button>

                <button
                  onClick={() => setVocalPreference("vocal")}
                  className={`p-4 rounded-xl text-center border transition-all flex flex-col items-center justify-center gap-2 cursor-pointer ${
                    vocalPreference === "vocal"
                      ? "bg-[#9b7eb8]/10 text-[#1a1218] border-[#9b7eb8] shadow-sm"
                      : "bg-white text-[#5c4a58] border-[#c8aac3]/20 hover:bg-white/95 hover:border-[#9b7eb8]/30"
                  }`}
                >
                  <div className="w-8 h-8 rounded-full bg-black/5 flex items-center justify-center text-[#d98a8a]">
                    <Volume2 className="w-4 h-4 animate-bounce" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase text-[#1a1218]">Lyrical Vocals</h4>
                    <p className="text-[10px] mt-1 leading-tight text-[#5c4a58]/80 font-sans">
                      Unleashes singer lyrics, vocal pop hooks, and vocal harmony storytelling.
                    </p>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: DIRECT IDENTIFIER QUICK SPOTIFY LINK */}
          {step === 4 && (
            <div className="space-y-4 animate-fade-in" id="onboarding-step-4">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-[#1a1218] font-sans tracking-tight">
                  Connect Spotify Handle (Optional)
                </h3>
                <p className="text-xs text-[#5c4a58]/80">
                  Type any username, email, or handle to mock/simulate dynamic habits syncing.
                </p>
              </div>

              <div className="bg-white/60 border border-[#c8aac3]/25 p-4 rounded-xl space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#9b7eb8]">
                  <ShieldCheck className="w-4 h-4 text-[#d98a8a]" />
                  Secure Virtual Handshake
                </div>

                <div className="space-y-1">
                  <div className="relative">
                    <input
                      type="text"
                      value={spotifyId}
                      onChange={(e) => setSpotifyId(e.target.value)}
                      placeholder="e.g. zxllwork@gmail.com, or username"
                      className="w-full pl-4 pr-10 py-2 bg-white border border-[#c8aac3]/25 rounded-full text-xs font-sans text-[#1a1218] focus:outline-none focus:border-[#9b7eb8] font-medium shadow-inner"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-[#9b7eb8]/60">
                      <Mail className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>

                <p className="text-[11px] leading-tight text-[#5c4a58]/80 font-sans">
                  Leave blank to calibrate strictly using our local high-fidelity synthesizer profile parameters.
                </p>
              </div>
            </div>
          )}

          {/* STEP 5: CINEMATIC AI TRAINING EXPERIENCE (NEW & SPECTACULAR) */}
          {step === 5 && (
            <div className="space-y-4 text-center py-4 animate-fade-in" id="onboarding-step-5">
              <div className="flex flex-col items-center gap-2">
                <div className="relative w-12 h-12 flex items-center justify-center">
                  <div className="absolute inset-0 border-2 border-[#9b7eb8]/20 border-t-[#9b7eb8] rounded-full animate-spin"></div>
                  <Cpu className="w-5 h-5 text-[#9b7eb8] animate-pulse" />
                </div>
                <div className="space-y-0.5">
                  <h3 className="text-base font-bold text-[#1a1218] font-sans">
                    Training Your Music AI...
                  </h3>
                  <p className="text-[10px] font-mono font-bold text-[#d98a8a] tracking-wider uppercase">
                    ZoneXza Calibration Active
                  </p>
                </div>
              </div>

              <div className="max-w-xs mx-auto space-y-1.5">
                <div className="h-1.5 w-full bg-white border border-[#c8aac3]/20 rounded-full overflow-hidden p-0.5">
                  <div
                    className="h-full bg-gradient-to-r from-[#9b7eb8] via-[#d98a8a] to-[#c8aac3] rounded-full transition-all duration-100"
                    style={{ width: `${trainingProgress}%` }}
                  ></div>
                </div>
                <div className="flex justify-between items-center text-[10px] font-mono text-[#5c4a58]/80">
                  <span>VECTOR_EXTRACTION_MODEL</span>
                  <span>{trainingProgress}%</span>
                </div>
              </div>

              <div className="max-w-xs mx-auto p-2.5 bg-white/60 rounded-lg border border-[#c8aac3]/20 text-left font-mono text-[10px] text-[#9b7eb8] flex items-center gap-2 shadow-inner">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping shrink-0"></span>
                <span className="truncate flex-1 text-[#1a1218]">{trainingLog}</span>
              </div>
            </div>
          )}

          {/* STEP 6: AI MUSIC DNA GENERATION (NEW & EMOTIONAL) */}
          {step === 6 && (
            <div className="space-y-4 animate-fade-in" id="onboarding-step-6">
              <div className="space-y-0.5 text-center">
                <span className="text-[10px] font-bold font-mono text-[#d98a8a] uppercase tracking-widest block">
                  COGNITIVE SOUND IDENTITY PREVIEW
                </span>
                <h3 className="text-lg font-bold text-[#1a1218] tracking-tight">
                  Your Music DNA is Ready!
                </h3>
              </div>

              <div id="dna-card-panel" className="bg-white/60 border border-[#c8aac3]/25 rounded-xl p-4 space-y-3.5 shadow-inner">
                {/* Personality Badge */}
                <div className="flex items-center gap-3 bg-white/80 p-2.5 rounded-lg border border-[#c8aac3]/15 shadow-sm">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-r from-[#9b7eb8] via-[#d98a8a] to-[#c8aac3] flex items-center justify-center text-white font-bold text-xs shadow-sm">
                    <Headphones className="w-4.5 h-4.5 text-white animate-pulse" />
                  </div>
                  <div>
                    <span className="text-[9px] font-mono font-bold text-[#9b7eb8] uppercase block">ASSIGNED MUSIC DNA</span>
                    <h4 className="text-sm font-bold text-[#1a1218]">{dna.title}</h4>
                  </div>
                </div>

                <p className="text-xs text-[#5c4a58]/90 leading-relaxed font-sans font-medium italic">
                  "{dna.tagline}"
                </p>

                {/* Percentage charts */}
                <div className="space-y-2 pt-1">
                  <span className="text-[10px] font-mono font-bold text-[#9b7eb8] uppercase tracking-widest block">Aura Genre Dimension Ratios</span>
                  
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { name: "Indie / Acoustic", pct: dna.percents.indie, color: "bg-[#d98a8a]", text: "text-[#d98a8a]" },
                      { name: "Emotional Vibe", pct: dna.percents.emotional, color: "bg-[#9b7eb8]", text: "text-[#9b7eb8]" },
                      { name: "Late Night Chill", pct: dna.percents.lateNight, color: "bg-[#c8aac3]", text: "text-[#c8aac3]" },
                      { name: "Experimental Wave", pct: dna.percents.experimental, color: "bg-purple-400", text: "text-purple-600" }
                    ].map(bar => (
                      <div key={bar.name} className="space-y-1">
                        <div className="flex justify-between items-center text-[10px] font-mono leading-none">
                          <span className="text-[#5c4a58]">{bar.name}</span>
                          <span className={`font-bold ${bar.text}`}>{bar.pct}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-[#fdfaf7] rounded-full overflow-hidden p-0.5 border border-[#c8aac3]/20">
                          <div className={`h-full ${bar.color} rounded-full`} style={{ width: `${bar.pct}%` }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-lg flex items-center gap-2 text-xs text-emerald-800 font-medium shadow-sm">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Synchronized with <strong>/{userType}</strong> algorithms. Ready to listen!</span>
              </div>
            </div>
          )}

        </div>

        {/* Action Controls Footer */}
        <div className="flex items-center justify-between border-t border-[#c8aac3]/25 pt-4 mt-4" id="onboarding-controls">
          <div>
            {step > 1 && step < 5 ? (
              <button
                type="button"
                onClick={handleBack}
                className="px-4 py-2 bg-white hover:bg-[#9b7eb8]/5 text-xs font-sans font-bold text-[#9b7eb8] border border-[#c8aac3]/30 rounded-full transition-colors cursor-pointer"
              >
                Go Back
              </button>
            ) : (
              <span className="text-[10px] font-mono text-[#9b7eb8]/50 font-bold uppercase tracking-wider">
                ZoneXza Engine
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {step < 5 && (
              <button
                type="button"
                onClick={handleNext}
                disabled={submittingSim}
                className="px-4 py-2.5 bg-[#9b7eb8] hover:bg-[#8363a0] text-xs font-sans font-bold text-white rounded-full flex items-center gap-1 shadow-md shadow-[#9b7eb8]/10 transition-transform hover:scale-[1.01] cursor-pointer"
              >
                {submittingSim ? (
                  <>
                    <span className="w-3 h-3 border-2 border-white/20 border-t-white/100 rounded-full animate-spin"></span>
                    Syncing Spotify...
                  </>
                ) : step === 4 ? (
                  <>
                    Calibrate AI Habits <ArrowRight className="w-3.5 h-3.5" />
                  </>
                ) : (
                  <>
                    Proceed <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            )}

            {step === 6 && (
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2.5 bg-gradient-to-r from-[#9b7eb8] via-[#d98a8a] to-[#c8aac3] hover:brightness-105 text-xs font-sans font-bold text-white rounded-full flex items-center gap-1.5 shadow-md shadow-[#9b7eb8]/10 transition-transform hover:scale-[1.01] cursor-pointer animate-pulse"
              >
                Enter Dashboard <Check className="w-4 h-4 text-white" />
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
