---
title: Architecture Overview
description: "The architecture matters because Grok Build gives separate first-class homes to runtime continuity, tool-language design, and local authority."
---

A top-level architecture chapter can easily become dead weight. Listing crates tells you almost nothing unless the boundaries themselves express a product thesis.

In Grok Build, they do.

The useful question is: **which problems get their own strong architectural boundary?**

The answer is what makes the repo worth studying.

## The binary is only the front door

`xai-grok-pager-bin` is relatively thin. That matters because it means the interesting behavior lives below the launcher.

The binary’s real job is to:

- choose mode
- restore or connect to the right runtime surface
- install product-level instrumentation
- enforce managed requirements
- hand execution to richer subsystems

So the binary is the composition root, not the product center.

That is useful because it forces you to read deeper: the design bets live in the runtime, workspace, and tool layers.

## The runtime gets a full architectural home because continuity matters

`xai-grok-shell` appears to hold the long-lived execution model: sessions, auth, uploads, orchestration, leader logic, and runtime policy.

That boundary matters because it tells you Grok Build treats agent execution as more than a chat loop. The runtime is responsible for:

- keeping sessions alive across different clients
- preserving work through disconnects and restarts
- mediating auth and managed policy
- coordinating subagents and background work
- interacting with the local authority boundary safely

A harness that expected only one-shot prompt/response flows would not need that much runtime weight.

## The workspace crate tells you where the real local boundary lives

`xai-grok-workspace` is one of the most important clues in the repo because it appears to centralize files, trust, permissions, recovery, and workspace operations.

That tells you the product does not want local authority smeared across random tools and client code. It wants a dedicated layer where questions like these get answered:

- which files are visible in this session?
- which folders are trusted?
- which actions need permission?
- what state survives or gets restored?
- how is workspace exposure shared?

That architectural decision matters because local machine authority is one of the hardest things for an agent product to get right.

## Tooling gets its own platform because action-language design matters

`xai-grok-tools` is not just a bag of handlers. It is its own platform boundary.

That matters because tool definitions are doing more than wiring actions to code. They shape:

- what the model perceives as possible
- how much prompt budget is consumed before the task begins
- whether the model behaves like an editor, a shell operator, a planner, or an orchestrator
- how compatible the product is with outside ecosystems

Once you notice that this repo keeps several tool dialects alive at once, the crate boundary makes sense. Tool-language design is a product concern in its own right.

## Workspace sharing through the leader reveals the system shape

One of the most revealing lines in the codebase is still the workspace message:

```text
`grok workspace` requires leader mode (the workspace is shared via the leader).
```

That sentence is architectural gold.

It means the workspace is being treated as a **shared runtime resource**, with the leader acting as the long-lived authority that exposes it to clients.

From that one decision, a lot follows:

- clients can be transient while the workspace view persists
- reconnect becomes worth implementing seriously
- editor/ACP integrations can behave like clients of an existing runtime world
- session continuity and shared codebase state can live above any one process

So the leader is not a small extension. It is the thing that makes the rest of the architecture cohere.

## Explicit borrowing is part of the architecture story

The licensing and tool-implementation structure make clear that Grok Build ports interaction surfaces from Codex and OpenCode.

That matters because it tells you the product is evolving through comparison and adaptation, not through a pure greenfield philosophy.

Architecturally, that means the repo is set up to support:

- multiple action vocabularies
- compatibility with external mental models
- selective experimentation on top of imported patterns

This is one reason the repo feels more pragmatic than ideological.

## The architecture is really organizing three kinds of power

If you zoom out, Grok Build seems to separate three product-critical powers:

1. **runtime continuity** — sessions, reconnects, orchestration, auth, policy
2. **action language** — tool surfaces, interaction envelopes, imported dialects
3. **local authority** — files, trust, permissions, workspace exposure, recovery

That separation is the most interesting thing about the top level.

A lot of harnesses mix those concerns together. Grok Build gives each one a distinct home, which makes the product easier to evolve and the source easier to interrogate.

## Why this chapter matters

The high-level structure matters because it predicts where the deep ideas will be found:

- leader mode and recoverability in the runtime
- workflow shaping in the tool layer
- trust and permissions in the workspace boundary

That is why the architecture chapter is worth reading at all.

## Key Takeaways

- the top-level structure is interesting because it separates runtime continuity, action-language design, and local authority into distinct architectural homes
- `xai-grok-shell` carries the weight of long-lived agent execution and orchestration
- `xai-grok-workspace` looks like the real local authority boundary for files, trust, permissions, and recovery
- `xai-grok-tools` exists as a platform because tool-language design is a substantive product concern
- leader-owned workspace sharing is one of the clearest clues to the repo’s overall system shape
