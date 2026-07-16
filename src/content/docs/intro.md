---
title: Introduction
description: What is actually distinctive about Grok Build, and what this deep dive is trying to explain.
---

# Grok Build: Under the Hood

The obvious read of Grok Build is: **yes, it’s a coding-agent harness**. It has a pager, a runtime, tools, sessions, auth, and permissions. Fine. Readers already know that.

The more interesting question is: **what does this repo do that most harnesses do not?**

After a first serious pass through the source, the answer is not “one magic algorithm.” It is a cluster of specific architectural bets:

- **leader mode is central**, not peripheral — the workspace is explicitly shared through the leader
- the client supports **multiple tool dialects**, including native Grok surfaces and **in-tree ports** from Codex/OpenCode
- sessions are treated as **recoverable runtime objects**, with disk-backed rewind checkpoints carried through sandbox restore
- the product is built as a **managed client**, with per-principal remote policy and requirements sync
- headless, TUI, ACP, and leader-connected paths are **different clients over one runtime**, not separate products awkwardly stitched together

That set of choices is more interesting than the generic crate layout.

## What this deep dive is trying to do

This course is not trying to prove that Grok Build contains standard harness parts. It is trying to isolate the decisions that make this harness feel different from a plain “CLI + model + tools” stack.

So the emphasis is on:

- where the source reveals an unusual design choice
- where Grok Build has clearly borrowed, adapted, or productized ideas from elsewhere
- where the runtime is solving a harder problem than one-shot chat
- where the trust, policy, and recovery model differs from the toy version most people imagine

## What this is not

- Not a getting-started guide
- Not a chapter-by-chapter inventory of every crate
- Not a fan writeup pretending every module name is profound

## How this deep dive is being built

The repo is large, so this course is based on **targeted source inspection** rather than brute-force coverage. The focus is on composition roots, runtime seams, comments that explain intent, and the places where the implementation betrays the product strategy.

## The 10 Chapters

| # | Chapter | Why it matters |
|---|---------|----------------|
| 1 | [Architecture Overview](/grok-build-deep-dive/chapters/01-architecture-overview) | The high-level structure, but framed around what is actually unusual about it |
| 2 | [Startup & Entry Points](/grok-build-deep-dive/chapters/02-startup-entry-points) | Why startup reveals Grok Build is a multi-surface managed client, not just a TUI |
| 3 | [The Runtime Loop](/grok-build-deep-dive/chapters/03-runtime-loop) | Why sessions, subagents, and busyness tracking imply a long-lived orchestration runtime |
| 4 | [Tool System](/grok-build-deep-dive/chapters/04-tool-system) | Why the mixed native/borrowed tool surfaces are one of the most interesting choices in the repo |
| 5 | [Prompting & Context Assembly](/grok-build-deep-dive/chapters/05-prompting-context-assembly) | How models, tool budgets, code graphs, and memory likely assemble into context |
| 6 | [Memory, Sessions & State](/grok-build-deep-dive/chapters/06-memory-sessions-state) | Why rewind checkpoints and layered persistence matter more than “memory” branding |
| 7 | [File Access, Uploads & Trust](/grok-build-deep-dive/chapters/07-file-access-uploads-trust) | Where the real local authority and exfiltration boundaries seem to live |
| 8 | [TUI, Headless Mode & ACP](/grok-build-deep-dive/chapters/08-tui-headless-acp) | How one runtime is exposed through several genuinely different clients |
| 9 | [Network, Auth & Managed Config](/grok-build-deep-dive/chapters/09-network-auth-managed-config) | Why Grok Build looks like a fleet-managed product client, not a purely local tool |
| 10 | [Security Boundaries & Failure Modes](/grok-build-deep-dive/chapters/10-security-boundaries-failure-modes) | Where the sharp edges are likely to hide when all those layers meet |

## About

Built by [LangCraft](https://langcraft.com). Source analysis based on xai-org/grok-build.
