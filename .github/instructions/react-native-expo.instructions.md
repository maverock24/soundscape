---
description: 'React Native + Expo SDK 53 conventions — components, navigation, styling, and native modules'
applyTo: '**/*.{ts,tsx}'
---

# React Native + Expo Standards

## Core Conventions

### Expo SDK 53 + Expo Router

- Use **file-based routing** in `app/` directory (Expo Router v4).
- Route files are `index.tsx` (default) or `[param].tsx` (dynamic).
- Layouts are `_layout.tsx` — define navigation structure there.
- Use `expo-router` hooks: `useRouter()`, `useLocalSearchParams()`, `useSegments()`.

### TypeScript

- **Strict mode** enabled — no `any`, no implicit returns, no unused variables.
- All components must have typed props interfaces.
- Use `as const` for static arrays/objects to preserve literal types.

### Components

- **Functional components only** — no class components.
- **Named exports only** — no default exports for components.
- One component per file (except small internal helpers).
- Component file names: `PascalCase.tsx` matching the component name.

```tsx
// ✓ Named export, typed props
interface PlayerControlsProps {
  isPlaying: boolean;
  onPlayPause: () => void;
  onSkipForward: () => void;
  onSkipBack: () => void;
}

export function PlayerControls({ 
  isPlaying, 
  onPlayPause, 
  onSkipForward, 
  onSkipBack 
}: PlayerControlsProps) {
  return (
    <View className="flex-row items-center gap-4">
      {/* ... */}
    </View>
  );
}
```

```tsx
// ✗ Default export, untyped
export default function PlayerControls(props) { ... }
```

### Styling (NativeWind / Tailwind CSS)

- Use `className` prop with Tailwind classes (NativeWind).
- No inline `style` objects unless dynamic values are required.
- Theme tokens in `src/constants/theme.ts` — reference via Tailwind config.
- Use `twMerge` or `clsx` for conditional classes.

```tsx
// ✓ NativeWind className
<View className="flex-1 bg-slate-900 p-4">
  <Text className="text-xl font-bold text-white">Now Playing</Text>
</View>

// ✗ Inline styles
<View style={{ flex: 1, backgroundColor: '#0f172a', padding: 16 }}>
```

### State Management

| Type | Tool | Location |
|------|------|----------|
| Client state (UI, preferences) | Zustand | `src/stores/` |
| Server/async state (API data) | TanStack Query | via hooks in `src/hooks/` |
| Form state | React Hook Form | component-local |
| URL state | Expo Router params | `useLocalSearchParams()` |

```tsx
// ✓ Zustand store
import { create } from 'zustand';

interface PlayerState {
  isPlaying: boolean;
  currentTrackId: string | null;
  play: () => void;
  pause: () => void;
  setTrack: (id: string) => void;
}

export const usePlayerStore = create<PlayerState>((set) => ({
  isPlaying: false,
  currentTrackId: null,
  play: () => set({ isPlaying: true }),
  pause: () => set({ isPlaying: false }),
  setTrack: (id) => set({ currentTrackId: id, isPlaying: true }),
}));
```

### Audio (expo-av)

- Wrap `expo-av` in `src/services/audioService.ts` — never call Audio API directly from components.
- Enable background audio in `app.json` (`ios.infoPlist.UIBackgroundModes`).
- Handle audio focus and interruptions (phone calls, other apps).
- Clean up audio objects in `useEffect` cleanup or service destructors.

```tsx
// ✓ Via service hook
const { play, pause, seek, status } = useAudioPlayer(trackUri);

// ✗ Direct expo-av in component
const sound = new Audio.Sound();
await sound.loadAsync({ uri });
```

### Navigation

- Tab navigator in `app/(tabs)/_layout.tsx`.
- Stack screens within each tab as needed.
- Use `Link` component for declarative navigation, `router.push()` for imperative.
- Type route params with `useLocalSearchParams<{ id: string }>()`.

### Images & Assets

- Static assets in `assets/` directory.
- Use `expo-image` for network images (better caching than RN Image).
- Provide multiple resolutions: `icon.png`, `icon@2x.png`, `icon@3x.png`.

### Error Handling

- Wrap screens in error boundaries (`react-error-boundary`).
- Show user-friendly error states, not raw error messages.
- Log errors to a service (Sentry) in production.

### Accessibility

- All touchable elements need `accessibilityLabel`.
- Use `accessibilityRole` for semantic meaning.
- Support dynamic font scaling (`allowFontScaling`).
- Test with VoiceOver (iOS) and TalkBack (Android).

```tsx
<Pressable
  onPress={onPlayPause}
  accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
  accessibilityRole="button"
>
  <Ionicons name={isPlaying ? 'pause' : 'play'} size={32} />
</Pressable>
```

## Preferred / Avoid

### Preferred

- `expo-image` over `Image` for network images.
- `expo-secure-store` for sensitive data (tokens, keys).
- `expo-file-system` for downloaded files (podcasts, music cache).
- `expo-sqlite` for structured local data (playlists, metadata).
- `react-native-reanimated` for animations.
- `expo-haptics` for tactile feedback on controls.

### Avoid

- `AsyncStorage` for large data — use SQLite.
- Inline styles — use NativeWind classes.
- Default exports — use named exports.
- Class components — use functional components.
- Direct `fetch()` for API calls — use TanStack Query.
- Hardcoded colors — use theme tokens.

## Review Checklist

- [ ] Components use named exports with typed props.
- [ ] Styling uses NativeWind `className`, not inline styles.
- [ ] Audio playback goes through the audio service, not direct expo-av.
- [ ] All touchables have accessibility labels and roles.
- [ ] State is in the correct layer (Zustand vs Query vs local).
- [ ] No `any` types or type assertions without justification.
- [ ] useEffect cleanup handles audio/subscription teardown.
- [ ] Error boundaries wrap route screens.
