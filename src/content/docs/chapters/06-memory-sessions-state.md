---
title: Memory, Sessions & State
description: "Grok Build’s real state story is durable agent execution: rewind checkpoints, actor-based chat state, and a separate retrieval layer for memory."
---

"Memory" is one of the vaguest words in agent software, so this chapter is only useful if it separates the actual state layers.

Grok Build does, and that separation is one of its more mature design choices.

## The repo distinguishes three different state problems

At minimum, the source separates:

- **chat state** — what messages, events, and usage belong to a conversation
- **runtime session state** — what the live execution context is doing right now
- **retrieval memory** — what older material can be searched and reintroduced later

That matters because those layers solve different problems:

- chat state makes a conversation legible
- runtime state makes work resumable
- retrieval memory makes older information discoverable

A lot of weaker systems blur them together and then end up with brittle semantics.

## Rewind checkpoints are the deepest state idea in the repo

`checkpoint_store.rs` is one of the most interesting files in the entire codebase because it describes a durability mirror for rewind checkpoints that lives inside the session working tree.

The important detail is the placement.

The checkpoint files live under the session tree so they travel with per-turn rootfs snapshots across sandbox restore. The code comments make clear that:

- in-memory cache is the hot path
- disk is the durable mirror
- restored sessions can rehydrate checkpoints from disk-backed state

That design matters because it treats rewind as real runtime state with a durable artifact, not as a UI affordance.

## Why storing checkpoints inside the working tree is smart

That location choice solves an otherwise annoying problem: if your live execution environment gets snapshotted and restored, the rewind state needs to cross that boundary too.

By co-locating checkpoints with the session working tree, Grok Build makes the rewind history part of the same durable world as the session filesystem view.

That gives the system a path toward:

- prompt-level rewind
- sandbox restore continuity
- replayable session history tied to actual work artifacts
- future recovery flows that use more than raw transcript text

This is one of the places where the repo stops feeling like a chat product and starts feeling like an execution environment.

## Actor-based chat state says the conversation layer is treated as infrastructure

`xai-chat-state` describes itself as actor-based chat state management and includes actors, commands, events, handles, persistence, and usage.

That matters because the conversation layer is being modeled as a stateful service boundary with explicit commands and events.

Why does that help?

Because once chat state is actorized, the system can do cleaner things with:

- persistence
- concurrent updates
- usage tracking
- event sequencing
- projection into different client surfaces

That supports the broader product direction: several clients, long-lived sessions, and operational state that needs discipline.

## Retrieval memory is a separate knowledge pipeline

The long-term memory subsystem includes embeddings, indexing, query expansion, search, storage, and a watcher.

That suggests the memory layer is designed as a search-and-retrieval pipeline over stored artifacts, with indexing and query handling doing real work before anything reaches the model.

That matters because it prevents a common conceptual mistake: retrieval memory is not the same thing as session durability.

A session can be durable without any semantic memory search. A memory layer can exist without guaranteeing resumable execution. Grok Build seems to understand that distinction.

## The state model is built around recovery from multiple failure modes

Putting these pieces together, the broader state story looks something like this:

- chat state keeps the conversation coherent
- runtime session state keeps work alive
- rewind checkpoints preserve prompt-level restore points
- retrieval memory brings older material back when useful

That is a healthy layering because each mechanism covers a different kind of failure or forgetting:

- transcript loss
- runtime interruption
- sandbox restore
- long-horizon information recall

This is much more substantial than a feature bullet that says "memory included."

## What this means for the product

The practical implication is that Grok Build appears to be aiming for **durable agent execution**, where the unit of persistence is closer to a recoverable work process than to a chat log.

That matters for real coding-agent use because expensive work often fails in the middle:

- a client disconnects
- a leader restarts
- a sandbox gets restored
- a long task needs to be resumed later
- useful prior context needs to be recalled without replaying everything

The state architecture in this repo looks designed around exactly those situations.

## The most interesting future question

The next thing worth verifying in deeper source work would be how much of the rewind/checkpoint machinery is already wired back into live session continuation versus how much is laid down as infrastructure waiting for more product features.

Even in its current form, though, the design intent is clear enough to matter.

## Key Takeaways

- Grok Build cleanly separates chat state, runtime session state, rewind durability, and retrieval memory
- `checkpoint_store.rs` is one of the highest-signal files in the repo because it turns rewind into a durable session artifact
- placing checkpoints inside the session working tree is a concrete strategy for surviving sandbox restore and preserving prompt-level state
- actor-based chat state gives the conversation layer explicit operational structure
- the overall state model is aimed at durable, recoverable agent work rather than simple transcript persistence
