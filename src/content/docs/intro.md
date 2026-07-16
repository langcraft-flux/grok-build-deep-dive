---
title: Introduction
description: What this course covers and who it's for.
---

# Grok Build: Under the Hood

This course is a deep technical dive into how Grok Build works internally — written for developers and power users who want to understand the harness beyond the marketing page and the headline repo drop.

**What this is not:**
- A getting-started guide
- A comparison against other coding agents
- A repo-by-repo commentary on every crate in the workspace

**What this is:**
- An architectural deep dive into the major Grok Build subsystems
- Explanations of how the pager, shell, tools, and workspace layers fit together
- Source-backed analysis of real implementation decisions
- A reference you can return to when thinking about coding-agent harness design

## How this deep dive is being built

The repository is large, so this course is intentionally based on **targeted source inspection**, not a brute-force file-by-file read. The focus is on entry points, composition roots, high-leverage modules, crate boundaries, and the code paths that actually define behavior.

## The 10 Chapters

| # | Chapter | What you'll learn |
|---|---------|-------------------|
| 1 | [Architecture Overview](/grok-build-deep-dive/chapters/01-architecture-overview) | The top-level crate graph and major subsystem boundaries |
| 2 | [Startup & Entry Points](/grok-build-deep-dive/chapters/02-startup-entry-points) | How `grok` boots and chooses operating mode |
| 3 | [The Runtime Loop](/grok-build-deep-dive/chapters/03-runtime-loop) | Turn execution, subagents, lifecycle, and work orchestration |
| 4 | [Tool System](/grok-build-deep-dive/chapters/04-tool-system) | Tool registration, built-ins, MCP, and code-edit surfaces |
| 5 | [Prompting & Context Assembly](/grok-build-deep-dive/chapters/05-prompting-context-assembly) | Where context, model config, and prompt state come from |
| 6 | [Memory, Sessions & State](/grok-build-deep-dive/chapters/06-memory-sessions-state) | Persistence, checkpoints, memory hooks, and session state |
| 7 | [File Access, Uploads & Trust](/grok-build-deep-dive/chapters/07-file-access-uploads-trust) | Workspace access, upload paths, checkpoints, and trust gates |
| 8 | [TUI, Headless Mode & ACP](/grok-build-deep-dive/chapters/08-tui-headless-acp) | UI architecture, automation mode, and editor embedding |
| 9 | [Network, Auth & Managed Config](/grok-build-deep-dive/chapters/09-network-auth-managed-config) | Auth, team config, telemetry, and remote services |
| 10 | [Security Boundaries & Failure Modes](/grok-build-deep-dive/chapters/10-security-boundaries-failure-modes) | The real safety boundaries and where things can go wrong |

## About

Built by [LangCraft](https://langcraft.com). Source analysis based on xai-org/grok-build.
