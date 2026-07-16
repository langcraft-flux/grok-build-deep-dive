---
title: Startup & Entry Points
description: How the `grok` binary boots, selects operating mode, and hands control to the runtime.
---

The startup path is concentrated in `crates/codegen/xai-grok-pager-bin/src/main.rs`, and it is one of the most revealing files in the repo. It shows that `grok` is really a **launcher for several operating modes**, not just a terminal UI.

## `main()` Does Real System Work Before the App Starts

The startup path is not a trivial `parse args, run app` wrapper. `main()` performs a series of process-level setup steps before handing off to async code:

```rust
fn main() {
    xai_grok_pager_minimal::install();
    xai_grok_pager::memory_trace::start(...);
    raise_fd_limit();
    if let Err(e) = xai_grok_config::validate_requirements() { ... }
    let _sentry_guard = xai_grok_telemetry::sentry::init(...);
    xai_grok_pager::docs::extract_user_guide_docs(...);
    xai_crash_handler::install_terminal_restore_only();
    // crash recovery + crash handler setup
    let runtime = tokio::runtime::Builder::new_multi_thread()
        .enable_all()
        .build()
        .unwrap_or_else(...);
    let result = run_and_shutdown(runtime, async_main(), RUNTIME_SHUTDOWN_GRACE);
}
```

There are several non-trivial design choices packed into that:

- **minimal-mode hooks** are installed before the main app boots
- **memory tracing** is started at process launch
- **FD limits** are raised on macOS before heavy work begins
- **managed requirements** are validated before the app is allowed to run
- **Sentry + crash handling** are installed before the main runtime starts
- a dedicated Tokio runtime is created and shut down explicitly with a grace timeout

This is the startup path of a production client, not a developer-only tool.

## `async_main()` Mostly Does Dispatch and Mode Resolution

Once the runtime exists, `async_main()` becomes the real command router. It starts by parsing args and projecting some of them into environment variables:

```rust
let mut args = PagerArgs::parse_and_apply_cwd()?;
if let Some(ref mode) = args.compaction_mode {
    std::env::set_var("GROK_COMPACTION_MODE", mode);
}
if args.chat() {
    std::env::set_var(GROK_CHAT_MODE_ENV, "1");
}
if let Some(ref socket) = args.leader_socket {
    std::env::set_var(LEADER_SOCKET_ENV, socket);
}
```

That is a small but important signal: some startup choices are normalized into **global process configuration** before deeper subsystems are invoked.

## The CLI Surface Is Wide

`xai-grok-pager/src/app/cli.rs` shows that `grok` is not centered on one command. The top-level `Command` enum includes:

```rust
pub enum Command {
    Agent(Box<AgentArgs>),
    Inspect { json: bool },
    Leader(LeaderMgmtArgs),
    Login { ... },
    Mcp(...),
    Plugin(...),
    Memory(...),
    Models,
    Sessions(...),
    Setup { json: bool },
    Wrap(WrapArgs),
    Export(...),
    Trace(...),
    Update { ... },
    Worktree(...),
    Workspace(WorkspaceMgmtArgs),
    Dashboard,
}
```

That command surface reinforces the architectural split from Chapter 1. Grok Build is simultaneously:

- an interactive coding agent
- a session manager
- an auth client
- an MCP/plugin manager
- a worktree/workspace controller
- a telemetry/update-managed product client

## The Binary Supports Multiple Execution Modes

The most important startup branch is `run_agent_command()`. That function decides whether the request becomes:

- stdio agent mode
- headless mode
- serve/server mode
- leader mode
- a leader-connected client mode

The handoff points are explicit:

```rust
use xai_grok_shell::agent::app::{run_headless, run_leader, run_stdio_agent};
use xai_grok_shell::leader::{connect_or_spawn, ...};
```

And later:

```rust
match agent_args.mode {
    Some(AgentCmd::Stdio) => run_stdio_agent(...).await,
    Some(AgentCmd::Headless(a)) => run_headless(...).await,
    Some(AgentCmd::Serve(a)) => run_agent_server(...).await,
    Some(AgentCmd::Leader(a)) => run_leader(...).await,
    None => run_headless(...).await,
}
```

That is the key startup insight: the binary is really a **mode switchboard** over a shared runtime.

## Leader Mode Is Not a Side Feature

`run_agent_command()` also shows how serious leader mode is. It resolves policy, computes capabilities, and may connect to or spawn a long-lived leader process:

```rust
let (use_leader, policy_disable_reason) = resolve_use_leader(...);
...
let conn = connect_or_spawn(&client_type, mode, &env_urls, capabilities.clone()).await?;
```

If leader mode is active, the client then builds reconnect machinery rather than simply failing on disconnect. In stdio mode it even caches ACP state and replays it after reconnection:

- cached `initialize`
- cached `session/load`
- synthesized session replay when only `session/new` was seen
- `x.ai/leader_reconnected` notification after recovery

That is a lot of machinery for a feature that would be trivial if the leader were optional glue. It clearly is not.

## Startup Also Bakes In Managed Control

A surprising amount of product policy enters very early.

### Requirements gating

Before anything else runs, the binary checks:

```rust
if let Err(e) = xai_grok_config::validate_requirements() { ... }
```

The error message explicitly mentions **managed requirements** and administrators. That means startup is policy-aware from the first seconds of process life.

### Team-managed setup

There is also a dedicated `grok setup` path:

```rust
async fn run_setup_command(json: bool) {
    use xai_grok_shell::managed_config::{self, SetupOutcome};
    if !managed_config::has_principal() { ... }
    if json {
        match managed_config::fetch_setup_report().await { ... }
    }
    match managed_config::run_setup().await { ... }
}
```

This is not local config parsing. It is a team/deployment-oriented config installation flow.

## TUI Startup Is Only One Branch

If no subcommand or explicit headless prompt is chosen, `async_main()` eventually falls through to the pager app:

```rust
let result = xai_grok_pager::app::run(args, bg_update_rx).await;
```

That placement is telling. The TUI is the final branch after:

- CLI command dispatch
- optional headless single-turn execution
- version enforcement
- background update setup

So the TUI is the flagship path, but not the organizing center of startup.

## The Best Mental Model for Startup

A good mental model is:

```text
process boot
  → install low-level hooks (memory, crash, telemetry, limits)
  → parse CLI and normalize startup env
  → dispatch command / mode
  → maybe connect to or spawn a leader
  → otherwise run headless / stdio / server / TUI
```

That is why `main.rs` feels dense: it is really the product’s **execution router**.

## Key Takeaways

- `main.rs` is a substantial composition root with real process-level setup
- `async_main()` is primarily a **dispatch and mode-resolution engine**
- Grok Build supports several runtime surfaces from the same binary
- leader mode is deeply integrated, including reconnect and session replay logic
- managed requirements, setup, telemetry, and updates all participate in startup very early
