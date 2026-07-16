---
title: Architecture Overview
description: The top-level crate graph, composition root, and the main subsystem boundaries.
---

Grok Build is best understood as **four major layers** wired together by a thin binary crate:

1. **`xai-grok-pager-bin`** — the composition root and shipped executable
2. **`xai-grok-pager`** — the TUI application shell
3. **`xai-grok-shell`** — the agent runtime, leader mode, auth, and session orchestration
4. **`xai-grok-tools` + `xai-grok-workspace`** — the tool layer and the local machine boundary

That split is not inferred from marketing copy. It is visible directly in the workspace and the top-level imports.

## The Workspace Tells You the Product Shape

The root `Cargo.toml` is a large workspace manifest, but the highest-signal members are easy to spot:

```toml
[workspace]
members = [
    "crates/codegen/xai-grok-pager-bin",
    "crates/codegen/xai-grok-pager",
    "crates/codegen/xai-grok-shell",
    "crates/codegen/xai-grok-tools",
    "crates/codegen/xai-grok-workspace",
    # ... many supporting crates
]
```

Even before reading behavior, that tells you Grok Build is not a single CLI crate with helpers glued on. It is a **multi-crate harness** with explicit boundaries for UI, runtime, tools, and workspace control.

## The Binary Is a Composition Root, Not the Product Core

`crates/codegen/xai-grok-pager-bin/Cargo.toml` says the quiet part out loud:

```toml
# Composition-root binary for the Grok Build TUI.
# ... The binary installs the minimal-mode IoC hooks at startup.

[dependencies]
xai-grok-pager = { path = "../xai-grok-pager" }
xai-grok-pager-minimal = { path = "../xai-grok-pager-minimal" }
xai-grok-shell = { workspace = true }
xai-grok-update = { path = "../xai-grok-update" }
xai-grok-telemetry = { workspace = true }
xai-grok-workspace = { workspace = true }
xai-acp-lib = { workspace = true }
```

That is a strong architectural clue. The binary links together:

- the pager UI
- the shell runtime
- workspace services
- telemetry
- updates
- ACP support

So the executable is mostly **wiring and mode selection**. The interesting behavior lives below it.

## The Pager Crate Is a Full Application Shell

The top of `xai-grok-pager/src/app/mod.rs` gives a compact subsystem map:

```rust
//! Submodule overview:
//! - [`actions`] — Action, Effect, TaskResult enums
//! - [`agent`] — AgentSession, AgentId, TurnState (business types)
//! - [`agent_view`] — AgentView (per-agent view-model: input + draw)
//! - [`app_view`] — AppView (root component: input routing + draw)
//! - [`dispatch`] — Action → state mutation + Vec<Effect> (sync, testable)
//! - [`effects`] — Effect → async task spawning
//! - [`acp_handler`] — ACP notification routing
//! - [`event_loop`] — biased tokio::select! loop
```

That is a real app architecture, not a terminal wrapper around a subprocess. The pager owns:

- input routing
- view state
- effect dispatch
- async event handling
- ACP message handling
- session startup and subagent views

This matters because Grok Build’s UI behavior is implemented *inside* the Rust app, not delegated to a browser or a thin shell.

## The Runtime Core Lives in `xai-grok-shell`

`xai-grok-shell/src/lib.rs` exposes the runtime’s main concerns:

```rust
pub mod active_sessions;
pub mod agent;
pub mod auth;
pub mod config;
pub mod leader;
pub mod managed_config;
pub mod plugin;
pub mod relay;
pub mod remote;
pub mod sampling;
pub mod session;
pub mod tools;
pub mod upload;
```

That list is useful because it shows what the Grok team considers first-class runtime problems:

- authentication
- leader/worker operation
- managed config
- remote/relay connectivity
- plugins
- sessions
- uploads
- tool orchestration

This is where the harness stops looking like “a TUI with an LLM behind it” and starts looking like a **managed agent runtime**.

## The Tool Layer Is Formalized

`xai-grok-tools/src/lib.rs` is similarly explicit:

```rust
pub mod bridge;
pub mod computer;
pub mod implementations;
pub mod persistence;
pub mod registry;
pub mod retry;
pub mod tool_taxonomy;
pub mod types;
```

And the implementation tree includes some unusually revealing directories:

- `grok_build/`
- `grok_build_concise/`
- `grok_build_hashline/`
- `memory/`
- `lsp/`
- `codex/`
- `opencode/`

That tells you three important things right away:

1. Grok Build has **multiple native tool surfaces**, not one fixed tool dialect.
2. Tooling is treated as a **registry + taxonomy problem**, not a pile of function calls.
3. The repo openly includes **ported tool surfaces** from other agent ecosystems.

That last point is also acknowledged in the README’s licensing section, which mentions in-tree source ports from `openai/codex` and `sst/opencode`.

## The Workspace Crate Is the Local Authority Boundary

`xai-grok-workspace/src/lib.rs` is where the product seems to mediate access to the machine:

```rust
pub mod file_system;
pub mod folder_trust;
pub mod hub;
pub mod permission;
pub mod project_config;
pub mod session;
pub(crate) mod upload;
pub mod workspace_ops;
```

This is probably the most important architectural seam in the whole project. The runtime and tools may *want* to do something, but this crate is where local capabilities appear to be resolved and enforced:

- file reads/writes
- workspace operations
- session-local state
- upload behavior
- folder trust
- permission policy

If you want to understand the real trust model of Grok Build, you eventually end up here.

## The Cleanest Mental Model

After a first pass through the repo, the cleanest mental model is:

```text
xai-grok-pager-bin
  → xai-grok-pager      (interactive TUI shell)
  → xai-grok-shell      (agent runtime + leader/headless/ACP logic)
  → xai-grok-tools      (tool registry + implementations)
  → xai-grok-workspace  (local machine boundary: files, sessions, permissions, uploads)
```

That structure is why the repo feels large even before reading deeply. It is not just “the CLI.” It is a layered coding-agent harness with several execution surfaces.

## Key Takeaways

- Grok Build is a **multi-crate harness**, not a monolithic CLI
- The shipped binary is mainly a **composition root**
- `xai-grok-pager` is a real application shell with its own event architecture
- `xai-grok-shell` is the runtime center of gravity
- `xai-grok-workspace` looks like the local authority boundary where trust, permissions, and uploads are actually mediated
