---
title: Tool System
description: The registry, the native Grok Build tool surface, and the existence of multiple tool dialects.
---

The tool layer in Grok Build is not improvised. The repo treats it as a proper subsystem.

## The Registry Is a First-Class Abstraction

`xai-grok-tools/src/registry/types.rs` contains the foundational types for the tool system. Even the top-level type names are revealing:

```rust
pub struct ToolConfig
pub struct ToolServerConfig
struct ToolEntry
pub struct ToolRegistryBuilder
```

And the file explicitly says the registry implements a canonical dispatch trait:

```rust
/// Implements the canonical `xai_tool_runtime::ToolDispatch` trait
```

That tells you the tool system is meant to support:

- registration
- dispatch
- versioning / server config
- per-tool metadata
- runtime lookups

So Grok Build is not just handing the model a loose bag of helper functions.

## The Implementations Tree Shows the Product’s Real Tool Surface

`xai-grok-tools/src/implementations/mod.rs` exports the main tool families:

```rust
pub mod codex;
pub mod grok_build;
pub mod grok_build_concise;
pub mod grok_build_hashline;
pub mod lsp;
pub mod memory;
pub mod opencode;
pub mod read_file;
pub mod search_tool;
pub mod skills;
pub mod task_output;
pub mod use_tool;
pub mod web_search;
```

That list is one of the most information-dense views in the repo.

## Grok Build Has Its Own Native Tool Dialect

`implementations/grok_build/mod.rs` enumerates the native tools:

```rust
pub mod ask_user_question;
pub mod bash;
pub mod deploy_app;
pub mod enter_plan_mode;
pub mod exit_plan_mode;
pub mod grep;
pub mod image_edit;
pub mod image_gen;
pub mod kill_task;
pub mod list_dir;
pub mod lsp;
pub mod monitor;
pub mod read_file;
pub mod scheduler;
pub mod search_replace;
pub mod task;
pub mod task_output;
pub mod todo;
pub mod update_goal;
pub mod video_gen;
pub mod web_fetch;
pub mod web_search;
```

That is a broad and opinionated surface. A few things stand out:

- **planning primitives** are tools (`enter_plan_mode`, `exit_plan_mode`, `todo`, `update_goal`)
- **long-running/background work** is toolized (`task`, `kill_task`, `monitor`, `scheduler`)
- **content-generation/media actions** are native (`image_gen`, `image_edit`, `video_gen`)
- classic coding-agent actions still exist (`bash`, `grep`, `read_file`, `search_replace`, `lsp`)

This is a much wider tool model than “shell plus file edit.”

## There Are Multiple Tool Presentations for Similar Capabilities

`implementations/grok_build_concise/mod.rs` is tiny by comparison:

```rust
pub mod bash;
pub mod read_file;
pub mod search_replace;
```

That is a useful clue. Grok Build appears to support **multiple tool dialects or prompt surfaces** over overlapping underlying actions:

- a full native Grok Build surface
- a concise minimal surface
- a separate `grok_build_hashline` surface

That usually means the harness is adapting tools to different UX modes, prompting strategies, or compatibility layers.

## Borrowed Ecosystem Surfaces Are Explicit, Not Hidden

The exported `codex` and `opencode` implementations are especially interesting. Combined with the README’s licensing notes, they strongly imply the team intentionally imported or adapted proven tool surfaces from other agent ecosystems.

That is notable for two reasons:

1. it lowers the chance that Grok Build reinvented every tool abstraction from scratch
2. it means some product behavior may make more sense if you read it as **evolutionary borrowing**, not isolated invention

## The Tool Layer Is Also Where Trust Starts to Matter

The runtime imports `ToolContext` from `xai-grok-shell`, while the workspace and permission crates provide the local authority boundary. So the flow seems to be:

```text
model/tool request
  → tool registry lookup
  → tool implementation
  → workspace / permission boundary
```

That is why the tool layer is such an important chapter. It is where capability becomes action.

## Key Takeaways

- Grok Build has a formal tool registry and dispatch layer
- the native tool surface is broad and opinionated
- the repo supports multiple tool dialects over similar capabilities
- Codex/OpenCode-derived surfaces are openly present in-tree
