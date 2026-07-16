---
title: TUI, Headless Mode & ACP
description: "Grok Build exposes one runtime through several clients, but those clients differ in behavior, policy, and recovery assumptions in ways that matter."
---

This chapter matters because it answers a question that the repo keeps raising: **what exactly changes between the pager, headless mode, and ACP/editor integrations?**

The answer is more substantial than "one has a UI and the others do not."

## The pager is the richest interactive client

`xai-grok-pager/src/app/mod.rs` is interesting because it reads like a real client shell, not a rendering layer bolted onto the runtime.

The pager owns things like:

- action dispatch
- async effects
- session startup
- status blocks
- subagent views
- ACP notification routing
- interactive permission handling

That matters because the TUI is where the product can lean hardest on human-in-the-loop behavior.

The pager can:

- show evolving state
- surface permissions in real time
- route follow-ups
- expose subagent progress
- keep session continuity visible while the user stays attached

So the pager is the highest-bandwidth collaboration surface.

## Headless is built for bounded automation

`headless.rs` tells a very different story.

Its options reveal a surface optimized for:

- non-interactive invocation
- structured output
- tool filtering
- explicit permission rules
- self-verification
- best-of-N runs
- background-task waiting
- resume/fork behavior for scripted flows

The startup hints make the goal even clearer:

- `nonInteractive`
- `skipGitStatus`
- `skipProjectLayout`

This is the behavior of a surface trying to start fast, do the job, and return something machine-consumable.

So headless is not "pager minus drawing." It is the product’s automation-facing API in CLI form.

## The biggest difference is where the human is expected to sit

The TUI assumes the human is present during execution.

That supports:

- softer defaults in some places
- interactive permission requests
- visible progress and follow-up handling
- richer situational context gathering

Headless assumes the human may be absent, or that the invocation is embedded inside another system.

That pushes the design toward:

- stronger explicit permission controls
- output schemas
- turn limits
- automation-friendly startup
- clearer completion semantics

So the surfaces differ partly because the **human supervision model** differs.

## ACP is about session continuity across an external host

ACP matters because it is the bridge from Grok Build into editors and other clients that want a live agent session without implementing the whole runtime themselves.

The reconnect logic from `main.rs` and the ACP handling in the pager together show the shape of this integration:

- the external client initializes once
- sessions are opened or loaded over ACP
- permission requests can be routed for client handling
- state is cached so a leader reconnect can replay the ACP session
- the external host gets a `leader_reconnected` signal when state has been rebuilt

That is a deeper integration story than "spawn a CLI from an editor."

ACP clients are effectively attaching to an already opinionated runtime with its own permissions, tools, session model, and continuity semantics.

## Permissions are one of the clearest points of divergence

A good way to understand the surfaces is to ask: who is expected to approve risky actions?

- In the pager, the product can interrupt and ask.
- In headless, the user may have predeclared permissions or chosen a mode like yolo/bypass.
- In ACP/editor use, permission requests may need to cross the bridge back to the host and then into the human’s UI.

That makes permissions part of the client contract, not just a runtime afterthought.

This is why the comment about TUI-only permission soft-defaults matters so much. The team is explicitly protecting surface-specific expectations.

## Surface differences also shape what context is worth gathering

Another subtle distinction is startup context.

The pager can justify more situational setup because the user is already inside a session. Headless, by contrast, deliberately skips some setup work and offers flags that constrain the run tightly.

That implies different tradeoffs:

- the pager can optimize for conversational continuity and steerability
- headless can optimize for deterministic automation and fast startup
- ACP can optimize for editor/session continuity and recoverability across process boundaries

Those are three different products sitting on top of one runtime core.

## Leader mode makes these clients composable

Once leader mode enters the picture, these surfaces become even more interesting.

Because the leader owns the shared workspace/resource side, multiple clients can attach to the same underlying runtime world:

- a pager session
- an ACP/editor session
- workspace control commands
- possibly reconnecting clients after transient failure

That architecture makes the client surfaces feel more like views and control channels over a shared system, rather than isolated programs that happen to share code.

## The practical reading

The cleanest practical summary is this:

- the pager is the collaborative, supervision-heavy surface
- headless is the automation and scripting surface
- ACP is the embedding surface for external hosts like editors
- leader mode is the continuity layer that lets these surfaces share a runtime world

That is much more interesting than a list of modes.

## Key Takeaways

- the pager is a real interactive client with deep involvement in permissions, follow-ups, subagents, and session state
- headless is designed as a bounded automation surface, with explicit controls for prompt shaping, permissions, output, and completion behavior
- ACP is a serious session bridge with reconnect and permission-routing implications
- the differences between surfaces track differences in supervision, recovery, and product intent
- leader mode is what makes these surfaces feel like clients over one runtime rather than separate standalone tools
