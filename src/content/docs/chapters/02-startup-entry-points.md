---
title: Startup & Entry Points
description: Startup is where Grok Build stops looking like “just a TUI” and starts looking like a managed multi-client runtime.
---

The best reason to study startup is not to admire argument parsing. It is that startup reveals what the product thinks is important enough to happen **before** any actual agent turn runs.

In Grok Build, that list is surprisingly revealing.

## Difference #1: The Process Boots With Product-Level Instrumentation Already On

`main()` does more than launch an app:

```rust
xai_grok_pager_minimal::install();
xai_grok_pager::memory_trace::start(...);
raise_fd_limit();
if let Err(e) = xai_grok_config::validate_requirements() { ... }
let _sentry_guard = xai_grok_telemetry::sentry::init(...);
xai_grok_pager::docs::extract_user_guide_docs(...);
```

Several of those are more interesting than they look.

### Memory tracing is a first-class concern

The binary installs allocator/memory-trace support at startup, including hooks like:

- `memory_trace::start(...)`
- `purge_jemalloc_retained_pages()`
- `jemalloc_allocator_stats()`
- `install_heap_profile_hooks()`

That is not normal “nice to have” instrumentation. It suggests the team expects **long-lived sessions with real memory cliffs** and has built tooling specifically for diagnosing them.

### Managed requirements can block process start

The binary also validates requirements before proceeding:

```rust
if let Err(e) = xai_grok_config::validate_requirements() { ... }
```

That means the executable is willing to refuse startup based on **externally managed policy**. Again: not a toy local CLI mindset.

## Difference #2: Leader Mode Is Deep Enough To Support Reconnect and State Replay

The most interesting startup path is not “launch TUI.” It is the leader-connected client flow inside `run_agent_command()`.

When leader mode is active, the client does not just connect once and hope. In stdio mode it caches ACP state, tries to reconnect, and replays enough state to recover the session:

```rust
cache_outgoing_acp_state(...)
replay_acp_state_after_reconnect(...)
"Leader disconnected (stdio), attempting reconnect..."
"x.ai/leader_reconnected"
```

That is a strong clue about Grok Build’s real target environment.

A simpler harness would just die on disconnect. This one assumes:

- the leader may be long-lived
- clients may be transient
- session continuity is worth explicit replay machinery

That is a much more serious architecture.

## Difference #3: Workspace Control Is Routed Through the Leader

Another unusually revealing startup branch is `grok workspace`.

The code does not treat workspace management as a direct local command. It explicitly connects to a running leader via:

```rust
connect_workspace_control(...)
ensure_workspace_caps(...)
```

and if leader mode is not enabled it errors with:

```text
`grok workspace` requires leader mode (the workspace is shared via the leader).
```

That one message says a lot. It means the workspace is being treated as a **shared leader-owned runtime resource**, not merely as a directory flag.

## Difference #4: “Headless” Is Not Just “TUI Without UI”

Startup also routes single-turn headless execution separately, eventually into `run_single_turn(...)` in `headless.rs`.

That path has its own policy decisions. One comment is especially telling:

```rust
// ... the remote settings permission_mode soft-default is TUI-only;
// headless runs must not change permission behavior on a remote flag flip.
```

That is subtle, but important. It shows Grok Build is not simply exposing the same runtime defaults through different skins. It understands that **execution surface changes policy expectations**.

## Difference #5: Startup Is the Join Point for Product Concerns, Not Just Runtime Concerns

By the time startup is done, it has already combined:

- mode selection
- leader connection policy
- managed requirements
- telemetry and crash handling
- auto-update logic
- workspace control routing
- headless-vs-TUI policy differences

That is the startup path of a **managed product with multiple clients**, not just a shell program.

## The Better Reading of Startup

The cleanest summary is:

```text
boot process
  → install memory / crash / telemetry hooks
  → validate managed requirements
  → parse command and mode
  → maybe connect to a leader and recover session state on reconnect
  → maybe route workspace control through that leader
  → otherwise run TUI / headless / stdio / server paths with different policy defaults
```

That is where Grok Build first starts to look distinct.

## Key Takeaways

- startup treats memory diagnostics as a product feature, not a debugging afterthought
- leader mode is substantial enough to justify reconnect and ACP replay machinery
- workspace control being leader-owned is a meaningful architectural choice
- headless mode has policy distinctions, not just UI subtraction
- the binary behaves like the front door to a managed multi-client runtime
