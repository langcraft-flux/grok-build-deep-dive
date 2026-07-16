---
title: Memory, Sessions & State
description: The overlapping persistence layers behind sessions, checkpoints, chat state, and optional memory.
---

One of the easiest ways to misunderstand Grok Build is to collapse all persistence into “memory.” The repo clearly does not do that.

## There Are At Least Three Distinct State Layers

### 1. Chat/session state

`xai-chat-state` calls itself:

```rust
//! Actor-based chat state management for xAI agents.
```

and exports:

```rust
pub mod actor;
pub mod commands;
pub mod events;
pub mod handle;
pub mod persistence;
pub mod usage;
```

That looks like the runtime’s **conversation-state engine**.

### 2. Runtime session state

`xai-grok-shell/src/session/mod.rs` adds another layer:

```rust
pub mod memory_state;
pub mod pending_interaction;
pub mod prompt_queue;
pub mod chat_persistence;
pub mod file_system;
pub mod fork;
```

This seems to be the operational session layer: what the live runtime needs in order to run, pause, resume, and branch sessions.

### 3. Optional long-term memory

`xai-grok-memory` is explicitly separate and explicitly gated:

```rust
//! Memory is gated behind `--experimental-memory`
```

So “memory” is a feature layer, not the same thing as ordinary session persistence.

## Checkpoints Look Central to Rewind/Restore

`xai-grok-workspace/src/session/checkpoint.rs` defines:

```rust
pub struct RewindCheckpoint
```

and exposes a method with a very clear contract:

```rust
pub async fn get_checkpoint(&self, prompt_index: usize) -> Option<RewindCheckpoint>
```

The neighboring comments describe these checkpoints as the artifacts mirrored into the checkpoint store. That strongly suggests Grok Build tracks per-turn recoverable state rather than just keeping a transcript.

## The Checkpoint Store Is an Explicit Disk Layer

`checkpoint_store.rs` is even more direct in its module docs:

- each finalized checkpoint is mirrored to a small on-disk store
- the cache is the hot read path
- disk is the recovery path
- missing store dir is a no-op during rehydrate

The file layout comment is especially concrete:

```text
checkpoint-<prompt_index>.json
```

So the product appears to maintain **structured per-prompt checkpoint artifacts** on disk.

## Why That Matters

This is where a lot of the product feel probably comes from:

- resume after interruption
- rewind/replay behavior
- sandbox restore support
- file-state reconstruction
- safe-ish branching/forking of work

Those features feel magical from the outside, but they are really state-modeling problems.

## The Repo’s State Model Is Layered on Purpose

A good reading of the architecture is:

```text
xai-chat-state      → conversation/state actor model
xai-grok-shell      → live runtime session orchestration
xai-grok-workspace  → checkpoint + local session artifacts
xai-grok-memory     → optional long-term retrieval layer
```

That is cleaner than one giant “memory” abstraction, and probably easier to evolve.

## Key Takeaways

- Grok Build separates chat state, runtime session state, and optional long-term memory
- checkpoints are explicit structured artifacts, not a vague implementation detail
- the checkpoint store gives the runtime a disk-backed recovery path
- persistence looks central to rewind, restore, and long-lived agent work
