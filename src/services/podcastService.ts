/**
 * Podcast Service - RSS feed parsing and podcast discovery
 */

import Parser from 'rss-parser';
import type { Podcast, Episode, PodcastFeed } from '@/types';

const parser = new Parser<PodcastFeed, Episode>({
  customFields: {
    feed: ['image'],
    item: [
      ['itunes:duration', 'duration'],
      ['itunes:image', 'image'],
      ['itunes:episode', 'episodeNumber'],
      ['itunes:season', 'seasonNumber'],
      ['enclosure', 'enclosure'],
    ],
  },
});

/**
 * Generate unique ID from string
 */
function generateId(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(36);
}

/**
 * Parse duration string to seconds
 */
function parseDuration(duration: string | number | undefined): number {
  if (!duration) return 0;
  if (typeof duration === 'number') return duration;
  
  const parts = duration.split(':').map(Number);
  if (parts.length === 3) {
    return (parts[0] ?? 0) * 3600 + (parts[1] ?? 0) * 60 + (parts[2] ?? 0);
  }
  if (parts.length === 2) {
    return (parts[0] ?? 0) * 60 + (parts[1] ?? 0);
  }
  return parseInt(duration, 10) || 0;
}

/**
 * Fetch and parse podcast feed from URL
 */
export async function fetchPodcastFeed(feedUrl: string): Promise<{
  podcast: Podcast;
  episodes: Episode[];
}> {
  const feed = await parser.parseURL(feedUrl);

  const podcast: Podcast = {
    id: generateId(feedUrl),
    title: feed.title ?? 'Unknown Podcast',
    author: feed.creator ?? feed.author ?? 'Unknown',
    description: feed.description ?? '',
    feedUrl,
    artworkUrl: feed.image?.url ?? feed.itunes?.image ?? '',
    websiteUrl: feed.link ?? '',
    categories: feed.itunes?.categories ?? [],
    lastUpdated: feed.lastBuildDate ? new Date(feed.lastBuildDate).getTime() : Date.now(),
  };

  const episodes: Episode[] = (feed.items ?? []).map((item, index) => ({
    id: generateId(item.guid ?? item.link ?? `${feedUrl}-${index}`),
    podcastId: podcast.id,
    title: item.title ?? `Episode ${index + 1}`,
    description: item.contentSnippet ?? item.content ?? '',
    audioUrl: item.enclosure?.url ?? '',
    duration: parseDuration(item.duration as string | number | undefined),
    publishDate: item.pubDate ? new Date(item.pubDate).getTime() : Date.now(),
    artworkUrl: (item.itunes as { image?: string })?.image ?? podcast.artworkUrl,
    episodeNumber: item.episodeNumber ? parseInt(String(item.episodeNumber), 10) : undefined,
    seasonNumber: item.seasonNumber ? parseInt(String(item.seasonNumber), 10) : undefined,
    isDownloaded: false,
    isCompleted: false,
    playbackPosition: 0,
  }));

  return { podcast, episodes };
}

/**
 * Search for podcasts using iTunes Search API
 */
export async function searchPodcasts(query: string): Promise<Podcast[]> {
  const encoded = encodeURIComponent(query);
  const response = await fetch(
    `https://itunes.apple.com/search?term=${encoded}&media=podcast&entity=podcast&limit=20`
  );
  
  if (!response.ok) {
    throw new Error(`Search failed: ${response.status}`);
  }

  interface iTunesResult {
    feedUrl?: string;
    collectionName?: string;
    artistName?: string;
    artworkUrl600?: string;
    collectionViewUrl?: string;
    primaryGenreName?: string;
  }

  const data: { results: iTunesResult[] } = await response.json();

  return data.results
    .filter((item) => item.feedUrl)
    .map((item) => ({
      id: generateId(item.feedUrl ?? ''),
      title: item.collectionName ?? 'Unknown',
      author: item.artistName ?? 'Unknown',
      description: '',
      feedUrl: item.feedUrl ?? '',
      artworkUrl: item.artworkUrl600 ?? '',
      websiteUrl: item.collectionViewUrl ?? '',
      categories: item.primaryGenreName ? [item.primaryGenreName] : [],
      lastUpdated: Date.now(),
    }));
}

/**
 * Get top podcasts from iTunes
 */
export async function getTopPodcasts(limit: number = 20): Promise<Podcast[]> {
  const response = await fetch(
    `https://itunes.apple.com/us/rss/toppodcasts/limit=${limit}/json`
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch top podcasts: ${response.status}`);
  }

  interface TopPodcastEntry {
    id?: { attributes?: { 'im:id'?: string } };
    'im:name'?: { label?: string };
    'im:artist'?: { label?: string };
    'im:image'?: Array<{ label?: string }>;
    link?: Array<{ attributes?: { href?: string } }>;
    category?: { attributes?: { label?: string } };
  }

  const data: { feed?: { entry?: TopPodcastEntry[] } } = await response.json();

  return (data.feed?.entry ?? []).map((entry) => ({
    id: entry.id?.attributes?.['im:id'] ?? generateId(entry['im:name']?.label ?? ''),
    title: entry['im:name']?.label ?? 'Unknown',
    author: entry['im:artist']?.label ?? 'Unknown',
    description: '',
    feedUrl: '', // Needs separate lookup
    artworkUrl: entry['im:image']?.[2]?.label ?? '',
    websiteUrl: entry.link?.[0]?.attributes?.href ?? '',
    categories: entry.category?.attributes?.label ? [entry.category.attributes.label] : [],
    lastUpdated: Date.now(),
  }));
}
