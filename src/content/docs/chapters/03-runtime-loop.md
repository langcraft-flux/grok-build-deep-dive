---
title: The Runtime Loop
description: Session lifecycle, turn execution, subagents, and the runtime’s notion of “activity.”
---

Once startup hands off into `xai-grok-shell`, the repo starts to look like a real agent runtime rather than a CLI.

## The Runtime Is Organized Around Sessions, Not Raw Prompts

`xai-grok-shell/src/session/mod.rs` exposes a large session subsystem:

```rust
pub mod commands;
pub mod handle;
pub mod memory_state;
pub mod notifications;
pub mod pending_interaction;
pub mod prompt_queue;
pub mod chat_persistence;
pub mod file_system;
pub mod fork;
```

That is the first important clue. Grok Build is not treating a run as “prompt in, text out.” It is treating a run as a **live session object** with persistence, queued work, pending interactions, and forkable state.

## `MvpAgent` Looks Like the Operational Core

The highest-signal code sits under `xai-grok-shell/src/agent/mvp_agent/`. Even the imports in `mvp_agent/mod.rs` reveal the real operating surface:

```rust
use crate::session::{
    ParsedPromptInfo, SessionCommand, SessionHandle, SessionLiveState, SessionThread,
    info::Info as SessionInfo, spawn_session_on_thread,
};
use crate::tools::ToolContext;
use crate::upload::turn::{...};
use xai_grok_workspace::file_system::{AcpSessionFs, CodebaseIndexManager, LocalFs};
use xai_grok_workspace::permission::{ClientType, PermissionEvent};
```

That one block already shows the runtime is juggling:

- session threads and commands
- tool context
- upload/trace behavior
- multiple file-system views
- permission events
- codebase indexing

So the runtime loop is really a **session orchestration loop** with tool, permission, and persistence plumbing attached.

## Session Lifecycle Is Explicitly Modeled

`mvp_agent/session_lifecycle.rs` makes the lifecycle model concrete. The agent can:

- request shutdown of a live session
- remove a session without finalizing it
- explicitly close and finalize a session
- record coarse live state
- emit roster-delta notifications when sessions appear or disappear

Some of the method names are revealing on their own:

```rust
request_session_shutdown(...)
finalize_session_replica(...)
remove_session(...)
close_session_explicit(...)
set_session_live_state(...)
push_roster_delta_upserted(...)
```

That is a much richer lifecycle than a toy “conversation history” abstraction.

## The Runtime Tracks Busyness as First-Class State

`xai-grok-shell/src/agent/activity.rs` exists to answer a deceptively simple question: **is the agent currently busy?**

Its own module docs explain why that matters:

- transport liveness is not enough
- reverse requests can still be pending
- subagents can still be running
- shutdown needs a way to flush all live work

The core type is explicit:

```rust
pub struct AgentActivity {
    inner: Arc<ActivityInner>,
}
```

And the comments mention:

- `is_busy`
- `flush_all_sessions`
- live session entries
- running subagent gauges

That suggests Grok Build’s runtime loop is designed for **long-lived work with clean shutdown semantics**, not only interactive responsiveness.

## Subagents Are Not Cosmetic

`mvp_agent/subagent_coordinator.rs` is blunt about its role: it is the drain task for `SubagentEvent`s and delegates each event into coordinator logic.

The event arms include:

```rust
SubagentEvent::Spawn(...)
SubagentEvent::Query(...)
SubagentEvent::Cancel(...)
SubagentEvent::ListActive(...)
SubagentEvent::Completions(...)
SubagentEvent::Outstanding(...)
SubagentEvent::ValidateType(...)
SubagentEvent::DescribeType(...)
```

That list matters because it shows Grok Build has real machinery for:

- spawning subagents
- querying them
- cancelling them
- listing active work
- validating requested subagent types
- describing available subagent capabilities

So when the product appears to “delegate” or “run things in parallel,” the code strongly suggests that is a real orchestration path.

## The Runtime Entry Points Confirm the Surface Area

`xai-grok-shell/src/agent/app.rs` contains the main runtime entry functions:

```rust
pub async fn run_stdio_agent(...)
pub async fn run_headless(...)
pub async fn run_headless_no_browser(...)
pub async fn run_leader(...)
```

That reinforces an important architectural point: the runtime loop is **shared** across several surfaces. The TUI is only one caller.

## A Better Mental Model for the Runtime

The cleanest mental model after reading these modules is:

```text
agent runtime
  → owns many sessions
  → each session has lifecycle, persistence, and pending-interaction state
  → tool calls and permission events flow through those sessions
  → subagents are coordinated as explicit runtime work, not UI tricks
  → activity tracking decides whether the whole runtime is busy or quiescent
```

That is why the runtime feels heavier than a plain chat shell: it is solving **orchestration**, not just inference.

## Key Takeaways

- Sessions are first-class runtime objects with lifecycle and persistence
- `MvpAgent` appears to be the operational core of the agent runtime
- Busyness, shutdown, and reverse interactions are explicit concerns
- Subagents are structurally integrated into the execution model
