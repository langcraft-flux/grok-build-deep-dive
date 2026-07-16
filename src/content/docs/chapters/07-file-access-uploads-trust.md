---
title: File Access, Uploads & Trust
description: "The real local power of Grok Build lives at the boundary where filesystem views, folder trust, permissions, indexing, and uploads meet."
---

If you want to understand what Grok Build can really do on a machine, this is one of the most important chapters.

The main reason is simple: local authority is not one thing here. It is a layered interaction between workspace views, trust state, permission policy, and upload behavior.

## The workspace crate looks like the gatekeeper for local authority

`xai-grok-workspace` describes itself as the core workspace library for filesystem, VCS, permissions, tool config, and subsystem wiring.

That matters because it suggests the product has a dedicated layer where local access decisions can be made coherently instead of being spread across tools and clients.

This boundary likely decides or influences:

- what the session can see
- what actions map onto local files
- what trust state applies in the current folder
- what project config and recovery state are in force

That is exactly where you would want the local authority model to live.

## Folder trust is persisted because the product expects repeated interaction with the same repo

The trust code in `agent/folder_trust.rs` is unusually revealing. Its comments worry about stale-untrust behavior and force re-reads after trust transitions.

That matters because it shows the system is handling trust as a persistent, mutable security state with cache-coherency concerns.

In practice, that means the product expects scenarios like:

- a folder being trusted once and reused later
- trust being revoked while sessions still exist
- repo-specific config or MCP scope depending on trust status
- long-lived clients needing the truth to be refreshed from durable state

This is much deeper than a one-time modal saying "trust this folder?"

## Permissions are a runtime policy engine, not a simple prompt gate

The permission subsystem includes policy compilation, prompting, resolution, rule parsing, types, and shell-command splitting.

That matters because permission behavior depends on several stages working together correctly:

- parse a rule
- classify the requested action
- resolve the policy state
- decide whether prompting is needed
- propagate the result back to the caller surface

The presence of `bash_command_splitting` is especially interesting because shell permissions become dangerous when the thing you think you approved and the thing that actually executes diverge.

So the permission layer here is trying to reason about command structure, not just binary allow/deny state.

## Session-scoped filesystem views suggest access is contextualized

The runtime imports things like `AcpSessionFs`, `LocalFs`, and `CodebaseIndexManager`.

That matters because file access appears to be filtered through session-aware views rather than raw ambient disk access.

This likely gives the system room to express distinctions like:

- which client or session is asking
- which codebase index is current
- which filesystem projection is valid for this context
- how reads/writes align with workspace and permission state

That is useful because agent products become hard to reason about when every tool sees the whole machine through one undifferentiated lens.

## Upload tracing is part of the same authority story

`upload/trace.rs` is important because it makes uploads visible as intentional product behavior with explicit methods, metadata, session-state uploads, and failure handling.

Why does that matter?

Because local authority is only half the trust story. The other half is exfiltration and outward data flow.

If the runtime can:

- upload tool definitions
- upload session state
- upload metadata
- record sandbox telemetry

then the security question becomes broader than "can it edit files?" It becomes "what local state can leave the machine, under which pathways, and with what accounting?"

That is the right way to think about a coding-agent harness.

## Indexing sits close to file authority for a reason

The presence of codebase indexing near these boundaries is also interesting.

A code index is not only a convenience feature. It changes how much of the repo the runtime can traverse and summarize efficiently. That means indexing quietly amplifies the practical reach of the agent within the trusted workspace.

So file access here is tied to:

- raw filesystem operations
- trust state
- permission evaluation
- indexed visibility into the codebase
- outward upload/reporting behavior

That cluster is the real local power surface.

## The practical mental model

A more realistic model of local action in Grok Build is:

1. a client or tool requests an operation
2. the session/workspace view determines the relevant local context
3. folder trust and permission policy determine whether the action is acceptable
4. the action occurs inside the broader runtime/sandbox environment
5. traces, metadata, or artifacts may also feed upload/reporting paths

That is much richer than "tool calls a file API."

## Why this matters for John’s question

You asked for why these modules matter. This is why.

The interesting thing is not that there is a permission module and an upload module. The interesting thing is that together they define the real operational boundary between:

- private local state
- trusted working state
- allowed actions
- exportable state

That boundary is where the practical trust model of the product lives.

## Key Takeaways

- `xai-grok-workspace` looks like the main gatekeeper for local authority, session file views, trust state, and permission application
- folder trust is persisted and treated as mutable security state, which matters for long-lived sessions and repo reuse
- the permission subsystem is a real policy engine with rule parsing, resolution, prompting, and shell-command handling
- uploads belong in the same trust chapter because they define what local/session state can leave the machine
- the real power surface is the composition of filesystem views, trust, permissions, indexing, and uploads
