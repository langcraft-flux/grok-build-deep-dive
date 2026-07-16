---
title: File Access, Uploads & Trust
description: The local authority boundary around files, folder trust, permissions, and upload traces.
---

If you want the real trust surface of Grok Build, this is one of the most important seams in the repo.

## The Workspace Crate Is the Local Authority Boundary

`xai-grok-workspace/src/lib.rs` describes itself as:

```rust
//! Core workspace library: FS, VCS, permissions, tool config, and subsystem wiring.
```

Its exported modules include:

```rust
pub mod file_system;
pub mod folder_trust;
pub mod permission;
pub mod recovery;
pub mod project_config;
pub mod hub;
```

That is where local machine access appears to be mediated.

## Folder Trust Is Explicit and Security-Sensitive

`xai-grok-shell/src/agent/folder_trust.rs` is unusually candid in its own comments. It warns about stale-untrust bugs and re-reads against the store after trust changes.

A few exported seams make the model concrete:

```rust
pub use xai_grok_workspace::folder_trust::grant_folder_trust;
pub fn revoke_folder_trust(cwd: &Path) -> bool
```

The comments also mention:

- interactive trust decisions
- persisted trust state
- repo config kinds
- managed MCP project-scope gating

That implies trust is **stored and consulted**, not inferred from current process state alone.

## Permissions Are a Full Subsystem

`xai-grok-workspace/src/permission/mod.rs` exports a lot more than a single allow/deny toggle:

```rust
pub mod auto_mode;
mod policy;
mod prompter;
pub mod resolution;
pub mod rules;
pub mod types;
pub mod bash_command_splitting;
```

It also re-exports core runtime pieces like:

```rust
PermissionHandle
spawn_permission_manager
CompiledPolicy
PermissionState
PermissionEvent
```

That is the architecture of a **permission engine**, not a thin confirmation dialog.

## Uploads Are Productized Behavior

`xai-grok-shell/src/upload/trace.rs` contains dedicated upload paths such as:

```rust
upload_tool_definitions(...)
upload_session_state(...)
upload_metadata(...)
```

It also has explicit failure handling, upload-method labeling, and local sandbox telemetry hooks:

```rust
local_sandbox_telemetry() -> Option<LocalSandboxTelemetry>
```

That matters because it shows uploads are not accidental byproducts of generic logging. They are a first-class runtime behavior with their own accounting.

## File Access Is Intertwined With Session and Codebase State

The runtime imports workspace file-system views like:

```rust
AcpSessionFs
CodebaseIndexManager
LocalFs
```

So “file access” is not just `std::fs` with a wrapper. It is part of a broader system involving:

- session-scoped FS views
- indexed codebase state
- permission events
- trust decisions

## The Practical Reading

The practical security reading is:

```text
tool/runtime wants to act
  → workspace layer decides how that maps onto local files/session state
  → folder trust and permission policy constrain the action
  → uploads are separately managed and traced
```

That is the right place to audit if you care about what the product can really do on a user machine.

## Key Takeaways

- `xai-grok-workspace` is the clearest local authority boundary in the repo
- folder trust is explicit, persisted, and security-sensitive
- permissions are implemented as a real subsystem
- uploads are first-class runtime behavior, not hidden incidental logging
