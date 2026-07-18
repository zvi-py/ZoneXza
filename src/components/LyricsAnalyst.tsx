import React, { useState, useEffect } from "react";
import { X, Info, HelpCircle, Layers, Quote, BookOpen } from "lucide-react";
import { Track } from "../types";

interface LyricsAnalystProps {
  track: Track | null;
  onClose: () => void;
  username: string;
}

interface AnalysisPayload {
  theme: string;
  emotionalResonance: string;
  keywordsAnalyst: string[];
  acousticPairing: string;
  lyricSnippetHighlight: string;
}

export default function LyricsAnalyst({ track, onClose, username }: LyricsAnalystProps) {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisPayload | null>(null);

  useEffect(() => {
    if (!track) {
      setAnalysis(null);
      return;
    }

    const fetchAnalysis = async () => {
      setLoading(true);
      try {
        const response = await fetch("/api/lyrics-intelligence", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ trackId: track.id, username })
        });

        if (response.ok) {
          const data = await response.json();
          setAnalysis(data.analysis || null);
        }
      } catch (err) {
        console.warn("Failed retrieving semantic lyric metrics:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalysis();
  }, [track]);

  if (!track) return null;

  return (
    <div id="lyrics-analyst-drawer" className="fixed inset-y-0 right-0 w-full sm:w-[460px] bg-[#fdfbfa]/95 border-l border-[#c8aac3]/30 z-50 p-6 shadow-2xl overflow-y-auto flex flex-col justify-between backdrop-blur-lg text-[#1a1218]">
      
      {/* DRAWER TOP BAR */}
      <div className="flex items-center justify-between border-b border-[#c8aac3]/30 pb-4" id="drawer-header">
        <div className="flex items-center gap-2">
          <BookOpen className="text-[#d98a8a] w-5 h-5" />
          <h3 className="text-sm font-bold uppercase font-mono text-[#1a1218] tracking-wider">
            Semantic Lyric AI Engine
          </h3>
        </div>
        <button
          onClick={onClose}
          className="p-1 px-2.5 bg-white hover:bg-[#9b7eb8]/10 text-[#5c4a58] hover:text-[#1a1218] rounded-xl border border-[#c8aac3]/30 cursor-pointer shadow-sm font-bold"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* TRACK PROFILE COVER SECTION */}
      <div className="space-y-4 py-5" id="drawer-track-card">
        <div className="flex gap-4 items-center">
          <div className="w-16 h-16 rounded-xl overflow-hidden border border-[#c8aac3]/30 flex-shrink-0 shadow-sm">
            <img src={track.imageUrl} alt={track.title} className="w-full h-full object-cover" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-[#1a1218] font-sans">{track.title}</h4>
            <p className="text-xs text-[#5c4a58] font-sans font-semibold">{track.artist}</p>
            <div className="flex items-center gap-2 mt-1" id="drawer-feats-row">
              <span className="text-[9px] font-mono px-2 py-0.5 bg-[#d98a8a]/10 border border-[#d98a8a]/20 text-[#d98a8a] rounded-full font-bold">
                BPM {track.features.tempo}
              </span>
              <span className="text-[9px] font-mono text-[#9b7eb8]/70 font-bold">YEAR {track.releaseYear}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ANALYSIS STREAM COMPRESSED VIEW */}
      <div className="flex-1 space-y-6 overflow-y-auto pr-1" id="drawer-analysis-loader">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3" id="lyrics-drawer-loading">
            <span className="w-7 h-7 border-2 border-[#d98a8a] border-t-transparent rounded-full animate-spin"></span>
            <span className="text-xs font-mono text-[#d98a8a] uppercase tracking-widest animate-pulse font-extrabold">Running semantic literary checks...</span>
          </div>
        ) : analysis ? (
          <div className="space-y-6 font-sans text-xs py-2" id="drawer-analysis-scroller">
            
            {/* CORE METAPHOR CARD */}
            <div className="space-y-1 bg-[#d98a8a]/5 border border-[#d98a8a]/15 p-4 rounded-2xl">
              <span className="text-[10px] font-mono text-[#d98a8a] uppercase tracking-widest font-extrabold">Lyrical Meta-Theme</span>
              <p className="text-[#1a1218] text-sm font-extrabold pt-1 leading-snug">{analysis.theme}</p>
            </div>

            {/* SECTOR HIGHLIGHT QUOTE */}
            <div className="space-y-2 border-l-2 border-[#d98a8a] pl-4 py-1 italic relative bg-[#d98a8a]/4 rounded-r-xl">
              <Quote className="absolute top-1 right-2 w-14 h-14 text-[#d98a8a]/5 stroke-1 pointer-events-none" />
              <span className="text-[9px] font-mono text-[#d98a8a] uppercase tracking-widest block font-extrabold">Signature Snippet</span>
              <p className="text-[#1a1218] text-xs italic leading-relaxed pt-1 select-all font-sans font-medium">
                " {analysis.lyricSnippetHighlight} "
              </p>
            </div>

            {/* RESONANCE PARALLAX */}
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-[#9b7eb8] uppercase tracking-widest font-extrabold">Resonance Analysis</span>
              <p className="text-[#5c4a58] leading-relaxed text-[11px] pt-1 font-sans font-medium">{analysis.emotionalResonance}</p>
            </div>

            {/* ACOUSTIC MATCH EXPLANATION */}
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-[#9b7eb8] uppercase tracking-widest font-extrabold">Audio Calibration Matrix</span>
              <p className="text-[#5c4a58] leading-relaxed text-[11px] pt-1 font-sans flex items-start gap-1.5 p-3 bg-white/60 border border-[#c8aac3]/30 rounded-xl select-none font-semibold shadow-sm">
                <Info className="w-5 h-5 text-[#d98a8a] flex-shrink-0 mt-0.5" />
                <span>{analysis.acousticPairing}</span>
              </p>
            </div>

            {/* INTERACTIVE ALIGNMENT KEYWORDS */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono text-[#9b7eb8] uppercase tracking-widest font-extrabold">Semantic Vectors</span>
              <div className="flex flex-wrap gap-2 pt-1">
                {analysis.keywordsAnalyst.map((kw, kIdx) => (
                  <span
                    key={kIdx}
                    className="px-2.5 py-1 bg-white border border-[#c8aac3]/30 rounded-xl text-[10px] font-mono text-[#5c4a58] uppercase font-bold shadow-sm"
                  >
                    #{kw}
                  </span>
                ))}
              </div>
            </div>

          </div>
        ) : (
          <div className="text-center py-20 text-[#9b7eb8]/70 space-y-2" id="drawer-analysis-error">
            <HelpCircle className="w-8 h-8 mx-auto stroke-1 text-[#d98a8a]" />
            <p className="text-xs font-bold text-[#1a1218]">Semantic coordinates unavailable</p>
          </div>
        )}
      </div>

      {/* FOOTER ROW */}
      <div className="border-t border-[#c8aac3]/25 pt-4 flex justify-between text-[10px] font-mono text-[#9b7eb8]/70 font-bold" id="drawer-footer">
        <span>MODEL: GEMINI-3.5-FLASH</span>
        <span>ENGINE: LYRICS-NLP</span>
      </div>

    </div>
  );
}
