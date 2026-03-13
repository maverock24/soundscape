/**
 * Storage Service - AsyncStorage wrapper for persistent data
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  PLAYER_STATE: '@soundscape/player_state',
  PODCAST_SUBSCRIPTIONS: '@soundscape/podcast_subscriptions',
  PODCAST_EPISODES: '@soundscape/podcast_episodes',
  WEATHER_LOCATION: '@soundscape/weather_location',
  PLAYLISTS: '@soundscape/playlists',
  SETTINGS: '@soundscape/settings',
} as const;

/**
 * Save data to storage
 */
export async function save<T>(key: keyof typeof KEYS, data: T): Promise<void> {
  try {
    const jsonValue = JSON.stringify(data);
    await AsyncStorage.setItem(KEYS[key], jsonValue);
  } catch (error) {
    console.error(`Storage save error for ${key}:`, error);
    throw error;
  }
}

/**
 * Load data from storage
 */
export async function load<T>(key: keyof typeof KEYS): Promise<T | null> {
  try {
    const jsonValue = await AsyncStorage.getItem(KEYS[key]);
    return jsonValue ? (JSON.parse(jsonValue) as T) : null;
  } catch (error) {
    console.error(`Storage load error for ${key}:`, error);
    return null;
  }
}

/**
 * Remove data from storage
 */
export async function remove(key: keyof typeof KEYS): Promise<void> {
  try {
    await AsyncStorage.removeItem(KEYS[key]);
  } catch (error) {
    console.error(`Storage remove error for ${key}:`, error);
    throw error;
  }
}

/**
 * Clear all app storage
 */
export async function clearAll(): Promise<void> {
  try {
    const keys = Object.values(KEYS);
    await AsyncStorage.multiRemove(keys);
  } catch (error) {
    console.error('Storage clear error:', error);
    throw error;
  }
}

/**
 * Get storage usage info
 */
export async function getStorageInfo(): Promise<{ keys: string[]; totalSize: number }> {
  const keys = await AsyncStorage.getAllKeys();
  const appKeys = keys.filter((k) => k.startsWith('@soundscape/'));
  
  let totalSize = 0;
  for (const key of appKeys) {
    const value = await AsyncStorage.getItem(key);
    if (value) {
      totalSize += value.length * 2; // UTF-16 characters
    }
  }

  return { keys: appKeys, totalSize };
}
