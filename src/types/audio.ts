// Audio type definitions for Soundscape

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number; // seconds
  uri: string;
  artworkUri?: string;
  addedAt: number; // timestamp
}

export interface Playlist {
  id: string;
  name: string;
  trackIds: string[];
  createdAt: number;
  updatedAt: number;
}

export interface PlayerState {
  currentTrack: Track | null;
  queue: Track[];
  queueIndex: number;
  isPlaying: boolean;
  isLoading: boolean;
  position: number; // milliseconds
  duration: number; // milliseconds
  volume: number; // 0-1
  repeatMode: 'off' | 'all' | 'one';
  shuffleEnabled: boolean;
}

export interface AudioStatus {
  isLoaded: boolean;
  isPlaying: boolean;
  isBuffering: boolean;
  position: number;
  duration: number;
  didJustFinish: boolean;
}
