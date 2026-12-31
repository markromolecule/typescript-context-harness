---
name: context
description: "Ground a feature request in verified repo evidence, run adaptive grilling and ADRs when needed, and produce a plan-ready CONTEXT.md. Use as Stage 1 of to-ship or standalone discovery. Do not use to write code or phase plans."
compatibility: Requires templates/CONTEXT-MAP.md and templates/CONTEXT.md
tags: [context, discovery, requirements, workflow, planning]
---

# Context Before Planning

Build a lean, evidence-backed `CONTEXT.md` as Stage 1 of [`to-ship`](../to-ship/SKILL.md) or standalone `/context`.

## Role & Scope

- **Owner:** [`pm-agent`](../../../agents/pm-agent/AGENT.md). **Collaborator:** [`architect-agent`](../../../agents/architect-agent/AGENT.md).
- **Consultants (only if touched):** [`ui-ux-agent`](../../../agents/ui-ux-agent/AGENT.md), [`db-agent`](../../../agents/db-agent/AGENT.md), [`devops-agent`](../../../agents/devops-agent/AGENT.md).
- **References:** [`references/discovery-readiness.md`](./references/discovery-readiness.md) (required sections & Ready Gate), [`references/handoff.md`](./references/handoff.md) (stage contract & payload).
- **Use when:** Scoping a feature, architecture change, or branch amendment. **Do not use for:** Code edits or file-by-file task plans.

## Workflow

1. **Detect mode and scaffold (`status: draft`, `grill_status: pending`):** Check `git symbolic-ref --quiet --short HEAD` and `docs/context/CONTEXT-MAP.md`:
   - **Amend Mode:** On an unmerged active task branch in `CONTEXT-MAP.md`, update the existing `CONTEXT.md` in place (`status: grilling`) for the delta unless the user asks for a new feature.
   - **New Mode:** On a base branch (`main`/`master`/`develop`), run `node <factory>/scripts/doc-path.ts context <slug>` to resolve `docs/context/YYYY-MM/<sunday>/<slug>/CONTEXT.md`, scaffold from [`templates/CONTEXT.md`](../../../templates/CONTEXT.md), and add a row to active-only `docs/context/CONTEXT-MAP.md` ([`templates/CONTEXT-MAP.md`](../../../templates/CONTEXT-MAP.md)).
2. **Ground with pointers:** Inspect only relevant codebase paths and record facts as `path:line` pointers (never paste files). List goal, actors, scope, non-goals, scenarios, and open unknowns.
3. **Run adaptive grill (`ADR-0018`):** If blocking unknowns or forks exist, hand off to [`grill-with-docs`](../../engineering/grill-with-docs/SKILL.md) (`⏸` stop-and-wait). If zero unknowns or forks exist, set `grill_status: auto-clear` (or `user-opted-out` on opt-out).
4. **Route forks to `adr` (`⏸`):** For any material architectural fork, invoke [`adr`](../adr/SKILL.md) (`status: proposed`) and wait for user approval (`status: accepted`). Link accepted ADRs in 1 line in `CONTEXT.md` and `CONTEXT-MAP.md`.
5. **Prune and pass `pre-plan`:** Audit against [`references/discovery-readiness.md`](./references/discovery-readiness.md), delete resolved Q&A logs, set `status: ready`, run `node <factory>/scripts/check-gates.ts --gate pre-plan --context <CONTEXT.md>`, and hand off to [`plan`](../plan/SKILL.md).

## Output & Guards

- **Outputs:** Active-only `docs/context/CONTEXT-MAP.md` (`<= 60` lines) and `docs/context/YYYY-MM/<sunday>/<slug>/CONTEXT.md` (`<= 120` lines).
- **Guards:** Never self-answer open unknowns, copy ADR bodies into `CONTEXT.md`, or include implementation task breakdowns.
