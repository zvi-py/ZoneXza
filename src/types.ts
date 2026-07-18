export interface AudioFeatures {
  danceability: number;
  energy: number;
  valence: number;
  acousticness: number;
  tempo: number;
  popularity: number;
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  genre: string;
  durationMs: number;
  imageUrl: string;
  audioUrl: string;
  features: AudioFeatures;
  lyrics: string;
  releaseYear: number;
  lyricsKeywords: string[];
}

export interface RecommendationOutput {
  track: Track;
  overallScore: number;
  reasons: string[];
  similarToTrackId?: string;
  algorithmParts: {
    contentScore: number;
    userAffinityScore: number;
    collaborativeScore: number;
    keywordScore: number;
  };
}

export interface VibePersona {
  name: string;
  avatar: string;
  preferences: AudioFeatures;
  playlistIds: string[];
}

export interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: Date;
}

export interface UserSession {
  username: string;
  token: string;
  likedSongIds: string[];
  skippedSongIds: string[];
  playCounts: Record<string, number>;
}
