---
title: Architecture Overview
description: The high-level structure is familiar. The interesting part is which seams Grok Build chooses to make central.
---

At a distance, Grok Build looks structurally normal: binary crate, UI crate, runtime crate, tools crate, workspace crate. If you stop there, you learn almost nothing.

The useful question is: **which parts of the harness does this repo treat as first-class enough to deserve their own major crate, comments, and recovery logic?**

That is where Grok Build starts to look different.

## Difference #1: The Binary Is Thin, but the Runtime Surfaces Are Not

The root workspace includes the expected major members:

```toml
[workspace]
members = [
    "crates/codegen/xai-grok-pager-bin",
    "crates/codegen/xai-grok-pager",
    "crates/codegen/xai-grok-shell",
    "crates/codegen/xai-grok-tools",
    "crates/codegen/xai-grok-workspace",
]
```

That part is ordinary.

What is less ordinary is *why* those crates are separated:

- `xai-grok-pager-bin` is mostly a launcher and composition root
- `xai-grok-pager` is a real client application, not a dumb terminal shell
- `xai-grok-shell` is a session-oriented runtime with leader mode, auth, uploads, and orchestration
- `xai-grok-tools` is a registry of multiple tool surfaces, not one fixed tool API
- `xai-grok-workspace` is the local authority boundary where trust, file state, and permissions appear to live

That last three-way split — **runtime vs tool surfaces vs workspace authority** — is the first thing worth paying attention to.

## Difference #2: “Workspace” Is Important Enough To Be Shared Through a Leader

A normal coding harness often treats the workspace as whatever directory the current process happens to run inside.

Grok Build does not seem to think that way.

The `grok workspace` path in `main.rs` contains an explicit design claim:

```text
`grok workspace` requires leader mode (the workspace is shared via the leader).
Enable it with `[cli] use_leader = true` in ~/.grok/config.toml, or pass --leader.
```

That is more interesting than it looks.

It implies the workspace is not just a local folder concept. It is a **runtime resource exposed through the leader process**. That is a stronger architecture than “every client just points at disk on its own.”

## Difference #3: The Tool Layer Has Multiple Native Dialects

A generic harness usually has one internal tool interface and maybe one compatibility shim.

Grok Build’s implementation tree exports:

```rust
pub mod grok_build;
pub mod grok_build_concise;
pub mod grok_build_hashline;
pub mod codex;
pub mod opencode;
```

That is unusual.

Even before reading the implementations, it tells you the team thinks **tool presentation is a strategic variable**:

- there is a full native Grok Build surface
- there is a concise variant
- there is a separate hashline-flavored variant
- there are explicit imported surfaces from other ecosystems

That is not just crate hygiene. It is product experimentation encoded into the architecture.

## Difference #4: The Repo Admits Its Borrowing

The README’s licensing section explicitly references:

```text
in-tree source ports (including openai/codex and sst/opencode tool implementations)
```

That line is one of the best clues in the whole repo.

It tells you Grok Build is not pretending to have invented every useful abstraction itself. It is willing to **port proven interaction surfaces directly into the codebase**.

That matters because it changes how you should read the project:

- some of its “native” behavior may actually be evolved from battle-tested outside designs
- the team appears more pragmatic than doctrinaire
- the interesting question becomes **what they imported, what they kept, and what they changed**

## Difference #5: Local Trust Is Important Enough To Deserve Its Own Crate Boundary

`xai-grok-workspace` exports modules like:

```rust
pub mod file_system;
pub mod folder_trust;
pub mod permission;
pub mod workspace_ops;
```

Plenty of harnesses have permissions somewhere. Fewer make **folder trust** and **workspace ops** obvious top-level concerns in the same crate that mediates local access.

That suggests Grok Build sees the local machine boundary as a major product seam, not an implementation afterthought.

## The More Useful Architecture Summary

So the high-level structure is not interesting because it contains standard parts. It is interesting because it reveals Grok Build’s priorities:

```text
xai-grok-pager-bin
  → launch / mode selection

xai-grok-pager
  → substantial client shell

xai-grok-shell
  → session runtime + leader + auth + uploads + orchestration

xai-grok-tools
  → multiple tool dialects, including borrowed ones

xai-grok-workspace
  → local authority boundary: files, trust, permissions, workspace state
```

That is the first real takeaway from the repo: **Grok Build is not special because it has a harness. It is special because of which harness problems it treats as product-defining.**

## Key Takeaways

- the crate layout itself is only mildly interesting
- the important part is that leader/shared workspace, multiple tool dialects, and local trust are all treated as first-class architectural seams
- the explicit Codex/OpenCode source ports are one of the strongest clues to how Grok Build evolved
- this repo is best read as a pragmatic, productized harness rather than a purely clean-sheet one
