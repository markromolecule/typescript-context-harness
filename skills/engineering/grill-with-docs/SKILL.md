---
name: grill-with-docs
description: "Interview the user on open unknowns in CONTEXT.md one branch at a time, record confirmed decisions, and route architectural forks to adr. Use when CONTEXT.md has blocking unknowns. Do not use when scope is already clear with zero forks."
compatibility: Requires templates/GLOSSARY.md
tags: [grill, discovery, context, adr, requirements]
---

# Grill with Docs

Resolve blocking unknowns in `CONTEXT.md` through focused stop-and-wait questions and write confirmed decisions into durable docs.

## Role & Scope

- **Owner:** [`architect-agent`](../../../agents/architect-agent/AGENT.md). **Collaborator:** [`pm-agent`](../../../agents/pm-agent/AGENT.md).
- **Consultants (only if touched):** [`ui-ux-agent`](../../../agents/ui-ux-agent/AGENT.md), [`db-agent`](../../../agents/db-agent/AGENT.md), [`devops-agent`](../../../agents/devops-agent/AGENT.md).
- **Use when:** `CONTEXT.md` has blocking unknowns, unclear boundaries, or an architectural fork (`ADR-0018`).
- **Skip when:** Request is unambiguous with zero unknowns or forks; return `grill_status: auto-clear` to [`context`](../../productivity/context/SKILL.md).

## Workflow

1. **Ground first:** Read `docs/context/CONTEXT-MAP.md` and `CONTEXT.md` (run [`context`](../../productivity/context/SKILL.md) first if missing). Set `status: grilling`. Check the codebase for facts before asking.
2. **Rank branches:** Order open unknowns by blast radius: scope and actors, data and contracts, failure recovery, then edge cases.
3. **Ask one branch (`⏸` stop):** Ask 1 to 3 concise questions with a recommended default. End your turn and wait for the reply. Never answer your own questions.
4. **Route forks to `adr` (`⏸` stop):** For hard-to-reverse choices (storage, API contract, auth, state, external dependency), invoke [`adr`](../../productivity/adr/SKILL.md) to write `status: proposed` and wait for approval.
5. **Update docs as answers land:** Record confirmed decisions in `CONTEXT.md`. Create `docs/glossary.md` from [`templates/GLOSSARY.md`](../../../templates/GLOSSARY.md) only if domain terms risk misreading.
6. **Prune and return:** Delete resolved rows from `Open Unknowns` without pasting raw Q&A logs. Set `grill_status: completed` and hand back to [`context`](../../productivity/context/SKILL.md).

## Output & Guards

- **Outputs:** Updated `CONTEXT.md` (`grill_status: completed` or `auto-clear`), optional `docs/glossary.md`, and 1-line links to any accepted ADRs.
- **Guards:** Never fabricate user decisions, skip `⏸` turns, duplicate ADR bodies in `CONTEXT.md`, or create empty supporting files.
