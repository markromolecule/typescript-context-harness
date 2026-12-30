---
name: to-ship
description: "Single entry wrapper triggering the end-to-end 2-checkpoint delivery workflow from discovery through verified PR shipping by delegating to context, plan, execute, test, review, and ship (/to-ship, [TO-SHIP])."
compatibility: Requires skills/productivity/context/SKILL.md, skills/productivity/plan/SKILL.md, skills/productivity/execute/SKILL.md, and skills/productivity/ship/SKILL.md
tags: [to-ship, workflow, context, plan, execute, ship, delivery]
---

# End-to-End Delivery Wrapper (`to-ship`)

Launch the full 2-checkpoint delivery workflow from a single entry trigger without bypassing any checkpoint, mechanical gate, or modular skill contract (`ADR-0018`, `ADR-0019`).

```text
Pre-Plan (Checkpoint 1 ⏸):  /to-ship ──► /context (adaptive grill + ADRs if forks) ──► /plan (branch + phases) ──► Approve Context & Plan (⏸)
Post-Plan (Checkpoint 2 ⏸): /execute (Phase 01..N: rules checklist + atomic commit each) ──► /test ──► /review (check-rules) ──► /verify (API/browser/prod) ──► pre-ship gate ──► Pre-PR Review Gate (⏸ default) ──► /ship (pr-agent → Merge-Ready)
```

## Agent Role Ownership

- **Primary Owner:** [`pm-agent`](../../../agents/pm-agent/AGENT.md) (entry routing, context discovery, Checkpoint 1 alignment).
- **Collaborators:** [`architect-agent`](../../../agents/architect-agent/AGENT.md) (adaptive grilling, ADRs, planning, phased execution, testing, and rule review), [`pr-agent`](../../../agents/pr-agent/AGENT.md) (`CHANGELOG.md`, `pre-ship` gate, grouped PR, CI/review loop to Merge-Ready).

## Procedure (Thin Wrapper: Delegate, Never Duplicate)

1. **Enter Stage 1 via [`context`](../context/SKILL.md):**
   - Pass the user's request verbatim into [`context`](../context/SKILL.md) to detect New vs. Amend mode and scaffold `CONTEXT.md` grounded in `path:line` evidence.
   - Follow [`context/references/handoff.md`](../context/references/handoff.md) for all stage transitions, token budgets, and stop-and-wait (`⏸`) rules.
2. **Pre-Plan to Checkpoint 1 (`⏸`):**
   - Run [`grill-with-docs`](../../engineering/grill-with-docs/SKILL.md) and [`adr`](../adr/SKILL.md) whenever blocking unknowns or architectural forks exist (or record `grill_status: auto-clear` when clear with zero forks).
   - Run `check-gates.ts --gate pre-plan`, then delegate to [`plan`](../plan/SKILL.md) to create the isolated task branch and hook-safe phases (`TASK.md` + `01..N-*.md`).
   - **Stop at Checkpoint 1 (`⏸`)** for user approval, then stamp `approved_plan_hash` via `approve-task.ts`.
3. **Post-Plan to Checkpoint 2 (`⏸`) & Merge-Ready:**
   - Delegate to [`execute`](../execute/SKILL.md) (`pre-execute` gate, `resolve-context.ts --checklist`, per-phase atomic commits), chaining [`test`](../../engineering/test/SKILL.md), [`review`](../../engineering/review/SKILL.md) (`check-rules.ts`), [`verify`](../../engineering/verify/SKILL.md) (pre-gated API/browser/prod checks), and `check-gates.ts --gate pre-ship`.
   - **Stop at Checkpoint 2 (`⏸` Pre-PR Review Gate)** with the Phase Commit table unless full auto-ship was opted in at Checkpoint 1.
   - Delegate to [`ship`](../ship/SKILL.md) (`pr-agent`) to update `CHANGELOG.md`, archive `CONTEXT.md`, push `task_branch`, open 1 grouped PR, and watch CI to **Merge-Ready** (never auto-merge or auto-tag).

## Quality Gates

- This skill is strictly a wrapper; never duplicate rule prose from downstream skills or skip any `⏸` gate.
- Every downstream skill (`/context`, `/plan`, `/execute`, `/test`, `/review`, `/verify`, `/ship`) stays independently callable.
- Never edit `main`, force-push, use `--no-verify`, auto-merge PRs, or push release tags automatically.
