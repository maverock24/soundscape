import { create } from 'zustand';
import type { Track, PlayerState } from '@/types';

interface PlayerStore extends PlayerState {
  // Actions
  setTrack: (track: Track) => void;
  setQueue: (tracks: Track[], startIndex?: number) => void;
  play: () => void;
  pause: () => void;
  togglePlayPause: () => void;
  skipNext: () => void;
  skipPrevious: () => void;
  seekTo: (position: number) => void;
  setVolume: (volume: number) => void;
  toggleRepeat: () => void;
  toggleShuffle: () => void;
  updatePosition: (position: number) => void;
  setLoading: (loading: boolean) => void;
  reset: () => void;
}

const initialState: PlayerState = {
  currentTrack: null,
  queue: [],
  queueIndex: 0,
  isPlaying: false,
  isLoading: false,
  position: 0,
  duration: 0,
  volume: 1,
  repeatMode: 'off',
  shuffleEnabled: false,
};

export const usePlayerStore = create<PlayerStore>((set, get) => ({
  ...initialState,

  setTrack: (track) =>
    set({
      currentTrack: track,
      duration: track.duration * 1000,
      position: 0,
      isLoading: true,
    }),

  setQueue: (tracks, startIndex = 0) =>
    set({
      queue: tracks,
      queueIndex: startIndex,
      currentTrack: tracks[startIndex] ?? null,
      duration: tracks[startIndex]?.duration ? tracks[startIndex].duration * 1000 : 0,
      position: 0,
    }),

  play: () => set({ isPlaying: true }),
  pause: () => set({ isPlaying: false }),
  togglePlayPause: () => set((state) => ({ isPlaying: !state.isPlaying })),

  skipNext: () => {
    const { queue, queueIndex, repeatMode, shuffleEnabled } = get();
    if (queue.length === 0) return;

    let nextIndex: number;
    if (shuffleEnabled) {
      nextIndex = Math.floor(Math.random() * queue.length);
    } else if (queueIndex < queue.length - 1) {
      nextIndex = queueIndex + 1;
    } else if (repeatMode === 'all') {
      nextIndex = 0;
    } else {
      return; // End of queue, no repeat
    }

    const nextTrack = queue[nextIndex];
    if (nextTrack) {
      set({
        queueIndex: nextIndex,
        currentTrack: nextTrack,
        duration: nextTrack.duration * 1000,
        position: 0,
        isLoading: true,
      });
    }
  },

  skipPrevious: () => {
    const { queue, queueIndex, position } = get();
    if (queue.length === 0) return;

    // If more than 3 seconds in, restart current track
    if (position > 3000) {
      set({ position: 0 });
      return;
    }

    const prevIndex = queueIndex > 0 ? queueIndex - 1 : queue.length - 1;
    const prevTrack = queue[prevIndex];
    if (prevTrack) {
      set({
        queueIndex: prevIndex,
        currentTrack: prevTrack,
        duration: prevTrack.duration * 1000,
        position: 0,
        isLoading: true,
      });
    }
  },

  seekTo: (position) => set({ position }),
  setVolume: (volume) => set({ volume: Math.max(0, Math.min(1, volume)) }),
  
  toggleRepeat: () =>
    set((state) => ({
      repeatMode:
        state.repeatMode === 'off'
          ? 'all'
          : state.repeatMode === 'all'
          ? 'one'
          : 'off',
    })),

  toggleShuffle: () => set((state) => ({ shuffleEnabled: !state.shuffleEnabled })),
  updatePosition: (position) => set({ position }),
  setLoading: (isLoading) => set({ isLoading }),
  reset: () => set(initialState),
}));
