---
title: Security Boundaries & Failure Modes
description: Where Grok Build’s permission, trust, sandbox, and upload layers actually meet.
---

A repo like this should not be judged by whether it has a permission dialog. It should be judged by where the real boundaries live and how many layers must compose correctly.

## The Important Security Layers Are Separate

The highest-signal modules are spread across three crates:

### Workspace boundary

`xai-grok-workspace` exports:

- `permission`
- `folder_trust`
- `file_system`
- `recovery`

### Runtime boundary

`xai-grok-shell` adds:

- agent-side `folder_trust`
- upload tracing and artifact handling
- session and tool orchestration

### Sandbox boundary

`xai-grok-sandbox` exports a dedicated sandbox subsystem, including:

```rust
pub struct SandboxManager
pub fn is_active() -> bool
pub fn configured_profile_name() -> Option<&'static str>
pub fn should_restrict_child_network() -> bool
pub fn should_auto_allow_bash() -> bool
pub fn log_violation(target: &str, operation: &str)
```

That is exactly the kind of surface you want to see if the client claims to constrain local effects.

## Permissions Are Rich Enough To Be Dangerous If Misread

The permission subsystem includes:

```rust
mod policy;
mod prompter;
pub mod resolution;
pub mod rules;
pub mod bash_command_splitting;
```

and exports types like:

```rust
CompiledPolicy
PermissionHandle
PermissionState
PermissionEvent
```

That is good news in one sense: there is a real decision engine here.

But it also means the real behavior depends on **composition**:

- policy compilation
- rule parsing
- shell command classification/splitting
- prompting behavior
- auto mode
- client type

This is where subtle mismatches can hide.

## Folder Trust Is Another Sharp Edge

The comments in `agent/folder_trust.rs` explicitly worry about stale cache behavior and stale-untrust security bugs. That is exactly the right thing to worry about.

It also means trust transitions are an area worth auditing closely, because they sit between:

- persisted local trust state
- repo-specific config
- managed MCP project scope
- runtime session behavior

## Uploads Are a Distinct Risk Surface

Because uploads are first-class runtime behavior, they are also a first-class failure mode.

The code in `upload/trace.rs` clearly distinguishes:

- upload methods
- upload failures
- timeouts
- session-state uploads
- metadata uploads
- sandbox telemetry

That means a serious audit cannot stop at “is there a shell sandbox?” It also has to ask **what gets sent out, when, and under which failure conditions**.

## The Repo’s Security Story Is Layered, Not Absolute

The best first-pass reading is:

```text
tool request
  → permission engine
  → folder-trust state
  → sandbox profile / runtime constraints
  → possible upload/trace side effects
```

That layered design is promising, but it also means the sharp edges are likely to show up at **layer boundaries**, not inside any single module.

## The Most Important Failure Modes To Audit Next

If I were auditing this repo further, I would focus on:

1. shell command permission classification vs actual execution semantics
2. trust revocation / re-read behavior across long-lived sessions
3. upload triggers and artifact selection paths
4. sandbox profile differences and child-network behavior
5. interaction between local config, managed policy, and headless/TUI defaults

Those are the places where user expectations and implementation reality most often diverge.

## Key Takeaways

- Grok Build has real security subsystems, not only UI affordances
- the key question is how permission, trust, sandbox, and upload layers compose
- trust transitions and upload paths are especially important audit targets
- the most likely surprises live at boundaries between layers, not in one obvious file
