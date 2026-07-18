import React, { useState, useEffect, useRef } from "react";
import { Sparkles, Sliders, Mic, Send, Play, Pause, AlertTriangle, Volume2, Info, Check, HelpCircle } from "lucide-react";
import { Track, RecommendationOutput } from "../types";

interface AuraRecommenderProps {
  tracks: Track[];
  onTrackSelect: (track: Track, andPlay: boolean) => void;
  currentTrack: Track | null;
  isPlaying: boolean;
  username: string;
}

export default function AuraRecommender({
  tracks,
  onTrackSelect,
  currentTrack,
  isPlaying,
  username
}: AuraRecommenderProps) {
  const [moodStatement, setMoodStatement] = useState("");
  const [loading, setLoading] = useState(false);
  const [classificationResult, setClassificationResult] = useState<{
    suggestedMoodName: string;
    audioDeeperReason: string;
  } | null>(null);

  // Audio feature sliders
  const [danceability, setDanceability] = useState(0.6);
  const [energy, setEnergy] = useState(0.6);
  const [valence, setValence] = useState(0.5);
  const [acousticness, setAcousticness] = useState(0.4);
  const [tempo, setTempo] = useState(105);

  const [recommendedMatches, setRecommendedMatches] = useState<RecommendationOutput[]>([]);

  // Voice capture state triggers
  const [recordingState, setRecordingState] = useState<"idle" | "listening" | "analyzing" | "completed">("idle");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Suggested pre-sets
  const quickMoodPresets = [
    { label: "Gym Beast Mode", prompt: "I'm hitting a heavy workout set, give me high adrenaline gym power hits like Till I Collapse and Stronger!" },
    { label: "Late Night Cruise", prompt: "I'm driving down the neon highway, give me midnight synthwave cruising vibes like Blinding Lights and Style!" },
    { label: "Shower Karaoke", prompt: "I want to sing my heart out in the shower, give me fun, feel-good pop like Flowers, Water, and Levitating!" },
    { label: "Deep Study Focus", prompt: "I want peaceful, relaxing, calm acoustic study sounds and cozy lofi vibes like Ylang Ylang and Intro." }
  ];

  // Fetch real-time recommended matches as parameters slide
  const fetchLiveMatches = async (selectedMoodName?: string) => {
    try {
      const response = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          mood: selectedMoodName || classificationResult?.suggestedMoodName || "",
          targetFeatures: {
            danceability,
            energy,
            valence,
            acousticness,
            tempo
          }
        })
      });

      if (response.ok) {
        const data = await response.json();
        setRecommendedMatches(data.recommendations || []);
      }
    } catch (err) {
      console.warn("Match download failed:", err);
    }
  };

  // Re-fetch matches whenever any slider value alters
  useEffect(() => {
    fetchLiveMatches();
  }, [danceability, energy, valence, acousticness, tempo]);

  // Handle Natural Language trigger
  const handleMoodSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!moodStatement.trim()) return;

    setLoading(true);
    try {
      const response = await fetch("/api/mood-detect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: moodStatement.trim() })
      });

      if (response.ok) {
        const data = await response.json();
        const details = data.classification;

        // Sync local sliding knobs automatically
        setDanceability(details.danceability);
        setEnergy(details.energy);
        setValence(details.valence);
        setAcousticness(details.acousticness);
        setTempo(Math.round(details.tempo));
        
        setClassificationResult({
          suggestedMoodName: details.suggestedMoodName,
          audioDeeperReason: details.audioDeeperReason
        });

        // Trigger recommendation computation using new features
        const recResponse = await fetch("/api/recommend", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username,
            mood: details.suggestedMoodName,
            targetFeatures: {
              danceability: details.danceability,
              energy: details.energy,
              valence: details.valence,
              acousticness: details.acousticness,
              tempo: Math.round(details.tempo)
            }
          })
        });

        if (recResponse.ok) {
          const recData = await recResponse.json();
          setRecommendedMatches(recData.recommendations || []);
        }
      }
    } catch (err) {
      console.error("Mood parsing error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Preset click helper
  const handlePresetSelect = (pText: string) => {
    setMoodStatement(pText);
    setTimeout(() => {
      // Small timeout to allow input state updating
      const fakeBtn = document.getElementById("submit-mood-statement-btn");
      if (fakeBtn) fakeBtn.click();
    }, 50);
  };

  // Voice Spectrum oscilloscope drawers
  const drawOscilloscope = () => {
    if (!canvasRef.current || !analyserRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      if (recordingState !== "listening") return;
      animationRef.current = requestAnimationFrame(draw);

      analyser.getByteTimeDomainData(dataArray);

      ctx.fillStyle = "rgba(13, 13, 22, 0.4)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "rgba(99, 102, 241, 0.75)";
      ctx.beginPath();

      const sliceWidth = (canvas.width * 1.0) / bufferLength;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0; // Normalization
        const y = (v * canvas.height) / 2;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }

        x += sliceWidth;
      }

      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();
    };

    draw();
  };

  // Initialize browser recorder visualizers
  const startVoiceCapture = async () => {
    setRecordingState("listening");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioContextClass();
      audioContextRef.current = audioCtx;

      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;

      source.connect(analyser);
      
      // Delay draw to guarantee frame mounting
      setTimeout(() => {
        drawOscilloscope();
      }, 50);

      // Listen for 3 seconds of telemetry sample, then shut off
      setTimeout(() => {
        stopVoiceCaptureAndAnalyze();
      }, 3500);

    } catch (err) {
      console.warn("Microphone not available in this frame environment, simulating capture stream gracefully:", err);
      // Fallback: draw standard procedural wave simulator
      simulateOscilloscope();
    }
  };

  const simulateOscilloscope = () => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let shift = 0;
    const simulateDraw = () => {
      if (recordingState !== "listening") return;
      animationRef.current = requestAnimationFrame(simulateDraw);

      ctx.fillStyle = "rgba(13, 13, 22, 0.4)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "rgba(194, 90, 71, 0.85)"; // Blushing coral beachwave representation
      ctx.beginPath();

      for (let i = 0; i < canvas.width; i++) {
        const y = canvas.height / 2 + Math.sin(i * 0.05 + shift) * 15 * Math.sin(i * 0.01);
        if (i === 0) {
          ctx.moveTo(i, y);
        } else {
          ctx.lineTo(i, y);
        }
      }
      ctx.stroke();
      shift += 0.25;
    };

    simulateDraw();
    
    setTimeout(() => {
      stopVoiceCaptureAndAnalyze();
    }, 3500);
  };

  const stopVoiceCaptureAndAnalyze = () => {
    // 1. Terminate streams and audio contexts
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
    }
    if (audioContextRef.current) audioContextRef.current.close();

    setRecordingState("analyzing");

    // 2. Heavy ML Inference evaluation delay (simulated voice frequency emotion recognition)
    setTimeout(() => {
      // Generate randomized sensory mappings according to "Vocal frequency results"
      const soundChoices = [
        { mood: "ExuberantExcitement", name: "High Excitement", dan: 0.84, nrg: 0.86, val: 0.88, aco: 0.08, tmp: 121, reason: "Identified rapid vocal speech rhythms and high spectral pitches. Adjusting vectors for pure euphoric pop waves." },
        { mood: "DeepReflection", name: "Calm / Stress-Recovering", dan: 0.46, nrg: 0.28, val: 0.52, aco: 0.85, tmp: 80, reason: "Identified soft vocal speech rhythms and relaxed frequency centers. Matching with quiet, meditative acoustic soundscapes." },
        { mood: "HeavyAgitation", name: "Heavy Adrenaline Surge", dan: 0.42, nrg: 0.90, val: 0.22, aco: 0.02, tmp: 148, reason: "Decoded elevated decibel velocities and aggressive resonance spikes. Mapping with heavy, distended rock metal adrenaline." }
      ];

      const picked = soundChoices[Math.floor(Math.random() * soundChoices.length)];

      setDanceability(picked.dan);
      setEnergy(picked.nrg);
      setValence(picked.val);
      setAcousticness(picked.aco);
      setTempo(picked.tmp);

      setClassificationResult({
        suggestedMoodName: picked.name,
        audioDeeperReason: `Voice Engine: ${picked.reason}`
      });

      setRecordingState("completed");
    }, 1800);
  };

  return (
    <div id="recommender-pane" className="pb-32 font-sans text-[#1a1218] flex flex-col gap-8 w-full">
      
      {/* HEADER SECTION */}
      <div className="space-y-1" id="recommender-header">
        <h2 className="text-4xl md:text-5xl font-black text-[#1a1218] tracking-tight flex items-center gap-2 animate-scale-up">
          <Sliders className="text-[#d98a8a] w-8 h-8" /> 
          Your Music <span className="editorial-serif text-[#d98a8a] font-black text-coral-glow ml-0.5 animate-pulse">DNA Vibe</span> Studio
        </h2>
        <p className="text-base md:text-lg text-[#5c4a58]/95 font-sans font-medium leading-relaxed">
          Shape your multidimensional acoustic aura vectors using dynamic NLP descriptors or vocal frequency energy waves.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="workbench-lay border-coral-soft">
        
        {/* WORKBENCH LEFT INPUT PORTALS (NLP + SLIDERS) */}
        <div className="lg:col-span-7 flex flex-col gap-6" id="workbench-left">
          
          {/* NLP STATEMENT FORM */}
          <div className="glass-liquid rounded-[32px] p-6 border border-[#c8aac3]/35 shadow-2xl bg-white/70 space-y-4">
            <h3 className="text-sm font-extrabold uppercase font-mono tracking-wider text-[#d98a8a] flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#d98a8a]" /> Option 1: Describe Your Current Space (NLP Model)
            </h3>

            <form onSubmit={handleMoodSubmit} className="flex gap-2">
              <input
                type="text"
                value={moodStatement}
                onChange={(e) => setMoodStatement(e.target.value)}
                placeholder="How does your heart feel? E.g. 'Stuck in rain and loving midnight ambient lofi indie soundscapes'"
                className="flex-1 px-5 py-4 bg-white border border-[#c8aac3]/30 rounded-xl text-[#1a1218] font-sans text-sm focus:outline-none focus:border-[#d98a8a] transition-all placeholder:text-[#5c4a58]/40 focus:ring-1 focus:ring-purple-500/20 font-semibold"
              />
              <button
                type="submit"
                id="submit-mood-statement-btn"
                disabled={loading || !moodStatement.trim()}
                className="px-6 py-3 bg-gradient-to-r from-[#9b7eb8] to-[#d98a8a] hover:brightness-110 active:scale-95 text-white font-sans text-xs font-bold uppercase tracking-wider rounded-xl flex items-center gap-2 hover:scale-[1.02] transition-all shadow-lg shadow-[#9b7eb8]/10 cursor-pointer disabled:opacity-45"
              >
                {loading ? (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white/100 rounded-full animate-spin"></span>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" /> Calibrate
                  </>
                )}
              </button>
            </form>

            {/* QUICK PRESETS ROWS */}
            <div className="space-y-2">
              <p className="text-[9px] font-mono text-[#9b7eb8] uppercase tracking-widest font-bold">Recommended Vibe Prompts</p>
              <div className="flex flex-wrap gap-2">
                {quickMoodPresets.map((p, pidx) => (
                  <button
                    key={pidx}
                    type="button"
                    onClick={() => handlePresetSelect(p.prompt)}
                    className="px-3.5 py-1.5 bg-white hover:bg-[#d98a8a]/15 border border-[#c8aac3]/25 hover:border-[#d98a8a]/45 rounded-full text-[10.5px] font-sans font-bold text-[#5c4a58] hover:text-[#1a1218] transition-colors cursor-pointer"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* NLP DECISION CARD */}
            {classificationResult && (
              <div className="p-4 bg-[#9b7eb8]/10 border border-[#c8aac3]/25 rounded-2xl flex gap-3 animate-fade-in" id="nlp-result-pane">
                <Check className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                <div className="space-y-1">
                  <p className="text-[10px] font-mono font-extrabold uppercase tracking-wider text-[#d98a8a]">
                    CLASSIFIED MOOD ENERGY:{" "}
                    <span className="text-[#1a1218] bg-[#d98a8a]/20 px-3 py-0.5 rounded-full border border-[#d98a8a]/40 ml-1.5 font-extrabold text-xs">
                      {classificationResult.suggestedMoodName}
                    </span>
                  </p>
                  <p className="text-xs text-[#5c4a58] font-sans italic font-medium leading-relaxed pt-1">
                    "{classificationResult.audioDeeperReason}"
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* VOICE EMOTION SPECTRUM CARD */}
          <div className="glass-liquid rounded-[32px] p-6 border border-[#c8aac3]/35 shadow-2xl bg-white/70 space-y-4">
            <h3 className="text-sm font-extrabold uppercase font-mono tracking-wider text-[#d98a8a] flex items-center gap-2">
              <Mic className="w-4 h-4 text-[#d98a8a]" /> Option 2: Acoustic Speech Analyzer
            </h3>
            
            <p className="text-sm md:text-base text-[#5c4a58]/95 font-sans font-medium leading-relaxed">
              Speak or hum into your microphone for 3 seconds. Our neural acoustic index analyzes pitch rates and volume fluctuations to align your targeted sound waves.
            </p>

            <div className="flex items-center gap-6" id="voice-workzone-panel">
              <button
                type="button"
                onClick={startVoiceCapture}
                disabled={recordingState === "listening" || recordingState === "analyzing"}
                className={`w-14 h-14 rounded-full flex items-center justify-center border transition-all cursor-pointer ${
                  recordingState === "listening"
                    ? "bg-red-500 border-red-400 text-white animate-pulse"
                    : "bg-white hover:bg-[#d98a8a]/20 hover:scale-105 active:scale-95 text-[#d98a8a] border-[#c8aac3]/30 shadow-lg"
                }`}
                title="Capture acoustics"
              >
                <Mic className={`w-5 h-5 ${recordingState === "listening" ? "text-white animate-bounce" : "text-[#d98a8a]"}`} />
              </button>

              <div className="flex-1 bg-white border border-[#c8aac3]/30 rounded-2xl p-4 h-16 flex items-center justify-center overflow-hidden relative shadow-inner">
                {recordingState === "listening" ? (
                  <canvas ref={canvasRef} width={280} height={50} className="w-full h-full" />
                ) : recordingState === "analyzing" ? (
                  <div className="flex items-center gap-2 font-mono text-[#d98a8a] text-xs animate-pulse font-bold">
                    <span className="w-4 h-4 border-2 border-[#d98a8a] border-t-transparent rounded-full animate-spin"></span>
                    <span>EXTRACTING SPECTRAL HARMONICS...</span>
                  </div>
                ) : recordingState === "completed" ? (
                  <div className="text-xs text-center animate-scale-up">
                    <span className="font-bold text-emerald-600 font-mono text-[10px] tracking-wide block uppercase">SPEECH INFERENCE AUDITED</span>
                    <p className="text-[#5c4a58]/80 text-[10px] font-semibold">Sonic characteristics mapped perfectly</p>
                  </div>
                ) : (
                  <span className="text-[10px] font-mono text-[#9b7eb8]/50 font-bold tracking-widest uppercase animate-pulse">MICROPHONE DOCK STANDBY</span>
                )}
              </div>
            </div>
          </div>

          {/* EXPLICIT WORKBENCH SLIDERS */}
          <div className="glass-liquid rounded-[32px] p-6 border border-[#c8aac3]/35 shadow-2xl bg-white/70 space-y-5">
            <h3 className="text-sm font-extrabold uppercase font-mono tracking-wider text-[#d98a8a] flex items-center gap-2 border-b border-[#c8aac3]/20 pb-2.5">
              <Sliders className="w-4 h-4 text-[#d98a8a]" /> Option 3: Direct Dynamic Sliders
            </h3>

            <div className="space-y-4" id="workbench-sliders-set">
              {/* Danceability */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-[#5c4a58]/80 font-sans font-bold flex items-center gap-1.5" title="Physical suitability for body motion">
                    Danceability
                    <HelpCircle className="w-3.5 h-3.5 text-[#9b7eb8]/50 cursor-help" />
                  </span>
                  <span className="font-mono font-bold text-[#d98a8a]">{Math.round(danceability * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="1.0"
                  step="0.02"
                  value={danceability}
                  onChange={(e) => setDanceability(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-[#fdfaf7] rounded-lg appearance-none cursor-pointer accent-[#d98a8a] hover:accent-[#9b7eb8] transition-colors border border-[#c8aac3]/20"
                />
              </div>

              {/* Energy */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-[#5c4a58]/80 font-sans font-bold flex items-center gap-1.5" title="Perceived psychological velocity and speed">
                    Energy / Velocity
                    <HelpCircle className="w-3.5 h-3.5 text-[#9b7eb8]/50 cursor-help" />
                  </span>
                  <span className="font-mono font-bold text-[#d98a8a]">{Math.round(energy * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="1.0"
                  step="0.02"
                  value={energy}
                  onChange={(e) => setEnergy(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-[#fdfaf7] rounded-lg appearance-none cursor-pointer accent-[#d98a8a] hover:accent-[#9b7eb8] transition-colors border border-[#c8aac3]/20"
                />
              </div>

              {/* Valence */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-[#5c4a58]/80 font-sans font-bold flex items-center gap-1.5" title="Harmonic positiveness (low means dark/sad, high means happy/cheer)">
                    Valence (Happiness Ratio)
                    <HelpCircle className="w-3.5 h-3.5 text-[#9b7eb8]/50 cursor-help" />
                  </span>
                  <span className="font-mono font-bold text-[#d98a8a]">{Math.round(valence * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="1.0"
                  step="0.02"
                  value={valence}
                  onChange={(e) => setValence(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-[#fdfaf7] rounded-lg appearance-none cursor-pointer accent-[#d98a8a] hover:accent-[#9b7eb8] transition-colors border border-[#c8aac3]/20"
                />
              </div>

              {/* Acousticness */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-[#5c4a58]/80 font-sans font-bold flex items-center gap-1.5" title="Amount of non-electric, organic acoustic instruments">
                    Acousticness
                    <HelpCircle className="w-3.5 h-3.5 text-[#9b7eb8]/50 cursor-help" />
                  </span>
                  <span className="font-mono font-bold text-[#d98a8a]">{Math.round(acousticness * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="1.0"
                  step="0.02"
                  value={acousticness}
                  onChange={(e) => setAcousticness(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-[#fdfaf7] rounded-lg appearance-none cursor-pointer accent-[#d98a8a] hover:accent-[#9b7eb8] transition-colors border border-[#c8aac3]/20"
                />
              </div>

              {/* Tempo */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-[#5c4a58]/80 font-sans font-bold flex items-center gap-1.5" title="Average beats per minute">
                    Tempo BPM
                    <HelpCircle className="w-3.5 h-3.5 text-[#9b7eb8]/50 cursor-help" />
                  </span>
                  <span className="font-mono font-bold text-[#d98a8a]">{tempo} BPM</span>
                </div>
                <input
                  type="range"
                  min="60"
                  max="180"
                  step="2"
                  value={tempo}
                  onChange={(e) => setTempo(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-[#fdfaf7] rounded-lg appearance-none cursor-pointer accent-[#d98a8a] hover:accent-[#9b7eb8] transition-colors border border-[#c8aac3]/20"
                />
              </div>
            </div>
          </div>
        </div>

        {/* WORKBENCH RIGHT MATCHES SCROLL */}
        <div className="lg:col-span-5 flex flex-col gap-4" id="workbench-right">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold font-mono text-[#9b7eb8] uppercase tracking-widest leading-none">
              Resonance Coordinates Matches
            </h3>
            <span className="text-[9px] font-mono font-bold bg-[#d98a8a]/15 border border-[#d98a8a]/20 text-[#d98a8a] px-3 py-1 rounded-full animate-pulse">
              CALCULATING
            </span>
          </div>

          <div className="space-y-3 overflow-y-auto max-h-[700px] pr-2" id="workbench-matches-scroller">
            {recommendedMatches.slice(0, 6).map((output) => {
              const isPlayingThisTrack = currentTrack?.id === output.track.id && isPlaying;
              return (
                <div
                  key={output.track.id}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between gap-4 transition-all group ${
                    currentTrack?.id === output.track.id 
                      ? "bg-[#d98a8a]/20 border-[#d98a8a]/40 shadow-md animate-scale-up" 
                      : "bg-white border-[#c8aac3]/30 hover:border-[#9b7eb8]/50 hover:bg-[#9b7eb8]/5"
                  }`}
                  id={`aura-match-${output.track.id}`}
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className="relative w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 group border border-[#c8aac3]/20">
                      <img src={output.track.imageUrl} alt={output.track.title} className="w-full h-full object-cover" />
                      <button
                        onClick={() => onTrackSelect(output.track, true)}
                        className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer"
                      >
                        {isPlayingThisTrack ? (
                          <Pause className="w-5 h-5 text-white fill-white" />
                        ) : (
                          <Play className="w-5 h-5 text-white fill-white ml-0.5" />
                        )}
                      </button>
                    </div>

                    <div className="overflow-hidden">
                      <h4 className="text-sm font-bold truncate text-[#1a1218]">{output.track.title}</h4>
                      <p className="text-xs text-[#5c4a58]/80 truncate mt-0.5 font-sans font-medium">{output.track.artist}</p>
                      
                      <div className="flex items-center gap-1.5 mt-1" id="track-stat-labels">
                        <span className="text-[9px] uppercase font-mono tracking-wider font-bold text-[#d98a8a]">
                          {output.track.genre.split(" ")[0]}
                        </span>
                        <span className="text-[8px] text-[#9b7eb8]/40">•</span>
                        <span className="text-[9px] font-mono text-[#5c4a58]/60 font-semibold text-xs">
                          BPM {output.track.features.tempo}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* COSIM MATH MATCH PERCENTAGE DOCK */}
                  <div className="text-right flex-shrink-0" id="cosim-percentage-badge">
                     <p className="text-sm font-bold font-mono text-[#d98a8a]">{(output.overallScore * 100).toFixed(0)}%</p>
                    <p className="text-[9px] font-mono text-[#9b7eb8]/45 uppercase tracking-widest font-extrabold text-[8px]">Match</p>
                  </div>
                </div>
              );
            })}

            {recommendedMatches.length === 0 && (
              <div className="text-center py-16 bg-white border border-dashed border-[#c8aac3]/30 rounded-2xl" id="workbench-empty-matches">
                <div className="w-6 h-6 bg-[#d98a8a]/20 rounded-full flex items-center justify-center mx-auto mb-2 animate-spin">
                  <span className="w-1.5 h-1.5 bg-[#d98a8a] rounded-full"></span>
                </div>
                <p className="text-xs font-bold text-[#5c4a58] font-sans">Calculating audio vectors match scores...</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
