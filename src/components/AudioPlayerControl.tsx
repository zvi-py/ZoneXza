import React, { useRef, useEffect, useState } from "react";
import { Play, Pause, SkipForward, SkipBack, Heart, Volume2, Music, RefreshCw, Layers } from "lucide-react";
import { Track } from "../types";

interface AudioPlayerControlProps {
  currentTrack: Track | null;
  isPlaying: boolean;
  onPlayPauseToggle: (isPlaying: boolean) => void;
  onSkipNext: () => void;
  onSkipPrev: () => void;
  likedSongIds: string[];
  skippedSongIds: string[];
  onSyncInteractions: (liked: string[], skipped: string[], playCounts: Record<string, number>) => void;
  username: string;
}

export default function AudioPlayerControl({
  currentTrack,
  isPlaying,
  onPlayPauseToggle,
  onSkipNext,
  onSkipPrev,
  likedSongIds,
  skippedSongIds,
  onSyncInteractions,
  username
}: AudioPlayerControlProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [volume, setVolume] = useState(0.8);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [loop, setLoop] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // Synchronize audio element state with currentTrack changes
  useEffect(() => {
    if (audioRef.current && currentTrack) {
      audioRef.current.src = currentTrack.audioUrl;
      audioRef.current.load();
      if (isPlaying) {
        audioRef.current.play().catch(err => {
          console.warn("Audio autoplay blocked by browser sandbox: ", err);
          onPlayPauseToggle(false);
        });
      }
    }
  }, [currentTrack]);

  // Handle playing/pausing state
  useEffect(() => {
    if (audioRef.current && currentTrack) {
      if (isPlaying) {
        audioRef.current.play().catch(() => onPlayPauseToggle(false));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying]);

  // Volume synchronization
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  // Format MM:SS
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration || currentTrack?.durationMs ? (currentTrack.durationMs / 1000) : 180);
    }
  };

  const handleAudioSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = val;
      setCurrentTime(val);
    }
  };

  // Sync like integration with server ML models
  const handleLikeToggle = async () => {
    if (!currentTrack) return;
    setSyncing(true);

    const isLiked = likedSongIds.includes(currentTrack.id);
    const actionType = isLiked ? "unlike" : "like";

    try {
      const response = await fetch("/api/tracks/interaction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          trackId: currentTrack.id,
          type: actionType
        })
      });

      if (response.ok) {
        const data = await response.json();
        onSyncInteractions(data.likedSongIds, data.skippedSongIds, data.playCounts);
      }
    } catch (err) {
      console.error("Failed to sync liked track vector:", err);
    } finally {
      setSyncing(false);
    }
  };

  // Sync explicit skip feedback
  const handleSkipExplicit = async () => {
    if (!currentTrack) return;
    setSyncing(true);

    try {
      const response = await fetch("/api/tracks/interaction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          trackId: currentTrack.id,
          type: "skip"
        })
      });

      if (response.ok) {
        const data = await response.json();
        onSyncInteractions(data.likedSongIds, data.skippedSongIds, data.playCounts);
        // Force slide to next track
        onSkipNext();
      }
    } catch (err) {
      console.error("Failed to sync skip feedback:", err);
      onSkipNext();
    } finally {
      setSyncing(false);
    }
  };

  const handleAudioEnded = async () => {
    if (loop && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    } else {
      // Trigger silent played count increment on server for personalization metrics
      if (currentTrack) {
        try {
          await fetch("/api/tracks/interaction", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, trackId: currentTrack.id, type: "play" })
          });
        } catch (e) {
          // Silent catch
        }
      }
      onSkipNext();
    }
  };

  return (
    <div className="fixed bottom-4 inset-x-4 h-24 bg-black/80 backdrop-blur-2xl border border-white/10 z-40 px-6 py-4 flex items-center justify-between shadow-2xl rounded-3xl" id="audio-player-dock">
      {/* Hidden browser component audio node */}
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleAudioEnded}
      />

      {/* TRACK DETAILS DISPLAY */}
      <div className="flex items-center gap-4 w-1/4 min-w-[200px]" id="player-track-meta">
        {currentTrack ? (
          <>
            <div className="relative w-14 h-14 rounded-2xl overflow-hidden border border-white/10 shadow-xl flex-shrink-0 group cursor-pointer animate-float-slow" id="player-img-cover">
              <img
                src={currentTrack.imageUrl}
                alt={currentTrack.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              {isPlaying && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center gap-[2.5px] px-3">
                  <div className="w-[3.5px] bg-purple-400 rounded-full animate-wave-fast h-3"></div>
                  <div className="w-[3.5px] bg-purple-400 rounded-full animate-wave-medium h-5"></div>
                  <div className="w-[3.5px] bg-purple-400 rounded-full animate-wave-slow h-2"></div>
                </div>
              )}
            </div>
            <div className="overflow-hidden">
              <h3 className="text-sm font-bold text-white truncate font-sans hover:text-purple-400 transition-colors cursor-pointer" title={currentTrack.title}>
                {currentTrack.title}
              </h3>
              <p className="text-xs text-purple-200/80 truncate font-sans font-semibold">{currentTrack.artist}</p>
              <div className="flex items-center gap-1.5 mt-0.5" id="album-badge">
                <span className="text-[9px] font-bold uppercase px-2 py-0.5 bg-purple-500/15 text-purple-300 border border-purple-500/20 rounded-full font-mono tracking-wider">
                  {currentTrack.genre.split(" ")[0]}
                </span>
                <span className="text-[9px] text-purple-300 font-bold font-mono">BPM {currentTrack.features.tempo}</span>
              </div>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-3" id="player-empty-meta">
            <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10">
              <Music className="w-5 h-5 text-purple-400 animate-pulse" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">Not Streaming</p>
              <p className="text-[10px] text-purple-300/80 font-semibold">Pick a track to activate</p>
            </div>
          </div>
        )}
      </div>

      {/* MID CONTROLLER CONTROLS AND SLIDER */}
      <div className="flex flex-col items-center gap-2 w-2/5" id="player-controls-master">
        <div className="flex items-center gap-6" id="player-buttons-group">
          {/* Loop Option */}
          <button
            onClick={() => setLoop(!loop)}
            disabled={!currentTrack}
            className={`p-1.5 rounded-full hover:bg-white/10 cursor-pointer transition-colors ${loop ? "text-purple-400" : "text-purple-300 hover:text-white"}`}
            title="Loop Song"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {/* Skip Prev */}
          <button
            onClick={onSkipPrev}
            disabled={!currentTrack}
            className="p-1.5 rounded-full hover:bg-white/10 text-purple-300 hover:text-white disabled:opacity-45 cursor-pointer transition-all"
          >
            <SkipBack className="w-5 h-5" />
          </button>

          {/* Main Play/Pause */}
          <button
            onClick={() => onPlayPauseToggle(!isPlaying)}
            disabled={!currentTrack}
            className="w-12 h-12 bg-purple-600 hover:bg-purple-500 hover:scale-105 active:scale-95 text-white rounded-full flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.4)] transition-all cursor-pointer disabled:opacity-50"
            id="play-pause-btn"
          >
            {isPlaying ? <Pause className="w-5 h-5 fill-white" /> : <Play className="w-5 h-5 fill-white ml-0.5" />}
          </button>

          {/* Trigger explicit de-prioritize & skip */}
          <button
            onClick={handleSkipExplicit}
            disabled={!currentTrack || syncing}
            className="p-1.5 rounded-full hover:bg-white/10 text-purple-300 hover:text-white disabled:opacity-45 cursor-pointer transition-all"
            title="Implicit Downvote + Skip Track"
          >
            <SkipForward className="w-5 h-5" />
          </button>

          {/* Implicit Like Affix */}
          <button
            onClick={handleLikeToggle}
            disabled={!currentTrack || syncing}
            className={`p-1.5 rounded-full hover:bg-white/10 cursor-pointer transition-all ${
              currentTrack && likedSongIds.includes(currentTrack.id)
                ? "text-rose-500 fill-rose-500 scale-110"
                : "text-purple-300 hover:text-rose-450"
            }`}
            title="Sync Like (Boost Affinity Weights)"
          >
            <Heart className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* TIME SLIDER SCRUBBER */}
        <div className="flex items-center gap-3 w-full" id="timeline-scrubber-unit">
          <span className="text-[10px] text-purple-300 font-bold font-mono w-8 text-right">{formatTime(currentTime)}</span>
          <input
            type="range"
            min={0}
            max={duration || 1}
            value={currentTime}
            onChange={handleAudioSeek}
            disabled={!currentTrack}
            className="flex-1 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-purple-500 hover:accent-purple-400 transition-colors"
          />
          <span className="text-[10px] text-purple-300 font-bold font-mono w-8">{formatTime(duration)}</span>
        </div>
      </div>

      {/* VOLUME PANEL AND SOUND PROPERTIES */}
      <div className="flex items-center justify-end gap-3 w-1/4" id="volume-dock-section">
        <Volume2 className="w-4 h-4 text-purple-300" />
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={volume}
          onChange={(e) => setVolume(parseFloat(e.target.value))}
          className="w-20 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-purple-500 transition-colors"
        />

        {currentTrack && (
          <div className="text-[10px] font-bold font-mono text-purple-300 flex items-center gap-1 border-l border-white/10 pl-3 select-none">
            <Layers className="w-3 h-3 text-purple-400" />
            <span>Val {(currentTrack.features.valence * 100).toFixed(0)}%</span>
          </div>
        )}
      </div>
    </div>
  );
}
