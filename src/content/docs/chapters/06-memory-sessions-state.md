---
title: Memory, Sessions & State
description: The interesting part is not “memory exists” — it is that Grok Build treats sessions as rewindable, durable runtime state.
---

If you say “this harness has memory,” you are usually saying almost nothing.

What is more interesting in Grok Build is that the source separates several kinds of state and seems to care a lot about **recoverability**.

## Difference #1: “Memory” Is Not the Main State Story

The repo clearly distinguishes between:

- `xai-chat-state` — actor-based chat state
- `xai-grok-shell/src/session/*` — live runtime session state
- `xai-grok-memory` — optional long-term memory/search

That is already a healthier model than the vague product-language habit of calling everything “memory.”

In other words:

```text
chat persistence != runtime session mechanics != long-term retrieval memory
```

## Difference #2: Rewind Checkpoints Are Explicit On-Disk Artifacts

The most interesting state mechanism is in `xai-grok-workspace/src/session/checkpoint_store.rs`.

The module docs spell it out:

```text
Each finalized RewindCheckpoint is mirrored to a small on-disk store
that lives inside the session working tree ... so the per-turn rootfs
snapshot carries serialized checkpoints across a sandbox restore.
```

And the on-disk layout is explicit:

```text
<cwd>/.grok/rewind-checkpoints/
  <session_id>/
    checkpoint-<prompt_index>.json
```

That is not generic persistence. That is a concrete architectural choice: **every prompt can have a durable rewind checkpoint artifact**.

## Why That Is Interesting

A lot of harnesses talk about undo, resume, or restore as if those are UX decorations.

Grok Build appears to be building them into the session model itself:

- checkpoints live alongside the working tree
- they survive sandbox restore
- memory cache is the hot path, disk is the durable mirror
- rewind durability can be feature-gated

That is a serious attempt to make agent work **replayable and recoverable**, not just conversational.

## Difference #3: Chat State Is Actor-Based, Not Just a Transcript Blob

`xai-chat-state` describes itself as:

```rust
//! Actor-based chat state management for xAI agents.
```

and exports actor, commands, events, handle, persistence, and usage modules.

That is worth noting because it suggests even the conversation layer is being treated as a **stateful service boundary**, not a passive JSON history.

## Difference #4: Long-Term Memory Is Optional and Structured

`xai-grok-memory` is gated behind `--experimental-memory` and includes:

```rust
pub mod embedding;
pub mod index;
pub mod query_expansion;
pub mod search;
pub mod storage;
```

So when Grok Build does “memory,” it seems to mean a proper retrieval/index pipeline — but importantly, that is still a separate concern from the rewind/persistence story.

## The Better State Summary

The key insight from this part of the repo is:

```text
Grok Build's interesting state idea is not just memory.
It is that agent sessions look designed to be durable,
rewindable, and restorable across more than one failure mode.
```

That is much more useful than saying it has session state.

## Key Takeaways

- the repo separates chat state, runtime session state, and long-term memory cleanly
- rewind checkpoints are one of the more distinctive mechanisms in the codebase
- checkpoint artifacts living inside the session tree suggest a strong recoverability story
- the state model is aimed at durable agent work, not only transcript persistence
