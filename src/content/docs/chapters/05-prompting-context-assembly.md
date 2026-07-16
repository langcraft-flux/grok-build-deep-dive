---
title: Prompting & Context Assembly
description: How model choice, tool surface, memory, and code-nav seem to be assembled into runtime context.
---

The repo does not centralize “the prompt” in one cute file. Context assembly is spread across several crates, which is exactly what you would expect in a mature harness.

## Model Context Is Actively Managed

`xai-grok-shell/src/agent/models.rs` defines a dedicated `ModelsManager`:

```rust
pub struct ModelsManager
```

The surrounding API makes its responsibilities clear:

- `available()`
- `current_model_id()` / `set_current_model_id()`
- `current_reasoning_effort()`
- `model_supports_reasoning_effort()`
- `model_supports_backend_search()`
- `task_model_error(...)`

That means model context is not just a string flag. The runtime tracks:

- which models exist in the current catalog
- what reasoning controls they support
- whether backend search is available
- whether a requested task/model combination is invalid

## Tool Definitions Contribute to Prompt Cost

`xai-chat-state/src/lib.rs` exports token-estimation helpers including:

```rust
estimate_system_message_tokens
estimate_tool_definition_tokens
estimate_tool_definitions_tokens
```

That is a quietly important clue. The harness is explicitly aware that **tool definitions are part of prompt budget**, not an invisible side channel.

So prompt assembly likely involves choosing not just *which model*, but also *which tool surface* can fit and makes sense.

## Code Navigation Is a Real Context Substrate

`xai-codebase-graph` describes itself very directly:

```rust
//! High-performance code graph generation using tree-sitter queries.
```

It exports:

```rust
pub mod index_manager;
pub mod navigation;
pub mod scope_graph;
pub mod types;
```

and key types such as:

```rust
ScopeGraphIndex
Symbol
build_scope_graph
extract_symbols_fast
```

This is a strong sign that Grok Build is not relying only on raw grep-style retrieval. It has a structured code-navigation substrate available for context building and navigation.

## Memory Is a Separate Context Layer

`xai-grok-memory` also describes itself plainly:

```rust
//! markdown-based memory storage layer
//! stored under `~/.grok/memory/`
//! gated behind `--experimental-memory`
```

And it exports subsystems like:

```rust
pub mod embedding;
pub mod index;
pub mod query_expansion;
pub mod search;
pub mod storage;
pub mod watcher;
```

That suggests memory context, when enabled, is not just appending a text file. It looks like a searchable embedding/index pipeline.

## Prompt Assembly Appears To Be Mode-Sensitive

There are signs throughout the startup and headless code that context differs by surface.

For example, `headless.rs` separately parses:

- allow rules
- deny rules
- permission mode
- JSON schema output constraints
- background waiting behavior

And `run_single_turn(...)` passes a dedicated `HeadlessOptions` structure instead of reusing the TUI path wholesale.

That strongly suggests Grok Build does **not** assemble one universal prompt/runtime envelope for every surface.

## The Best Mental Model

A good working model is:

```text
context assembly
  = model capabilities
  + selected tool surface
  + session/chat state
  + optional memory retrieval
  + code-nav / codebase graph context
  + mode-specific constraints (TUI vs headless vs ACP)
```

That matches what the crate structure is hinting at.

## Key Takeaways

- model choice and reasoning settings are managed explicitly, not implicitly
- tool definitions are treated as real prompt-budget consumers
- code navigation has its own structured substrate via `xai-codebase-graph`
- memory is a separate indexed context layer, not just transcript persistence
- context assembly appears to differ by execution surface
