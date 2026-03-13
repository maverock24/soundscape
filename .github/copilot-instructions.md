# AI Coding Agent Instructions — Soundscape

## Architecture Overview

React Native Expo mobile app with three feature domains — music player, podcast manager, and weather.

```
app/                    # Expo Router file-based routes (tab navigation)
  (tabs)/
    music/              # MP3 player screens (library, now playing, playlists)
    podcasts/           # Podcast screens (subscriptions, discover, episodes, player)
    weather/            # Weather dashboard
src/
  components/           # Shared UI components (audio/, podcast/, weather/, common/)
  hooks/                # Custom React hooks (useAudioPlayer, usePodcastFeed, useWeather)
  stores/               # Zustand state stores (player, podcast, weather)
  services/             # External API clients (audio, podcast RSS, weather, storage, notifications)
  utils/                # Pure utility functions (formatTime, audioMetadata, weatherIcons)
  types/                # TypeScript type definitions
  constants/            # Theme, API endpoints, app config
assets/                 # Static assets (icons, splash screen, fonts)
.github/
  agents/               # AI agent definitions (9 agents)
  instructions/         # Coding standards (a11y, testing, RN, security, etc.)
  prompts/              # Reusable prompt templates
  docs/                 # Feature summaries, debt registry
```

### Key Conventions

- **Expo SDK 53** with Expo Router (file-based routing in `app/` directory).
- **TypeScript strict mode** everywhere — no `any`, no implicit returns.
- **Zustand** for client state, **TanStack Query** for server/async state.
- **expo-av** for audio playback (background mode enabled).
- **NativeWind** (Tailwind CSS) for styling — use `className` prop.
- **Components are functional** — no class components, no default exports for components.
- **Three feature domains**: `music`, `podcasts`, `weather` — each is its own scope boundary.

### Domain Boundaries

| Domain     | Scope                                    | Shared Access              |
|------------|------------------------------------------|----------------------------|
| `music`    | `app/(tabs)/music/`, `src/**/audio*`, `src/**/player*` | `src/components/common/`, `src/utils/`, `src/types/` |
| `podcasts` | `app/(tabs)/podcasts/`, `src/**/podcast*` | `src/components/common/`, `src/utils/`, `src/types/`, `src/services/audioService.ts` |
| `weather`  | `app/(tabs)/weather/`, `src/**/weather*` | `src/components/common/`, `src/utils/`, `src/types/` |

The audio service (`src/services/audioService.ts`) is shared between music and podcasts
but each domain manages its own playback queue and state.

## Agent Orchestration System

This project uses a structured agent workflow enforced through VS Code Copilot.
Agents are defined in `.github/agents/` and follow a strict execution flow:

```
User Request
    ↓
Orchestrator          ← cheap model (routes, validates, scopes)
    ↓
Planner               ← expensive subagent (narrow context, structured plans)
    ↓
Developer             ← expensive subagent (narrow context, implementation)
    ↓
Reviewer              ← expensive subagent (narrow context, audit)
    ↓
Auto-Resolve          ← Orchestrator routes corrections automatically
    ↓
Commit Agent          ← cheap model (mechanical formatting + commit)
    ↓
Pull Request Agent    ← moderate model (PR description + diagrams)
    ↓
User receives: finished work + summary
```

The pipeline runs **fully autonomously**. The only human pauses are:
- Critical STOP (severity ≥ 80) — security/architecture violations
- Architecture Amendment Proposals — invariant changes
- HUMAN_GATE — work outside the codebase (cloud console, credentials)

### Cost Optimization & Cross-Family Diversity

Expensive frontier models are assigned as **subagents** that receive only narrow, focused context
from the Orchestrator. This keeps token costs low despite high per-token pricing.

Critically, each pipeline stage uses a **different model family** to prevent self-congratulating
behavior. The model that writes code (OpenAI) is audited by a different architecture (Anthropic)
that brings distinct biases and blind-spot coverage.

| Agent         | Model              | Family    | Reasoning                                          |
|---------------|--------------------|-----------|-----------------------------------------------------|
| Orchestrator  | Claude Haiku 4.5   | Anthropic | Cheap routing, full conversation context             |
| Planner       | Gemini 2.5 Pro     | Google    | Architectural reasoning, different bias than Developer |
| Developer     | GPT-4.1            | OpenAI    | Code generation, different family than Reviewer      |
| Reviewer      | Claude Sonnet 4.6  | Anthropic | Critical analysis, catches GPT blind spots           |
| Unit Test     | Gemini 2.5 Pro     | Google    | Test design from a third perspective                 |
| Commit        | GPT-4.1 mini       | OpenAI    | Mechanical formatting, cheap                         |
| Pull Request  | Gemini 2.5 Flash   | Google    | Structured writing, moderate cost                    |
| Researcher    | GPT-4.1 mini       | OpenAI    | Bulk retrieval, many tokens in/out                   |
| Package Mgr   | Claude Haiku 4.5   | Anthropic | Security-minded dependency analysis                  |

**Critical path**: Planner (Google) → Developer (OpenAI) → Reviewer (Anthropic) → Unit Test (Google)

### MCP Servers (Model Context Protocol)

Agents use MCP servers for live documentation, vulnerability databases, and domain research.
**Context7 is mandatory** for all code-touching agents — it prevents hallucinated API references.

| MCP Server         | Used By                          | Purpose                                   |
|--------------------|----------------------------------|-------------------------------------------|
| **Context7**       | Planner, Developer, Reviewer, Unit Test, Pkg Mgr | Live library/framework documentation |
| **GitHub**         | All agents                       | Repo search, code patterns, issues         |
| **Brave Search**   | All agents                       | General web search                         |
| **Exa**            | Planner, Researcher              | AI-native semantic web search              |
| **Tavily**         | Researcher                       | AI-optimized search with extraction        |
| **Fetch**          | All agents                       | Raw HTTP requests, specific page reads     |
| **Firecrawl**      | Researcher                       | Deep web scraping                          |
| **Snyk / OSV**     | Reviewer, Package Manager        | Vulnerability database lookup              |
| **Arxiv**          | Researcher, Planner              | Academic papers (ML, CS, algorithms)       |
| **PubMed**         | Researcher                       | Biomedical / healthcare literature         |
| **Semantic Scholar**| Researcher                      | Cross-domain academic search               |
| **SEC/EDGAR**      | Researcher                       | Financial filings (fintech projects)       |
| **Sentry**         | Reviewer, Researcher             | Error tracking and crash data              |
| **Slack/Linear**   | Researcher                       | Team context and issue history             |
| **Docker/K8s**     | Researcher                       | Container and orchestration patterns       |

> Configure MCP servers in `.vscode/mcp.json` or VS Code settings.
> Not all servers are needed for every project — install what fits your domain.

## Instruction Files

Instruction files in `.github/instructions/` provide domain-specific rules that apply to
file patterns via `applyTo` frontmatter. Agents must consult these before making changes.

| Instruction File                    | Applies To                    | Purpose                              |
|-------------------------------------|-------------------------------|--------------------------------------|
| `react-native-expo.instructions.md` | `**/*.{ts,tsx}`              | React Native + Expo conventions       |
| `code-documentation.instructions.md` | `**/*.{ts,tsx,js,jsx,py,go}`  | JSDoc/docstring standards            |
| `a11y.instructions.md`             | `**/*.{ts,tsx,js,jsx}`        | WCAG 2.2 AA accessibility rules      |
| `testing.instructions.md`          | `**/*.{spec,test}.*`          | Test framework standards              |
| `security.instructions.md`         | `**/*`                        | OWASP-aligned security rules          |
| `error-handling.instructions.md`   | `**/*.{ts,tsx,js,jsx,py,go,rs}` | Result patterns, retry, circuit breakers |
| `performance.instructions.md`      | `**/*.{ts,tsx,js,jsx,py,go,rs}` | N+1 prevention, pagination, async    |
| `git-workflow.instructions.md`     | `.github/**/*`                | Branch, commit, and PR conventions    |

## Critical Workflows

```bash
# Development
pnpm dev              # Start Expo dev server
pnpm ios              # Run on iOS simulator
pnpm android          # Run on Android emulator
pnpm web              # Run in browser (limited audio)

# Quality
pnpm lint             # ESLint + TypeScript strict check
pnpm format           # Prettier
pnpm check            # tsc --noEmit

# Testing
pnpm test             # Jest + React Native Testing Library
pnpm test:e2e         # Detox E2E tests

# Build
pnpm build:ios        # EAS Build for iOS
pnpm build:android    # EAS Build for Android
pnpm build:preview    # EAS Build preview profile
```

## Guardrail Summary (Do / Don't)

### Do

- Use the agent orchestration workflow for all non-trivial changes.
- Follow instruction files for the relevant domain.
- Keep expensive agents focused — send narrow context, not full conversations.
- Run quality gates before requesting review.
- Document business rules and external constraints in code.

### Don't

- Don't bypass the Orchestrator → Planner → Developer → Reviewer flow.
- Don't let agents modify files outside their declared scope.
- Don't use expensive models for orchestration or mechanical tasks.
- Don't skip the review stage.
- Don't commit without plan traceability.
