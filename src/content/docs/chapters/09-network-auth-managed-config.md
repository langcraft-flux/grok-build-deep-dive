---
title: Network, Auth & Managed Config
description: Identity, remote configuration, and the signs that Grok Build is a managed product client.
---

Grok Build is not designed as a purely local binary. The source makes that pretty clear.

## Auth Is Its Own Subsystem

`xai-grok-shell/src/auth/mod.rs` exports dedicated auth machinery:

```rust
pub mod credential_provider;
pub mod device_code;
pub mod error;
pub mod oidc;
pub use model::{AuthMode, GrokAuth, lookup_auth};
```

That already tells you the product supports multiple auth paths and treats auth state as a real model, not an environment-variable hack.

## The Runtime Actively Threads Auth Through Startup

`xai-grok-shell/src/agent/app.rs` imports and uses:

```rust
use crate::auth::{AuthManager, AuthMode, GrokAuth, run_auth_flow};
```

and several runtime paths restore managed policy after auth/prefetch phases:

```rust
crate::managed_config::ensure_managed_policy_present(&auth_manager).await;
```

That is important because it shows auth and managed policy are intertwined operationally, not merely conceptually.

## Managed Config Is an Explicit Sync System

`xai-grok-shell/src/managed_config.rs` is very direct in its module docs:

```rust
//! Sync `managed_config.toml` + `requirements.toml` from the deployment-config endpoint per principal.
```

The file also contains machinery for:

- removing managed config files
- locking updates across processes
- fetching managed config with retries
- keeping managed artifacts and sidecars in sync

This is a strong indicator that Grok Build can be **centrally steered per authenticated principal/team**.

## Startup Enforces Managed Requirements

Back in `main.rs`, the binary refuses to start if requirements validation fails:

```rust
if let Err(e) = xai_grok_config::validate_requirements() { ... }
```

And the error text explicitly tells the user to update Grok or ask an administrator to fix managed requirements.

That is not the language of an unmanaged local tool.

## Telemetry and Update Plumbing Are Also Baked In Early

The startup path initializes:

- Sentry
- OpenTelemetry guards
- tracing/debug logs
- auto-update checks

and `run_agent_command()` also sets a pager client version into runtime config:

```rust
agent_config.client_version = Some(PAGER_CLIENT_VERSION.to_string());
```

That all points in the same direction: Grok Build expects to exist in a product fleet with version, identity, and observability concerns.

## The Best Reading of the Network/Auth Layer

A clean mental model is:

```text
auth principal
  → remote config / requirements become eligible
  → startup and runtime restore managed policy
  → telemetry/update/version data stay part of normal execution
```

That is a managed product-client design, not just a local shell that occasionally phones home.

## Key Takeaways

- auth is a dedicated subsystem with multiple modes
- managed config is explicitly fetched, locked, written, and refreshed
- startup is policy-aware and can block on managed requirements
- telemetry and updates are deeply integrated into normal runtime operation
