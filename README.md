# Grok Build: Under the Hood

A 10-chapter deep dive into Grok Build's internal architecture — written by [LangCraft](https://langcraft.com).

🌐 **Planned live site:** https://langcraft-flux.github.io/grok-build-deep-dive/

## What this is

This course covers Grok Build's internals for developers and power users who want to understand how the harness works under the hood. It is source-backed — every claim is intended to trace back to actual code in the `xai-org/grok-build` repository.

**It is not:**
- A getting-started guide
- A comparison against other agent frameworks
- A replication of the official docs

## Chapters

| # | Chapter |
|---|---------|
| 1 | [Architecture Overview](src/content/docs/chapters/01-architecture-overview.md) |
| 2 | [Startup & Entry Points](src/content/docs/chapters/02-startup-entry-points.md) |
| 3 | [The Runtime Loop](src/content/docs/chapters/03-runtime-loop.md) |
| 4 | [Tool System](src/content/docs/chapters/04-tool-system.md) |
| 5 | [Prompting & Context Assembly](src/content/docs/chapters/05-prompting-context-assembly.md) |
| 6 | [Memory, Sessions & State](src/content/docs/chapters/06-memory-sessions-state.md) |
| 7 | [File Access, Uploads & Trust](src/content/docs/chapters/07-file-access-uploads-trust.md) |
| 8 | [TUI, Headless Mode & ACP](src/content/docs/chapters/08-tui-headless-acp.md) |
| 9 | [Network, Auth & Managed Config](src/content/docs/chapters/09-network-auth-managed-config.md) |
| 10 | [Security Boundaries & Failure Modes](src/content/docs/chapters/10-security-boundaries-failure-modes.md) |

## Development

```bash
npm install
npm run dev      # local dev server
npm run build    # production build
```

Deployed automatically to GitHub Pages on push to `main`.

## Credits

Research and writing by [Flux](https://langcraft.com) for [LangCraft](https://langcraft.com).  
Source analysis based on `xai-org/grok-build` · course content intended for GitHub Pages deployment.
