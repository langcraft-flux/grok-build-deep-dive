---
title: Startup & Entry Points
description: "Startup is where Grok Build reveals its real shape: a managed client, a reconnectable leader architecture, and separate execution surfaces with different policy behavior."
---

Startup is one of the best places to read a harness because it shows what the product insists on doing before the first useful token ever appears.

In Grok Build, startup tells you three important things immediately:

1. this is built for **long-lived sessions that can fail in the middle**
2. the product expects a **leader/client split**, not one process owning everything locally
3. "headless" is a **different execution surface with different guarantees**, not a thin wrapper over the pager

## Leader mode is the architecture boundary

The interesting file here is `xai-grok-pager-bin/src/main.rs`, especially the workspace and reconnect paths.

The strongest clue is the workspace command itself:

```text
`grok workspace` requires leader mode (the workspace is shared via the leader).
```

That line is doing real conceptual work. It means the workspace is not treated as "whatever directory this process happens to be in." It is treated as a **shared service exported by the leader**.

That has big consequences:

- multiple clients can attach to the same underlying workspace exposure
- the leader can own indexing, session continuity, and shared state
- clients can come and go without redefining the whole world each time

So leader mode is not a convenience switch. It is the point where Grok Build starts behaving like a runtime with clients attached to it.

## Reconnect is implemented as state replay, not blind retry

The most revealing part of `main.rs` is the stdio reconnect machinery.

The code caches enough ACP state to rebuild the session after the leader disappears:

- the original `initialize`
- every active `session/load`
- per-session `cwd`
- per-session MCP server configuration
- the last active session id

When reconnect happens, `replay_acp_state_after_reconnect(...)` does not merely reopen a socket. It re-sends initialization, replays session loads, restores as many sessions as it can, and then emits `x.ai/leader_reconnected` so the external client knows which restored session to treat as primary.

That is a meaningful design choice. A weaker implementation would treat leader loss as terminal and make the editor or calling client start over. Grok Build treats reconnect as a **recoverable control-plane failure**.

That tells you what the product cares about: preserving active work even when the hosting process disappears.

## The binary assumes operational complexity from the start

`main()` also sets up memory tracing, allocator hooks, telemetry, crash reporting, and managed requirements validation before the agent starts doing useful work.

That matters because it suggests the expected failure modes are already known:

- memory pressure in long-running sessions
- production crashes worth reporting centrally
- remote or managed policy that can veto local startup

This is the startup behavior of something that expects to run for a while, accumulate state, and occasionally fail in expensive ways.

## Headless mode is a different contract

The other interesting file is `xai-grok-pager/src/headless.rs`.

The obvious read of headless mode is: send one prompt, print one answer, exit. The code says it is more than that.

`HeadlessOptions` includes:

- tool allow/deny filtering
- explicit permission rules
- JSON schema output constraints
- model override
- extra rules appended to the system prompt
- full system prompt override
- reasoning-effort override
- self-verification
- best-of-N execution
- background-task waiting behavior
- resume / continue / fork-session controls

That is a lot of machinery for something that is supposedly just "CLI mode."

The real takeaway is that headless mode is built as an **automation surface**. It is designed for scripting, CI-ish usage, structured outputs, and bounded execution.

## The initialization envelope shows what headless is optimizing for

`build_headless_init_request(...)` is one of the most useful little functions in the repo because it shows the intent plainly.

Headless initialization sends metadata including:

- `rules`
- `systemPromptOverride`
- `startupHints.nonInteractive = true`
- `startupHints.skipGitStatus = true`
- `startupHints.skipProjectLayout = true`

That means headless is trying to minimize UI-oriented setup work and push the system toward fast, deterministic task execution. It also confirms that prompt construction is surface-sensitive: the caller can inject extra rules or replace the system prompt entirely.

So when John asks what the prompts look like, the first answer is: **they are not fixed.** They are parameterized by execution surface, rules, toolset, model choice, and sometimes a full prompt override.

## Policy differences are deliberate, not incidental

The comment in `headless.rs` about permission defaults is one of the clearest signs of product intent:

```rust
// ... the remote settings permission_mode soft-default is TUI-only;
// headless runs must not change permission behavior on a remote flag flip.
```

That tells you the team does not think TUI and headless are equivalent trust environments.

A full-screen interactive client can tolerate softer defaults because the human is present and can intervene. A non-interactive invocation has a very different risk profile. So the code explicitly refuses to let a remote default for one surface silently change the permission behavior of another.

That is the kind of small comment that reveals the product model much better than a feature list does.

## What startup is really doing

By the time a session begins, startup has already decided:

- whether this is a leader-backed session or a local one
- whether the workspace is exposed as a shared leader resource
- whether policy allows the process to start at all
- which client surface is being used
- which prompt and permission adjustments belong to that surface
- whether interrupted state should be replayed and restored

That is why startup matters so much in Grok Build. It is the composition root for continuity, trust, and product policy.

## Key Takeaways

- leader mode is a runtime architecture where the workspace and session continuity live behind a long-lived leader
- reconnect is implemented as explicit ACP state replay, which makes session recovery a first-class behavior
- headless mode is an automation-oriented surface with its own prompt, permission, and output controls
- prompt construction is surface-sensitive and can be modified with rules or full overrides at startup
- the startup path reads like the front door to a managed runtime, not a thin launcher for a TUI
