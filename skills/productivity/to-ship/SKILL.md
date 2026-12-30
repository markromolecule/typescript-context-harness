---
name: to-ship
description: "Run the full 2-checkpoint delivery workflow by delegating through context, plan, execute, test, review, verify, and ship. Use for any feature or multi-file change. Do not use for read-only Q&A or explicit 1-line fixes."
compatibility: Requires skills/productivity/context/SKILL.md, skills/productivity/plan/SKILL.md, skills/productivity/execute/SKILL.md, and skills/productivity/ship/SKILL.md
tags: [to-ship, workflow, delivery, context, ship]
---

# End-to-End Delivery Wrapper (`to-ship`)

Launch the full 2-checkpoint delivery workflow from one entry trigger without bypassing any checkpoint, gate, or skill contract (`ADR-0018`..`ADR-0020`).

```text
Pre-Plan (Checkpoint 1 ⏸):  /to-ship -> /context (adaptive grill + ADRs) -> /plan -> Approve (⏸)
Post-Plan (Checkpoint 2 ⏸): /execute (Phases 01..N) -> /test -> /review -> /verify -> pre-ship -> Review Gate (⏸) -> /ship
```

## Role & Scope

- **Owner:** [`pm-agent`](../../../agents/pm-agent/AGENT.md). **Collaborators:** [`architect-agent`](../../../agents/architect-agent/AGENT.md), [`pr-agent`](../../../agents/pr-agent/AGENT.md).
- **Contract:** [`context/references/handoff.md`](../context/references/handoff.md).
- **Use when:** Starting any feature, architecture change, or multi-file edit. **Do not use for:** Read-only Q&A or standalone single-stage invocations.

## Workflow

1. **Discovery (`context`):** Pass the user request into [`context`](../context/SKILL.md) to detect New vs. Amend mode and scaffold `CONTEXT.md`. Run [`grill-with-docs`](../../engineering/grill-with-docs/SKILL.md) and [`adr`](../adr/SKILL.md) when unknowns or forks exist (`auto-clear` otherwise), then pass `pre-plan`.
2. **Plan & Checkpoint 1 (`⏸`):** Delegate to [`plan`](../plan/SKILL.md) to allocate `<type>/<NNN>-<slug>` and hook-safe phases (`TASK.md` + `01..N-*.md`). Stop for user approval, then stamp `approve-task.ts`.
3. **Execute, Test, Review & Verify:** Delegate to [`execute`](../execute/SKILL.md) (`pre-execute`, `resolve-context.ts --checklist`, per-phase commits), chaining [`test`](../../engineering/test/SKILL.md), [`review`](../../engineering/review/SKILL.md), [`verify`](../../engineering/verify/SKILL.md), and `check-gates.ts --gate pre-ship`.
4. **Checkpoint 2 (`⏸`) & Ship:** Pause with the Phase Commit table unless full auto-ship was opted in at Checkpoint 1. Delegate to [`ship`](../ship/SKILL.md) to open 1 grouped PR and watch CI to **Merge-Ready**.

## Output & Guards

- **Outputs:** Artifacts produced by each delegated stage ending in a Merge-Ready PR.
- **Guards:** Delegate without duplicating downstream rules. Never edit `main`, skip `⏸` gates, force-push, use `--no-verify`, auto-merge PRs, or auto-tag releases.
