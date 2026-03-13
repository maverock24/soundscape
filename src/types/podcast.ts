// Podcast type definitions for Soundscape

export interface Podcast {
  id: string;
  title: string;
  author: string;
  description: string;
  feedUrl: string;
  artworkUrl: string;
  websiteUrl?: string;
  categories: string[];
  subscribedAt?: number;
  lastUpdated?: number;
}

export interface Episode {
  id: string;
  podcastId: string;
  title: string;
  description: string;
  audioUrl: string;
  duration: number; // seconds
  publishedAt: number;
  artworkUrl?: string;
  isDownloaded: boolean;
  localUri?: string;
  playbackPosition: number; // seconds, for resume
  isCompleted: boolean;
}

export interface PodcastFeed {
  title: string;
  description: string;
  author: string;
  artworkUrl: string;
  websiteUrl?: string;
  episodes: Omit<Episode, 'podcastId' | 'isDownloaded' | 'localUri' | 'playbackPosition' | 'isCompleted'>[];
}

export interface PodcastState {
  subscriptions: Podcast[];
  episodes: Record<string, Episode[]>; // keyed by podcastId
  currentEpisode: Episode | null;
  playbackSpeed: number; // 0.5 - 3.0
  autoDownload: boolean;
}
