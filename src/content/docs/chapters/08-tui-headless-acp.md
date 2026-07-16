---
title: TUI, Headless Mode & ACP
description: The pager UI, single-turn headless execution, and the ACP/editor-facing bridge.
---

One of the clearest architectural patterns in Grok Build is that the same runtime is exposed through multiple front doors.

## The Pager App Is a Real Client Shell

`xai-grok-pager/src/app/mod.rs` exports a substantial application surface:

```rust
pub mod actions;
pub mod agent;
pub mod agent_view;
pub mod app_view;
pub mod cli;
pub mod roster;
pub mod session_startup;
pub mod status_blocks;
pub mod subagent;
```

and the module docs describe an internal architecture built around:

- synchronous dispatch
- async effects
- ACP notification routing
- a biased Tokio event loop

So the TUI is not cosmetic. It is a stateful client over the runtime.

## Headless Mode Is a First-Class Path

`xai-grok-pager/src/headless.rs` is not a tiny adapter. It contains dedicated logic for:

- permission-rule parsing
- output format selection
- JSON schema handling
- self-verification constraints
- background wait behavior
- task/subagent completion behavior

Its main entry point is explicit:

```rust
pub async fn run_single_turn(...)
```

That suggests headless mode is meant for real scripting/automation usage, not just an afterthought.

## The Runtime Distinguishes TUI and Headless Behavior

A subtle but important detail from `headless.rs`:

```rust
// Remote arg is None: the remote settings permission_mode soft-default is
// TUI-only; headless runs must not change permission behavior...
```

That is a strong signal that execution surfaces are **policy-sensitive**. Grok Build does not blindly apply the same defaults everywhere.

## ACP Is Deeply Integrated Into the Pager

`xai-grok-pager/src/app/acp_handler/mod.rs` describes itself as handling ACP notifications, tracking agent activity, and queuing permission requests for interactive handling.

Its module tree includes dedicated support for:

- permissions
- follow-ups
- background work
- routing
- prompt origin
- MCP interactions

And the dispatch path explicitly handles permission requests:

```rust
AcpClientMessage::RequestPermission(perm) => handle_permission_request(perm, app)
```

So ACP is not a bolt-on transport shim. It is wired into the pager’s interaction model.

## The Shared Runtime Model Matters More Than the Surface

The clean reading is:

```text
same runtime core
  → rich full-screen pager client
  → headless single-turn client
  → stdio / ACP-connected client
  → leader-connected clients
```

That is why the repo can support several user experiences without cloning the whole agent stack for each one.

## Key Takeaways

- the pager is a substantial stateful client application
- headless execution is a real product path with its own rules and constraints
- ACP is integrated deeply enough to affect permissions and interaction flow
- Grok Build is better understood as one runtime with many clients than one UI with some extra modes
