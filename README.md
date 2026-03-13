# Soundscape

A React Native Expo app combining an MP3 music player, podcast manager/player,
and weather dashboard in a single mobile experience.

## Features

### 🎵 MP3 Player
- Local music library with file-system scanning
- Background audio playback with lock-screen controls
- Playlists, queue management, shuffle, repeat
- Album art extraction and display
- Equalizer / audio effects

### 🎙️ Podcast Manager
- RSS feed subscription and discovery
- Episode download for offline listening
- Playback speed control (0.5x–3x)
- Auto-download new episodes
- Listen history and progress tracking
- OPML import/export

### 🌤️ Weather
- Current conditions and multi-day forecast
- Location-based (GPS) or manual city search
- Weather-aware music suggestions
- Ambient sound mixing based on weather (rain, wind, thunder)

## Tech Stack

| Layer            | Technology                                              |
|------------------|--------------------------------------------------------|
| Framework        | React Native + Expo SDK 53                              |
| Language         | TypeScript (strict mode)                                |
| Navigation       | Expo Router (file-based)                                |
| State            | Zustand + React Query (TanStack Query)                  |
| Audio            | expo-av (playback) + expo-audio (recording/effects)     |
| Storage          | expo-file-system + expo-sqlite (metadata/playlists)     |
| Weather API      | OpenWeatherMap (free tier)                              |
| Podcast feeds    | rss-parser (client-side RSS parsing)                    |
| Styling          | NativeWind (Tailwind CSS for React Native)              |
| Testing          | Jest + React Native Testing Library + Detox (E2E)       |
| CI               | GitHub Actions + EAS Build                              |

## Agent Orchestration Flow

```
User Request → Orchestrator → Planner → Developer → Reviewer → [auto-fix loop] → Commit → PR → User (done)
```

The pipeline runs **fully autonomously**. You tell the Orchestrator what to build,
fix, or debug — it delivers the finished result. The only human pauses are
critical STOP conditions (severity ≥ 80), architecture amendments, and
work requiring action outside the codebase.

### Hotfix Mode

For trivial fixes (typos, config values, one-liners), the Orchestrator activates
a shortened pipeline that skips the Planner and runs a lightweight review.
If the Reviewer finds anything significant (severity ≥ 50), it automatically
exits hotfix mode and restarts with the full pipeline.

| Agent           | Model            | Family    | Role                                        |
|-----------------|------------------|-----------|---------------------------------------------|
| Orchestrator    | Claude Haiku 4.5 | Anthropic | Routes, validates scope, enforces workflow   |
| Planner         | Gemini 2.5 Pro   | Google    | Architecture decisions, structured plans      |
| Developer       | GPT-4.1          | OpenAI    | Code implementation, quality gates            |
| Reviewer        | Claude Sonnet 4.6| Anthropic | Security, correctness, AI-native quality      |
| Unit Test       | Gemini 2.5 Pro   | Google    | Test generation, edge case discovery          |
| Commit          | GPT-4.1 mini     | OpenAI    | Formatting, conventional commits              |
| Pull Request    | Gemini 2.5 Flash | Google    | PR descriptions, diagrams, traceability       |
| Researcher      | GPT-4.1 mini     | OpenAI    | Information gathering, documentation lookup   |
| Package Manager | Claude Haiku 4.5 | Anthropic | Dependency audits, migration plans            |

### Cost Optimization & Anti-Self-Congratulation

Expensive models are called as **subagents** with narrow, focused context.
The Orchestrator (cheap model) handles the full conversation and routes
only the relevant pieces to expensive agents. This minimizes token costs.

**Cross-family diversity**: Each critical pipeline stage uses a different model family.
The model that writes code (OpenAI/GPT) is reviewed by a different architecture (Anthropic/Claude).
This prevents self-congratulating behavior where the same model shares blind spots across
implementation and review.

```
Planner (Google) → Developer (OpenAI) → Reviewer (Anthropic) → Unit Test (Google)
```

### MCP Servers (Model Context Protocol)

Agents use MCP servers to access live documentation, vulnerability databases, academic papers,
and industry-specific data sources. Configure them in `.vscode/mcp.json`.

**Required for all projects:**
- **Context7** — Live library/framework docs. Prevents hallucinated API references.
- **GitHub** — Repo search, code patterns, issues.

**Recommended for code quality:**
- **Snyk / OSV** — Vulnerability database for Reviewer and Package Manager.
- **Sentry** — Error tracking for debugging research.

**Research & domain investigation (Researcher agent):**
- **Brave Search / Exa / Tavily** — Web search with different strengths.
- **Arxiv / PubMed / Semantic Scholar** — Academic and scientific papers.
- **SEC/EDGAR** — Financial filings for fintech domains.
- **Firecrawl** — Deep web scraping for complex pages.
- **Slack / Linear / Notion** — Team context and historical decisions.
- **Docker / Kubernetes / AWS** — Infrastructure research.

See each agent's `Recommended MCP Servers` section for role-specific guidance.

## Quick Start

### Prerequisites

- Node.js 22+
- pnpm 9+ (or npm)
- Expo CLI (`npx expo`)
- iOS Simulator (macOS) or Android Emulator
- Expo Go app on a physical device (optional)

### Setup

```bash
# Install dependencies
pnpm install

# Start Expo dev server
pnpm dev

# Run on iOS simulator
pnpm ios

# Run on Android emulator
pnpm android
```

### Environment Variables

Copy the example env file and fill in your keys:

```bash
cp .env.example .env.local
```

| Variable                    | Required | Description                    |
|-----------------------------|----------|--------------------------------|
| `EXPO_PUBLIC_WEATHER_API_KEY` | Yes    | OpenWeatherMap API key          |
| `EXPO_PUBLIC_PODCAST_INDEX_KEY` | No   | Podcast Index API key (optional) |
| `EXPO_PUBLIC_PODCAST_INDEX_SECRET` | No | Podcast Index API secret        |
| `EAS_PROJECT_ID`            | For CI   | EAS Build project ID            |

### AI Agents

This project includes a full AI agent orchestration system (inherited from 2026-template).
Use `@orchestrator` in Copilot Chat to drive development autonomously.

See [AGENTS.md](.github/copilot-instructions.md) for the full agent system documentation.

## Project Structure

```
app/                              # Expo Router file-based routes
├── (tabs)/                       # Tab navigator
│   ├── music/                    # MP3 player screens
│   │   ├── index.tsx             # Music library
│   │   ├── player.tsx            # Now playing
│   │   └── playlists.tsx         # Playlist management
│   ├── podcasts/                 # Podcast screens
│   │   ├── index.tsx             # Subscriptions
│   │   ├── discover.tsx          # Podcast discovery
│   │   ├── episodes.tsx          # Episode list
│   │   └── player.tsx            # Podcast player
│   ├── weather/                  # Weather screens
│   │   └── index.tsx             # Weather dashboard
│   └── _layout.tsx               # Tab layout
├── _layout.tsx                   # Root layout
└── +not-found.tsx                # 404 screen
src/
├── components/                   # Shared UI components
│   ├── audio/                    # Player controls, waveform, progress bar
│   ├── podcast/                  # Feed cards, episode rows
│   ├── weather/                  # Weather widgets, forecast cards
│   └── common/                   # Buttons, modals, loaders
├── hooks/                        # Custom React hooks
│   ├── useAudioPlayer.ts         # Audio playback hook
│   ├── usePodcastFeed.ts         # RSS feed parsing hook
│   └── useWeather.ts             # Weather data hook
├── stores/                       # Zustand state stores
│   ├── playerStore.ts            # Music player state
│   ├── podcastStore.ts           # Podcast subscriptions & episodes
│   └── weatherStore.ts           # Weather preferences & cache
├── services/                     # External API clients
│   ├── audioService.ts           # expo-av wrapper
│   ├── podcastService.ts         # RSS parsing + Podcast Index API
│   ├── weatherService.ts         # OpenWeatherMap client
│   ├── storageService.ts         # expo-file-system + SQLite
│   └── notificationService.ts    # Push notifications for new episodes
├── utils/                        # Pure utility functions
│   ├── formatTime.ts             # Duration formatting
│   ├── audioMetadata.ts          # ID3 tag parsing
│   └── weatherIcons.ts           # Weather condition → icon mapping
├── types/                        # TypeScript type definitions
│   ├── audio.ts
│   ├── podcast.ts
│   └── weather.ts
└── constants/                    # App constants
    ├── theme.ts                  # Colors, spacing, typography
    └── api.ts                    # API endpoints, keys
assets/                           # Static assets (icons, splash, fonts)
.github/                          # Agent orchestration system
├── agents/                       # 9 AI agents
├── instructions/                 # Coding standards (a11y, testing, RN, etc.)
├── prompts/                      # Reusable prompt templates
└── docs/                         # Feature summaries, debt registry
```

## Scripts

```bash
pnpm dev              # Start Expo dev server
pnpm ios              # Run on iOS simulator
pnpm android          # Run on Android emulator
pnpm web              # Run in browser (limited audio support)
pnpm lint             # ESLint + TypeScript check
pnpm format           # Prettier
pnpm test             # Jest unit tests
pnpm test:e2e         # Detox E2E tests
pnpm build:ios        # EAS Build for iOS
pnpm build:android    # EAS Build for Android
```

## License

MIT
