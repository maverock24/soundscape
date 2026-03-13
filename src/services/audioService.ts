/**
 * Audio Service - expo-av wrapper
 * Handles audio playback for music and podcast domains
 */

import { Audio, AVPlaybackStatus } from 'expo-av';
import type { AudioStatus } from '@/types';

let soundInstance: Audio.Sound | null = null;

/**
 * Configure audio mode for background playback
 */
export async function configureAudioMode(): Promise<void> {
  await Audio.setAudioModeAsync({
    playsInSilentModeIOS: true,
    staysActiveInBackground: true,
    shouldDuckAndroid: true,
  });
}

/**
 * Load and prepare audio from URI
 */
export async function loadAudio(
  uri: string,
  onStatusUpdate?: (status: AudioStatus) => void
): Promise<Audio.Sound> {
  // Unload existing sound first
  if (soundInstance) {
    await unloadAudio();
  }

  const { sound } = await Audio.Sound.createAsync(
    { uri },
    { shouldPlay: false },
    (status: AVPlaybackStatus) => {
      if (status.isLoaded && onStatusUpdate) {
        onStatusUpdate({
          isLoaded: true,
          isPlaying: status.isPlaying,
          isBuffering: status.isBuffering,
          position: status.positionMillis,
          duration: status.durationMillis ?? 0,
          didJustFinish: status.didJustFinish,
        });
      }
    }
  );

  soundInstance = sound;
  return sound;
}

/**
 * Play loaded audio
 */
export async function playAudio(): Promise<void> {
  if (soundInstance) {
    await soundInstance.playAsync();
  }
}

/**
 * Pause loaded audio
 */
export async function pauseAudio(): Promise<void> {
  if (soundInstance) {
    await soundInstance.pauseAsync();
  }
}

/**
 * Stop and reset audio position
 */
export async function stopAudio(): Promise<void> {
  if (soundInstance) {
    await soundInstance.stopAsync();
  }
}

/**
 * Seek to position (milliseconds)
 */
export async function seekTo(positionMillis: number): Promise<void> {
  if (soundInstance) {
    await soundInstance.setPositionAsync(positionMillis);
  }
}

/**
 * Set playback rate (0.5 - 2.0)
 */
export async function setPlaybackRate(rate: number): Promise<void> {
  if (soundInstance) {
    await soundInstance.setRateAsync(rate, true);
  }
}

/**
 * Set volume (0.0 - 1.0)
 */
export async function setVolume(volume: number): Promise<void> {
  if (soundInstance) {
    await soundInstance.setVolumeAsync(Math.max(0, Math.min(1, volume)));
  }
}

/**
 * Get current playback status
 */
export async function getStatus(): Promise<AudioStatus | null> {
  if (!soundInstance) return null;

  const status = await soundInstance.getStatusAsync();
  if (!status.isLoaded) return null;

  return {
    isLoaded: true,
    isPlaying: status.isPlaying,
    isBuffering: status.isBuffering,
    position: status.positionMillis,
    duration: status.durationMillis ?? 0,
    didJustFinish: status.didJustFinish,
  };
}

/**
 * Unload current audio and release resources
 */
export async function unloadAudio(): Promise<void> {
  if (soundInstance) {
    await soundInstance.unloadAsync();
    soundInstance = null;
  }
}
