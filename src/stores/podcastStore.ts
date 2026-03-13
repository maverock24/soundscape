import { create } from 'zustand';
import type { Podcast, Episode, PodcastState } from '@/types';

interface PodcastStore extends PodcastState {
  // Subscription actions
  subscribe: (podcast: Podcast) => void;
  unsubscribe: (podcastId: string) => void;
  
  // Episode actions
  setEpisodes: (podcastId: string, episodes: Episode[]) => void;
  updateEpisode: (podcastId: string, episodeId: string, updates: Partial<Episode>) => void;
  markAsPlayed: (podcastId: string, episodeId: string) => void;
  updatePlaybackPosition: (podcastId: string, episodeId: string, position: number) => void;
  
  // Playback actions
  setCurrentEpisode: (episode: Episode | null) => void;
  setPlaybackSpeed: (speed: number) => void;
  toggleAutoDownload: () => void;
  
  // Helpers
  getEpisode: (podcastId: string, episodeId: string) => Episode | undefined;
}

const initialState: PodcastState = {
  subscriptions: [],
  episodes: {},
  currentEpisode: null,
  playbackSpeed: 1.0,
  autoDownload: false,
};

export const usePodcastStore = create<PodcastStore>((set, get) => ({
  ...initialState,

  subscribe: (podcast) =>
    set((state) => ({
      subscriptions: [...state.subscriptions, podcast],
      episodes: { ...state.episodes, [podcast.id]: [] },
    })),

  unsubscribe: (podcastId) =>
    set((state) => {
      const { [podcastId]: removed, ...remainingEpisodes } = state.episodes;
      return {
        subscriptions: state.subscriptions.filter((p) => p.id !== podcastId),
        episodes: remainingEpisodes,
      };
    }),

  setEpisodes: (podcastId, episodes) =>
    set((state) => ({
      episodes: { ...state.episodes, [podcastId]: episodes },
    })),

  updateEpisode: (podcastId, episodeId, updates) =>
    set((state) => ({
      episodes: {
        ...state.episodes,
        [podcastId]: state.episodes[podcastId]?.map((ep) =>
          ep.id === episodeId ? { ...ep, ...updates } : ep
        ) ?? [],
      },
    })),

  markAsPlayed: (podcastId, episodeId) =>
    get().updateEpisode(podcastId, episodeId, { isCompleted: true }),

  updatePlaybackPosition: (podcastId, episodeId, position) =>
    get().updateEpisode(podcastId, episodeId, { playbackPosition: position }),

  setCurrentEpisode: (episode) => set({ currentEpisode: episode }),

  setPlaybackSpeed: (speed) =>
    set({ playbackSpeed: Math.max(0.5, Math.min(3.0, speed)) }),

  toggleAutoDownload: () =>
    set((state) => ({ autoDownload: !state.autoDownload })),

  getEpisode: (podcastId, episodeId) =>
    get().episodes[podcastId]?.find((ep) => ep.id === episodeId),
}));
