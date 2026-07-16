---
title: Prompting & Context Assembly
description: "Prompt assembly in Grok Build appears to be a negotiated envelope of model choice, tool surface, memory, code-nav, and surface-specific rules."
---

This chapter is where the repo starts to answer the question John actually asked: **what do the prompts seem to look like, and what is getting stuffed into them?**

The source does not hand us one neat `system_prompt.txt`, which is actually informative. It suggests Grok Build builds prompts as a runtime product, not a static asset.

## The system prompt is parameterized from the outside

Two details matter immediately.

First, ACP session creation supports metadata fields for:

- extra `rules` appended to the system prompt
- `systemPromptOverride` as a full replacement
- `agentProfile` selection

Second, headless initialization explicitly passes `rules` and `systemPromptOverride` in `build_headless_init_request(...)`.

That means the prompt envelope is meant to be configurable by the invoking surface. The system prompt is not a monolith. It is something the runtime can:

- extend
- replace
- specialize by profile
- vary by client surface

That is already more dynamic than the usual harness story.

## Headless mode gives us the clearest view of prompt shaping

`headless.rs` is useful here because `HeadlessOptions` exposes many of the knobs that must feed into prompt construction or its surrounding execution contract:

- `rules`
- `system_prompt_override`
- `model`
- `reasoning_effort`
- `cli_tools`
- `cli_disallowed_tools`
- `json_schema`
- `max_turns`
- `self_verify`
- `best_of_n`
- `allow_rules` / `deny_rules`

That list tells you the effective prompt is probably not just "task text plus a fixed preamble."

It is more like:

- a selected agent/profile
- a selected model and reasoning mode
- a selected tool dialect
- a permission envelope
- optional output constraints
- optional extra rules or full prompt replacement

So when someone asks "what do the prompts look like?" a better answer is: **they look like a rendered policy-and-capability envelope around the task.**

## Tool definitions are part of context, not a side channel

The repo explicitly estimates tool-definition token cost through helpers like `estimate_tool_definition_tokens`.

That sounds minor, but it is a big conceptual clue.

It means Grok Build is aware that tools compete with everything else for space:

- system instructions
- user task
- retrieved memory
- code snippets
- prior transcript
- hidden reasoning budget

So prompt assembly likely has to make real tradeoffs.

A broader tool surface gives the model more verbs but also makes the preamble heavier. A concise tool surface may buy room for more repository context or more transcript history.

That is the kind of design pressure that explains why multiple tool dialects exist in the first place.

## Code graph support suggests retrieval is structural, not purely lexical

`xai-codebase-graph` matters here because it implies that repository context is not assembled entirely through grep and raw file stuffing.

The crate advertises high-performance code graph generation, and the surrounding workspace code manages those indexes for navigation features.

Why does that matter for prompts?

Because a code graph changes what the harness can retrieve:

- symbol definitions
- references
- scoped relationships
- likely relevant files around a symbol or call path

That is a much better substrate for building precise coding context than throwing a few pathname matches into the model and hoping.

If Grok Build is actually using that structure well, the prompt can be built around **semantic neighborhoods in code**, not just text matches.

## Memory looks like retrieval infrastructure, not diary append

The memory subsystem is also more substantial than the casual word "memory" suggests.

The modules include embeddings, indexing, query expansion, search, storage, and a watcher.

That implies a pipeline roughly like this:

1. store markdown-ish memory artifacts
2. index them
3. expand or normalize queries
4. retrieve candidate entries
5. feed selected material into the model context

So memory in this repo seems closer to a retrievable knowledge layer than to simple transcript persistence.

That matters because it means the prompt can pull from:

- current session state
- prior session artifacts
- curated memory
- code graph context
- tool definitions
- execution-surface-specific rules

At that point the prompt is really a **composed workspace state**, not just chat history.

## Surface-specific startup hints reveal prompt-adjacent priorities

The headless startup hints are especially revealing:

- `nonInteractive: true`
- `skipGitStatus: true`
- `skipProjectLayout: true`

Those are not literally prompt text, but they shape what context gathering is considered worth doing.

In other words, different surfaces likely produce different prompt neighborhoods:

- the pager can afford richer situational context because it assumes an interactive user
- headless prefers tighter startup, fewer niceties, and a more task-bounded envelope
- ACP/editor clients likely care about preserving session and tool continuity more than about reintroducing the entire project each time

That is why I think prompt assembly is inseparable from client surface in this codebase.

## The most likely prompt shape

Based on the source, the most plausible mental model is something like this:

1. choose agent/profile
2. choose model and reasoning mode
3. choose or filter a tool surface
4. apply client-surface defaults and permission behavior
5. optionally append custom rules or replace the system prompt
6. gather session state, transcript, and maybe memory retrieval
7. gather code context through file reads and possibly code-graph support
8. impose output constraints such as JSON schema or max turns

That is a much richer assembly process than the standard "system + user + tools" diagram people carry around.

## Why this matters

The reason I care about this chapter is that a lot of the repo’s distinctive behavior probably emerges here.

If Grok Build feels different in practice, it may be because it is combining:

- a particular tool language
- a particular amount of prompt overhead
- a particular retrieval substrate
- a particular permission envelope
- a particular execution surface

Those are prompt-engineering decisions in the deepest sense: they shape the action world the model wakes up inside.

## Key Takeaways

- the prompt system appears to be dynamically rendered, not hard-coded as one static preamble
- client surfaces can append rules or fully override the system prompt
- model choice, tool surface, permissions, output constraints, memory, and code context all appear to feed into the effective prompt envelope
- tool definitions are treated as first-class prompt-budget consumers
- the combination of memory retrieval and code-graph support suggests Grok Build is aiming for structured context assembly rather than simple transcript stuffing
