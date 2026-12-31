---
name: plan
description: "Turn a ready CONTEXT.md into an isolated task branch and hook-safe phased plan (TASK.md and 01..N-*.md) for Checkpoint 1 approval. Use after pre-plan passes. Do not write production code during planning."
compatibility: Requires templates/TASK.md, templates/PHASE.md, and skills/productivity/plan/references/branching.md
tags: [plan, tasks, branching, workflow, phasing]
---

# Phased Implementation Planning

Convert a `ready` `CONTEXT.md` into an isolated task branch and hook-safe phase files under `docs/tasks/` for **Checkpoint 1 (`⏸`)** approval without editing production code.

## Role & Scope

- **Owner:** [`architect-agent`](../../../agents/architect-agent/AGENT.md). **Collaborator:** [`pm-agent`](../../../agents/pm-agent/AGENT.md).
- **References & Templates:** [`references/branching.md`](./references/branching.md), [`templates/TASK.md`](../../../templates/TASK.md), [`templates/PHASE.md`](../../../templates/PHASE.md).
- **Use when:** `CONTEXT.md` is `status: ready` with `grill_status !== pending`. **Do not use for:** Ungrilled briefs or writing production code.

## Workflow

1. **Verify `pre-plan` gate:** Read `docs/context/CONTEXT-MAP.md` and `CONTEXT.md`. Run `node <factory>/scripts/check-gates.ts --gate pre-plan --context <CONTEXT.md>` and abort on failure. If `status !== ready` or `grill_status === pending`, invoke [`context`](../context/SKILL.md) first.
2. **Allocate or reuse branch:** Apply [`references/branching.md`](./references/branching.md) (Amend Mode on active unmerged `task_branch`, or New Branch Mode from a clean base branch). Record `target_branch`, `task_branch`, and `base_commit`.
3. **Allocate bucket path & slice phases (`ADR-0017`, `ADR-0023`):** Run `node <factory>/scripts/doc-path.ts task <slug> --context <CONTEXT.md>` to resolve the next 3-digit `<task#>` and `docs/tasks/YYYY-MM/<sunday>/<NNN>-<slug>/` path (Sunday-start week). Partition work into small vertical phases (`01-<desc>.md`..`N-<desc>.md`) where each phase keeps typecheck, validators, and pre-commit hooks green.
4. **Resolve rules and write plan files:** Run `node <factory>/scripts/resolve-context.ts --layers <csv> --checklist` (or `--files <csv> --checklist`) and list every matched domain rule and `type-safety.md` in each phase's `Applicable Rules & Principles`. Write `TASK.md` (`<= 70` lines) with exact relative `context_brief` and ADR links, write phase files (preserving `done` phases in Amend Mode), and sync `CONTEXT-MAP.md`.
5. **Checkpoint 1 (`⏸`) & stamp receipt:** Show branch, task folder, and the Phase Table (`Phase | File | Goal | Depends On | Verification`), then wait for user approval (Default Checkpoint 2 gate vs. explicit auto-ship). After approval, run `node <factory>/scripts/approve-task.ts --task <TASK.md>` before launching [`execute`](../execute/SKILL.md).

## Output & Guards

- **Outputs:** Isolated `<type>/<NNN>-<slug>` branch, `TASK.md` (`<= 70` lines), `01..N-*.md`, and stamped `approved_plan_hash` after approval.
- **Guards:** Zero production code edits during planning, zero copied `CONTEXT.md` or ADR prose, and zero unapproved starts into `execute`.
