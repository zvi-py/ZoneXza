import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, Bot, User, Send, Music, HelpCircle, CornerDownLeft, Play, Pause } from "lucide-react";
import { Track, ChatMessage } from "../types";

interface AiAssistantProps {
  tracks: Track[];
  onTrackSelect: (track: Track, andPlay: boolean) => void;
  currentTrack: Track | null;
  isPlaying: boolean;
  username: string;
}

export default function AiAssistant({
  tracks,
  onTrackSelect,
  currentTrack,
  isPlaying,
  username
}: AiAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome_01",
      sender: "bot",
      text: "Greetings, listener. I am AuraDJ, your personal AI musicologist. Describe the emotional texture of your day, your physical workload, or your cognitive focus, and I'll queue the ideal harmonic wavelengths from our library database. Ask me to play retro synth, rainy lounge jams, or progressive metal!",
      timestamp: new Date()
    }
  ]);
  const [userInput, setUserInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Quick helper chips
  const helperChips = [
    "Suggest dark moody metal songs.",
    "Draft a lofi reading playlist.",
    "Recommend classic neon outrun drive music.",
    "Give me something majestic and cinematic."
  ];

  // Auto-scroll chat board
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || userInput;
    if (!textToSend.trim() || loading) return;

    if (!customText) setUserInput("");

    // 1. Post User Message immediately
    const userMessage: ChatMessage = {
      id: `user_${Date.now()}`,
      sender: "user",
      text: textToSend.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setLoading(true);

    try {
      // 2. Transmit session contexts to Gemini endpoint
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMessage].map(m => ({
            sender: m.sender,
            text: m.text
          })),
          currentTrack,
          username
        })
      });

      if (response.ok) {
        const data = await response.json();
        
        const botMessage: ChatMessage = {
          id: `bot_${Date.now()}`,
          sender: "bot",
          text: data.text,
          timestamp: new Date()
        };

        setMessages(prev => [...prev, botMessage]);
      } else {
        throw new Error("Chat api failed");
      }
    } catch (err) {
      console.warn("Gemini conversation failed:", err);
      // Safe offline fallback reply
      const botMessageFall: ChatMessage = {
        id: `bot_err_${Date.now()}`,
        sender: "bot",
        text: "I met some latency issues contacting my neural headquarters. But locally, I highly suggest loading [PLAY_SNG:lofi_01] or [PLAY_SNG:synth_02] to align your energy coordinates! Click them inside the buttons.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMessageFall]);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Complex regex parser that identifies [PLAY_SNG:track_id] inside bot responses,
   * split text segments and renders custom clickable inline song player cards!
   */
  const parseMessageText = (text: string) => {
    const tokenRegex = /\[PLAY_SNG:([a-zA-Z0-9_\-]+)\]/g;
    
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    let match;

    while ((match = tokenRegex.exec(text)) !== null) {
      const matchIndex = match.index;
      const trackId = match[1];

      // Grab proceeding clean text block
      if (matchIndex > lastIndex) {
        parts.push(<span key={`txt_${lastIndex}`} className="font-sans leading-relaxed text-base text-[#5c4a58]">{text.substring(lastIndex, matchIndex)}</span>);
      }

      // Find track in existing catalog database
      const foundTrack = tracks.find(t => t.id === trackId);

      if (foundTrack) {
        const isSngPlaying = currentTrack?.id === foundTrack.id && isPlaying;
        parts.push(
          <div
            key={`sng_chip_${trackId}_${matchIndex}`}
            className="my-3 p-3 bg-white hover:bg-[#9b7eb8]/5 border border-[#c8aac3]/30 hover:border-[#9b7eb8]/40 rounded-xl flex items-center justify-between gap-4 transition-all max-w-sm shadow-xl"
          >
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="relative w-11 h-11 rounded-lg border border-[#c8aac3]/25 overflow-hidden flex-shrink-0 group">
                <img src={foundTrack.imageUrl} alt={foundTrack.title} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                <button
                  onClick={() => onTrackSelect(foundTrack, true)}
                  className="absolute inset-0 bg-black/40 flex items-center justify-center cursor-pointer"
                >
                  {isSngPlaying ? <Pause className="w-4 h-4 text-white" /> : <Play className="w-4 h-4 text-white ml-0.5" />}
                </button>
              </div>
              <div className="overflow-hidden">
                <h5 className="text-xs font-bold text-[#1a1218] truncate cursor-pointer" onClick={() => onTrackSelect(foundTrack, false)}>
                  {foundTrack.title}
                </h5>
                <p className="text-[10px] text-[#5c4a58] font-semibold truncate mt-0.5">{foundTrack.artist}</p>
              </div>
            </div>

            <button
              onClick={() => onTrackSelect(foundTrack, true)}
              className={`p-1.5 px-3 rounded-lg text-[10px] font-bold font-mono border cursor-pointer select-none ${
                isSngPlaying
                  ? "bg-[#9b7eb8]/20 text-[#9b7eb8] border-[#9b7eb8]/30 animate-pulse"
                  : "bg-white hover:bg-[#9b7eb8]/10 border-[#c8aac3]/30 text-[#9b7eb8]"
              }`}
            >
              {isSngPlaying ? "PLAYING" : "CUE TRACK"}
            </button>
          </div>
        );
      } else {
        // Fallback display code handle name
        parts.push(
          <span key={`invalid_${matchIndex}`} className="text-[#9b7eb8] font-mono text-xs font-bold">
            [Song Reference: {trackId}]
          </span>
        );
      }

      lastIndex = tokenRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push(<span key={`txt_${lastIndex}`} className="font-sans leading-relaxed text-base text-[#5c4a58]">{text.substring(lastIndex)}</span>);
    }

    return parts;
  };

  return (
    <div id="ai-chat-console" className="pb-32 font-sans text-[#1a1218] flex flex-col gap-6 w-full max-w-4xl mx-auto h-[calc(100vh-13rem)]">
      
      {/* HEADER SECTION */}
      <div className="flex items-center justify-between border-b border-[#c8aac3]/25 pb-3" id="chatbot-header">
        <div className="space-y-1">
          <h2 className="text-4xl md:text-5xl font-black text-[#1a1218] tracking-tight flex items-center gap-2">
            <Bot className="text-[#d98a8a] w-8 h-8 animate-pulse" /> AuraDJ <span className="editorial-serif text-[#d98a8a] font-black text-coral-glow ml-0.5">Conversational Assistant</span>
          </h2>
          <p className="text-base md:text-lg text-[#5c4a58]/95 font-sans font-medium leading-relaxed">
            AI-powered sound therapist running full semantic inference across track lyrics & themes
          </p>
        </div>
        <span className="text-xs font-mono text-[#9b7eb8] bg-[#9b7eb8]/10 border border-[#9b7eb8]/20 px-3 py-1 rounded-full tracking-widest uppercase font-extrabold">
          ACTIVE CONTEXT
        </span>
      </div>

      {/* CHAT BOARD STREAM */}
      <div className="flex-1 bg-white/70 border border-[#c8aac3]/35 rounded-[32px] p-4 md:p-6 overflow-y-auto space-y-6 flex flex-col shadow-2xl" id="chatbot-messages-wrap">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex gap-3.5 max-w-[85%] ${m.sender === "user" ? "self-end flex-row-reverse" : "self-start"}`}
            id={`chat-bubble-${m.id}`}
          >
            {/* Avatar block */}
            <div className={`w-9 h-9 rounded-xl border flex items-center justify-center flex-shrink-0 shadow-sm ${
              m.sender === "user"
                ? "bg-[#9b7eb8]/25 border-[#9b7eb8]/30 text-[#9b7eb8]"
                : "bg-[#d98a8a]/20 border-[#d98a8a]/30 text-[#d98a8a]"
            }`}>
              {m.sender === "user" ? <User className="w-4.5 h-4.5" /> : <Bot className="w-4.5 h-4.5" />}
            </div>

            <div className="space-y-1">
              {/* Message box */}
              <div className={`p-4 rounded-2xl relative overflow-hidden flex flex-col gap-1.5 ${
                m.sender === "user"
                  ? "bg-[#9b7eb8] text-white rounded-tr-none border border-[#9b7eb8] shadow-lg"
                  : "bg-[#fdfbfa]/90 border border-[#c8aac3]/30 rounded-tl-none font-semibold text-[#1a1218] shadow-lg"
              }`}>
                {/* Visual parse output */}
                {m.sender === "user" ? (
                  <span className="font-sans leading-relaxed text-base">{m.text}</span>
                ) : (
                  parseMessageText(m.text)
                )}
              </div>
              <span className={`text-[9px] font-mono text-[#9b7eb8]/60 font-bold block px-1 ${m.sender === "user" ? "text-right" : "text-left"}`}>
                {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-3 text-[#9b7eb8] max-w-[80%] self-start" id="chatbot-spinner">
            <div className="w-9 h-9 rounded-xl border bg-[#d98a8a]/10 border-[#d98a8a]/25 flex items-center justify-center">
              <Bot className="w-4.5 h-4.5 text-[#d98a8a] animate-pulse" />
            </div>
            <div className="bg-white/95 border border-[#c8aac3]/30 p-4 rounded-2xl rounded-tl-none flex items-center gap-2 shadow-lg font-semibold text-[#1a1218]">
              <span className="w-2 h-2 bg-[#d98a8a] rounded-full animate-bounce [animation-delay:-0.3s]"></span>
              <span className="w-2 h-2 bg-[#d98a8a] rounded-full animate-bounce [animation-delay:-0.15s]"></span>
              <span className="w-2 h-2 bg-[#d98a8a] rounded-full animate-bounce"></span>
              <span className="text-xs font-mono text-[#d98a8a] ml-1 uppercase font-extrabold">AURADJ COMPOSING HARMONIC MAPS...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* QUICK SUGGESTION BULLETS CONTAINER */}
      <div className="space-y-1.5" id="suggested-bul-chips">
        <p className="text-[10px] font-mono text-[#9b7eb8] uppercase tracking-widest font-extrabold flex items-center gap-1">
          <HelpCircle className="w-3.5 h-3.5 text-[#9b7eb8]" /> Ask me anything about music:
        </p>
        <div className="flex flex-wrap gap-2">
          {helperChips.map((chip, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(chip)}
              className="px-2.5 py-1.5 bg-white hover:bg-[#9b7eb8]/5 border border-[#c8aac3]/30 text-[#5c4a58] hover:text-[#1a1218] font-bold rounded-xl transition-colors font-sans cursor-pointer text-[11px] shadow-sm"
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      {/* INPUT MASTER PANEL */}
      <form
        onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
        className="flex gap-2.5 items-center p-2 bg-white border border-[#c8aac3]/35 rounded-2xl shadow-2xl focus-within:border-[#9b7eb8] focus-within:ring-1 focus-within:ring-purple-500/20 transition-all"
        id="chatbot-form"
      >
        <input
          type="text"
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          placeholder="Talk to AuraDJ about song meanings, themes or lyrics..."
          className="flex-1 px-5 py-4 bg-transparent text-base text-[#1a1218] focus:outline-none placeholder:text-[#5c4a58]/40 font-sans font-semibold"
        />
        <button
          type="submit"
          disabled={loading || !userInput.trim()}
          className="p-3 bg-gradient-to-r from-[#9b7eb8] to-[#d98a8a] hover:brightness-110 active:scale-95 text-white rounded-xl flex items-center justify-center transition-all cursor-pointer disabled:opacity-30 disabled:hover:scale-100"
          id="chatbot-send-btn"
        >
          <Send className="w-4 h-4 text-white" />
        </button>
      </form>
    </div>
  );
}
