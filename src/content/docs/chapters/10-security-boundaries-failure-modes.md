---
title: Security Boundaries & Failure Modes
description: "Grok Build’s security story lives in the composition of permission policy, folder trust, sandboxing, and upload behavior rather than in any one visible gate."
---

A security chapter is only useful if it identifies where the real enforcement boundaries are and where those boundaries can drift apart.

That is the right way to read Grok Build.

## The repo splits security-relevant authority across several layers on purpose

The source separates at least four important layers:

- **permission policy** — whether an action should be allowed, denied, or escalated
- **folder trust** — whether a working directory is considered trusted and which config scope is activated
- **sandbox/runtime constraints** — what the process can actually do when it runs
- **upload/trace behavior** — what data and artifacts can leave the local environment

That separation is healthy because each layer solves a different problem. It also creates the main audit challenge: the real behavior emerges from their composition.

## Permission logic is only as good as its action classification

The permission subsystem includes rule parsing, resolution, prompting, policy compilation, and shell-command handling.

That matters because an approval system only protects the user if the classified action matches the executed action closely enough.

This is why the presence of shell-command splitting is such a high-signal detail. Shells can hide complexity behind chaining, quoting, subshells, and expansions. A mature permission engine needs to reason about that structure or its guarantees become fuzzy.

So one of the most important questions in this repo is not merely "are there permission prompts?" It is "how precisely does the system model the action it is about to allow?"

## Folder trust changes the effective environment

Folder trust matters because it is not simply a UX preference. It appears to influence which repo config, MCP project scope, and local behavior become active.

That means trust transitions are security-sensitive in two directions:

- granting trust can expand the effective operating environment
- revoking trust needs to invalidate stale assumptions in long-lived sessions

The comments about stale-untrust bugs are therefore a very good sign. They show the authors understand that trust state has to be refreshed from durable truth, not merely cached in memory and hoped for.

## Sandboxing constrains execution after policy says yes

The sandbox layer matters because policy approval and actual execution are separate concerns.

A permission engine may decide a command is acceptable. The sandbox then determines:

- which filesystem/network capabilities the process really gets
- whether child network access is restricted
- whether specific profiles imply auto-allow behavior for some flows
- how violations are logged and surfaced

That is important because product trust usually depends on both stages:

1. correct decision about what should happen
2. correct enforcement of what can happen

If those diverge, user expectations break.

## Upload paths are part of the security boundary, not a separate concern

A lot of audits focus heavily on local execution and underweight outbound state movement.

That would be a mistake here.

The upload tracing code distinguishes methods, failures, session-state uploads, metadata uploads, and sandbox telemetry. That means the runtime has deliberate pathways for local/session-derived data to leave the machine or the sandbox boundary.

So the security question expands to include:

- what is collected
- what is eligible for upload
- what triggers outbound transfer
- what happens on failure or retry
- how much of this is surface-dependent or policy-dependent

This is exactly where many real-world product surprises happen.

## The sharp edges are mostly boundary problems

The reason this chapter exists is that the most interesting failures are unlikely to be inside one neat function called `is_secure()`.

They are more likely to happen where layers meet:

- permission classification versus actual shell behavior
- trust revocation versus cached session state
- sandbox profile expectations versus real child-process capabilities
- upload eligibility versus user mental model of what stayed local
- remote-managed defaults versus local-surface expectations

That is the real audit map.

## Headless, pager, and ACP likely shift the risk envelope

Another reason to care about composition is that the client surface changes supervision.

- the pager has an attached human and interactive affordances
- headless is more likely to run under predeclared policy and automation constraints
- ACP/editor integrations may push prompts and approvals across another host boundary

That means the same runtime subsystems can produce different practical risk depending on where the request originates and how much real-time human oversight exists.

A system like this needs its defaults and boundaries to stay coherent across those surfaces.

## What I would audit next

If I were continuing the analysis, I would spend serious time on:

1. how shell actions are parsed, classified, and matched against policy
2. how trust grants and revocations propagate into already-running sessions
3. which artifacts the upload layer can send and which policy gates apply
4. how sandbox profiles differ in practice, especially around child network access
5. where remote-managed settings can shift behavior differently across pager, headless, and ACP surfaces

Those are the places where implementation detail most directly determines user trust.

## The real security story

The cleanest summary is this:

Grok Build’s security story is not a single gate. It is a composed system where policy, trust, execution constraints, and outbound data paths all have to align.

That is a stronger architecture than pure UI confirmation, but it also raises the bar for getting the seams right.

## Key Takeaways

- the main security-relevant layers are permission policy, folder trust, sandbox/runtime constraints, and upload behavior
- the most important audit question is how accurately those layers compose around real actions and real data flow
- shell classification, trust transitions, and upload eligibility are especially high-signal areas
- client surface differences matter because they change supervision and therefore the effective risk envelope
- the most likely surprises live at boundary joins rather than inside any one subsystem
