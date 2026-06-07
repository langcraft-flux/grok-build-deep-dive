# LangCraft Deep Dives

Source-backed technical deep dives into interesting agent systems — written by [LangCraft](https://langcraft.com).

🌐 **Live site:** https://langcraft-flux.github.io/openclaw-deep-dive/

## Current deep dives

### 1. OpenClaw: Under the Hood

A 10-chapter deep dive into OpenClaw's internal architecture.

| # | Chapter |
|---|---------|
| 1 | [Gateway Architecture](src/content/docs/chapters/01-gateway-architecture.md) |
| 2 | [Workspace Structure](src/content/docs/chapters/02-workspace-structure.md) |
| 3 | [The Agent Loop](src/content/docs/chapters/03-agent-loop.md) |
| 4 | [Session Management](src/content/docs/chapters/04-session-management.md) |
| 5 | [Channel & Account Model](src/content/docs/chapters/05-channel-account-model.md) |
| 6 | [Multi-Agent Routing](src/content/docs/chapters/06-multi-agent-routing.md) |
| 7 | [Memory System](src/content/docs/chapters/07-memory-system.md) |
| 8 | [Skills & Tools](src/content/docs/chapters/08-skills-and-tools.md) |
| 9 | [Automation](src/content/docs/chapters/09-automation.md) |
| 10 | [Security & Permissions](src/content/docs/chapters/10-security-permissions.md) |

### 2. Last30Days Skill: Deep Dive

A 10-chapter deep dive into Matt Van Horn's Last30Days skill.

| # | Chapter |
|---|---------|
| 1 | [Product Thesis & Surface Area](src/content/docs/last30days/chapters/01-product-thesis-and-surface-area.md) |
| 2 | [SKILL.md as Control Plane](src/content/docs/last30days/chapters/02-skill-contract-and-control-plane.md) |
| 3 | [CLI Entry Point & Runtime](src/content/docs/last30days/chapters/03-cli-entry-point-and-runtime.md) |
| 4 | [Query Planning & Topic Resolution](src/content/docs/last30days/chapters/04-query-planning-and-topic-resolution.md) |
| 5 | [Source Adapters & Auth Model](src/content/docs/last30days/chapters/05-source-adapters-and-auth-model.md) |
| 6 | [Ranking, Clustering & Fusion](src/content/docs/last30days/chapters/06-ranking-clustering-and-fusion.md) |
| 7 | [Rendering & Shareable HTML](src/content/docs/last30days/chapters/07-rendering-and-shareable-html.md) |
| 8 | [Watchlists, Storage & Briefings](src/content/docs/last30days/chapters/08-watchlists-storage-and-briefings.md) |
| 9 | [Testing & Release Discipline](src/content/docs/last30days/chapters/09-testing-and-release-discipline.md) |
| 10 | [Why the Design Works](src/content/docs/last30days/chapters/10-why-the-design-works.md) |

## Development

```bash
npm install
npm run dev      # local dev server
npm run build    # production build
```

Deployed automatically to GitHub Pages on push to `main`.

## Credits

Research and writing by [Flux](https://langcraft.com) for [LangCraft](https://langcraft.com).  
Source analysis based on OpenClaw v2026.4.x · MIT licensed content.
