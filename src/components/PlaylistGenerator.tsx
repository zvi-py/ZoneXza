import React, { useState } from "react";
import { Play, Pause, Plus, BookOpen, Clock, Download, Layers, CheckCircle2, Headphones } from "lucide-react";
import { Track } from "../types";
import { trackToVector, calculateCosineSimilarity } from "../../server/recommender";

interface PlaylistGeneratorProps {
  tracks: Track[];
  onTrackSelect: (track: Track, andPlay: boolean) => void;
  currentTrack: Track | null;
  isPlaying: boolean;
  username: string;
}

interface GeneratedPlaylist {
  title: string;
  description: string;
  songs: Track[];
}

export default function PlaylistGenerator({
  tracks,
  onTrackSelect,
  currentTrack,
  isPlaying,
  username
}: PlaylistGeneratorProps) {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [playlist, setPlaylist] = useState<GeneratedPlaylist | null>(null);

  const playlistScenarios = [
    { label: "Gym Power Fuel", prompt: "heavy fast adrenaline gym electronic songs to boost heartbeat power lift workout hits", iconType: "gym" },
    { label: "Sunset Midnight Drive", prompt: "retro synth wave outrun digital drive night highway cruising songs", iconType: "drive" },
    { label: "Tropical Shower Jam", prompt: "shower singing feel-good danceable tropical pop vocal hits splash", iconType: "shower" },
    { label: "Lo-Fi Study Haven", prompt: "quiet soft warm lofi rainy acoustic songs to clear anxiety study focus calm beats", iconType: "study" }
  ];

  const handleGeneratePlaylist = (customPrompt?: string) => {
    const activePrompt = customPrompt || prompt;
    if (!activePrompt.trim()) return;

    setLoading(true);
    
    // Simulate complex vector query
    setTimeout(() => {
      // Direct vector simulation based on keyword matching
      const words = activePrompt.toLowerCase();
      let targetCoords = [0.6, 0.6, 0.5, 0.4, 0.5, 0.5]; // Default vector [dan, nrg, val, aco, normTempo, normPop]
      let pName = "AI Custom Sensations Set";
      let pDesc = "A custom-welded acoustic journey aligned perfectly with your prompt criteria.";

      if (words.includes("gym") || words.includes("workout") || words.includes("lift") || words.includes("cardio") || words.includes("fast") || words.includes("adrenaline") || words.includes("heavy") || words.includes("collapse") || words.includes("stronger") || words.includes("hype")) {
        targetCoords = [0.78, 0.90, 0.60, 0.03, 0.88, 0.90]; // High danceability, high energy, fast tempo
        pName = "Gym Power Fuel";
        pDesc = "High-octane workout anthems and pulse-pounding beats to drive your physical limits and build adrenaline.";
      } else if (words.includes("drive") || words.includes("highway") || words.includes("cruising") || words.includes("road") || words.includes("night") || words.includes("midnight") || words.includes("retro") || words.includes("synth") || words.includes("neon") || words.includes("outrun")) {
        targetCoords = [0.76, 0.81, 0.52, 0.02, 0.68, 0.86]; // Driving beat, retro synth feels
        pName = "Sunset Midnight Drive";
        pDesc = "Atmospheric late-night driving anthems, retro waves, and neon-lit highway cruising frequencies.";
      } else if (words.includes("shower") || words.includes("singing") || words.includes("feel-good") || words.includes("tropical") || words.includes("splash") || words.includes("water") || words.includes("soap") || words.includes("bathroom") || words.includes("flowers") || words.includes("levitating")) {
        targetCoords = [0.82, 0.75, 0.78, 0.08, 0.62, 0.92]; // Upbeat feel-good vocal pop
        pName = "Tropical Shower Jam";
        pDesc = "Breezy vocal pop, splashy summer rhythms, and feel-good anthems perfectly tuned for bathroom karaoke.";
      } else if (words.includes("study") || words.includes("focus") || words.includes("lofi") || words.includes("quiet") || words.includes("relax") || words.includes("calm") || words.includes("coffee") || words.includes("instrumental") || words.includes("library") || words.includes("debussy")) {
        targetCoords = [0.46, 0.25, 0.42, 0.72, 0.22, 0.80]; // Low energy, low tempo, high acousticness
        pName = "Lo-Fi Study Haven";
        pDesc = "Gentle lofi loops, warm ambient acoustic tones, and cozy instrumental waves to protect your cognitive focus.";
      } else if (words.includes("classical") || words.includes("cinematic") || words.includes("orchestra") || words.includes("symphony") || words.includes("void")) {
        targetCoords = [0.28, 0.28, 0.38, 0.88, 0.30, 0.73];
        pName = "Icy Solitude Celestial";
        pDesc = "Majestic, grand-scale cellos and distant stellar orchestrations for space voyages.";
      }

      // Calculate absolute Euclidian matching vectors among catalog tracks
      const scoredTracks = tracks.map(track => {
        const trackVec = trackToVector(track.features);
        const sim = calculateCosineSimilarity(targetCoords, trackVec);
        return { track, sim };
      });

      // Filter and pick top 4 matching metrics
      const elements = scoredTracks
        .sort((a, b) => b.sim - a.sim)
        .slice(0, 4)
        .map(x => x.track);

      setPlaylist({
        title: pName,
        description: pDesc,
        songs: elements
      });

      setLoading(false);
    }, 1200);
  };

  // Safe client-side config export
  const exportPlaylistConfig = () => {
    if (!playlist) return;
    const configString = JSON.stringify(playlist, null, 2);
    const blob = new Blob([configString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${playlist.title.toLowerCase().replace(/[\x20]/g, "_")}_playlist_manifest.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const playFullQueue = () => {
    if (!playlist || playlist.songs.length === 0) return;
    onTrackSelect(playlist.songs[0], true);
  };

  return (
    <div id="playlist-generator-viewport" className="pb-32 font-sans text-[#1a1218] flex flex-col gap-8 w-full animate-fade-in">
      
      {/* HEADER PAGE */}
      <div className="space-y-1" id="playlist-header">
        <h2 className="text-4xl md:text-5xl font-black text-[#1a1218] tracking-tight flex items-center gap-2">
          <Layers className="text-[#d98a8a] w-8 h-8 animate-pulse" /> 
          Fluid Playlist <span className="editorial-serif text-[#d98a8a] font-black text-coral-glow ml-0.5">Synthesizer</span>
        </h2>
        <p className="text-base md:text-lg text-[#5c4a58]/95 font-sans font-medium leading-relaxed">
          Create thematic audio flows or select mood blueprints to instantly fuse track selections across multi-dimensional metrics.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="playlist-layout">
        
        {/* LEFT WORKZONE: PROMPTS PORTALS */}
        <div className="lg:col-span-5 flex flex-col gap-6" id="playlist-left">
          
          <div className="glass-liquid rounded-[32px] p-6 border border-white/40 shadow-2xl bg-white/35 space-y-4">
            <h3 className="text-sm font-extrabold uppercase font-mono tracking-wider text-[#d98a8a] flex items-center gap-2">
              Playlist Synthesis Input
            </h3>

            {/* TEXT INPUT SCENARIOS */}
            <div className="space-y-4" id="playlist-prompt-block">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe your desired soundscape (e.g. coffee lounge, cozy lofi)..."
                className="w-full px-5 py-4 bg-white/70 border border-[#c8aac3]/30 rounded-xl text-[#1a1218] font-sans text-sm focus:outline-none focus:border-[#d98a8a] focus:ring-1 focus:ring-purple-500/20 transition-all placeholder:text-[#9c8898]/55 font-semibold"
              />

              <button
                type="button"
                onClick={() => handleGeneratePlaylist()}
                disabled={loading || !prompt.trim()}
                className="w-full py-4 bg-gradient-to-r from-[#9b7eb8] to-[#d98a8a] hover:brightness-110 active:scale-95 transition-all text-white font-sans font-bold uppercase tracking-wider text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-purple-650/10"
              >
                {loading ? (
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white/100 rounded-full animate-spin"></span>
                ) : (
                  <>
                    <Layers className="w-4 h-4 text-white animate-pulse" /> Deploy Automated Sensory Playlist
                  </>
                )}
              </button>
            </div>

            {/* QUICK SEED BUTTON GRID */}
            <div className="space-y-2 border-t border-[#c8aac3]/20 pt-4">
              <p className="text-[11px] font-mono text-[#9c8898] uppercase tracking-widest font-extrabold">Instant Blueprint Seeds</p>
              <div className="grid grid-cols-1 gap-2">
                {playlistScenarios.map((sc, scIdx) => (
                  <button
                    key={scIdx}
                    onClick={() => {
                      setPrompt(sc.prompt);
                      handleGeneratePlaylist(sc.prompt);
                    }}
                    className="p-3 bg-white/45 hover:bg-[#d98a8a]/10 border border-[#c8aac3]/25 hover:border-[#d98a8a]/30 rounded-xl flex items-center justify-between text-left transition-colors text-xs font-sans text-[#5c4a58] hover:text-[#1a1218] cursor-pointer group"
                  >
                    <span className="flex items-center gap-2.5">
                      {sc.iconType === "gym" && <Layers className="w-4 h-4 text-[#d98a8a]" />}
                      {sc.iconType === "drive" && <Clock className="w-4 h-4 text-[#d98a8a]" />}
                      {sc.iconType === "shower" && <Headphones className="w-4 h-4 text-[#d98a8a]" />}
                      {sc.iconType === "study" && <BookOpen className="w-4 h-4 text-[#d98a8a]" />}
                      <span className="font-bold">{sc.label}</span>
                    </span>
                    <span className="text-[9px] font-mono text-[#d98a8a] group-hover:translate-x-1 transition-transform uppercase font-extrabold">
                      Deploy Seed
                    </span>
                  </button>
                ))}
              </div>
            </div>

          </div>

        </div>

        {/* RIGHT WORKZONE: INTERACTIVE COVERS SHEET */}
        <div className="lg:col-span-7" id="playlist-right">
          {playlist ? (
            <div className="glass-liquid rounded-[32px] p-6 border border-white/40 shadow-2xl bg-white/35 space-y-5 animate-fade-in" id="playlist-output-panel">
              
              {/* PLAYLIST LOG DETAILS INTERFACE */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#c8aac3]/15 pb-4">
                <div className="space-y-2">
                  <span className="text-[11px] font-mono font-extrabold bg-[#d98a8a]/20 text-[#d98a8a] border border-[#d98a8a]/40 px-3.5 py-1 rounded-full uppercase">
                    WELDED COMPLETE
                  </span>
                  <h3 className="text-2xl font-black text-[#1a1218] font-sans mt-2">{playlist.title}</h3>
                  <p className="text-sm md:text-base text-[#5c4a58]/95 font-sans leading-relaxed">{playlist.description}</p>
                </div>

                <div className="flex gap-2" id="playlist-aux-actions">
                  <button
                    onClick={exportPlaylistConfig}
                    className="p-2 px-3 py-2 bg-white/40 hover:bg-[#d98a8a]/10 border border-[#c8aac3]/20 hover:border-[#d98a8a]/35 rounded-xl text-[10.5px] text-[#d98a8a] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                    title="Export playlist config manifest"
                  >
                    <Download className="w-4 h-4 text-[#d98a8a]" /> Export JSON
                  </button>
                  <button
                    onClick={playFullQueue}
                    className="p-2 px-3 py-2 bg-white/60 hover:bg-white/80 active:scale-95 rounded-xl text-[10.5px] text-[#1a1218] flex items-center gap-1 font-bold cursor-pointer transition-all border border-[#c8aac3]/25"
                  >
                    <Headphones className="w-4 h-4 text-[#d98a8a] animate-bounce" /> Play Queue
                  </button>
                </div>
              </div>

              {/* SONG LIST COMPILATION */}
              <div className="space-y-2" id="playlist-songs-stack">
                {playlist.songs.map((song, sIdx) => {
                  const isPlayingHere = currentTrack?.id === song.id && isPlaying;
                  return (
                    <div
                      key={song.id}
                      className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all ${
                        isPlayingHere 
                          ? "bg-[#d98a8a]/20 border-[#d98a8a]/45 shadow-sm" 
                          : "bg-white/45 border-[#c8aac3]/20 hover:border-[#9b7eb8]/30 hover:bg-white/70"
                      }`}
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        <span className="text-xs font-mono font-bold text-[#9c8898]/60 w-4 text-right">
                          {sIdx + 1}
                        </span>

                        <div className="relative w-10 h-10 rounded-xl border border-[#c8aac3]/20 overflow-hidden flex-shrink-0 group">
                          <img src={song.imageUrl} alt={song.title} className="w-full h-full object-cover" />
                          <button
                            onClick={() => onTrackSelect(song, true)}
                            className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity"
                          >
                            {isPlayingHere ? <Pause className="w-4 h-4 text-white" /> : <Play className="w-4 h-4 text-white ml-0.5" />}
                          </button>
                        </div>

                        <div className="overflow-hidden">
                          <h4 
                            onClick={() => onTrackSelect(song, false)}
                            className={`text-xs font-extrabold truncate hover:text-[#d98a8a] transition-colors cursor-pointer font-sans ${
                              isPlayingHere ? "text-[#d98a8a]" : "text-[#1a1218]"
                            }`}
                          >
                            {song.title}
                          </h4>
                          <p className="text-[10px] text-[#5c4a58] truncate mt-0.5 font-sans">
                            {song.artist}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 font-mono text-[#9c8898]/70 text-[9px]" id="playlist-song-meta-cell">
                        <span className="hidden sm:inline font-bold">{song.album}</span>
                        <span className="text-[#c8aac3]/50">•</span>
                        <div className="flex items-center gap-1 select-none font-bold">
                          <Layers className="w-3 h-3 text-[#d98a8a]" />
                          <span>Energy {(song.features.energy * 100).toFixed(0)}%</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          ) : (
            <div className="text-center py-24 bg-white/35 rounded-[32px] border border-dashed border-[#c8aac3]/30 flex flex-col items-center justify-center p-6 shadow-sm" id="playlist-empty-state">
              <Layers className="w-10 h-10 text-[#d98a8a] animate-pulse stroke-1 mb-3" />
              <p className="text-sm font-bold text-[#1a1218] font-sans">Synthesis Core is Standing By</p>
              <p className="text-xs text-[#5c4a58] font-sans max-w-sm mt-1 leading-relaxed">
                Deploy an automated sensory scenario on the left panel to execute multi-track matching calculations.
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
