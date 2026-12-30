---
name: execute
description: "Run an approved TASK.md from Phase 01 to N with one atomic commit per phase, then chain test, review, verify, and pre-ship before Checkpoint 2. Use after approve-task.ts stamps TASK.md. Do not run on main or unapproved plans."
compatibility: Requires rules/global/git-commit.md, skills/productivity/plan/references/branching.md, and skills/productivity/ship/SKILL.md
tags: [execute, delivery, commits, workflow, verification]
---

# Autonomous Phased Execution

Execute an approved `TASK.md` from Phase 01 through Phase N with one atomic Conventional Commit per phase, then chain `test`, `review`, `verify`, and `pre-ship`.

## Role & Scope

- **Owner:** [`architect-agent`](../../../agents/architect-agent/AGENT.md).
- **Consultants (only if touched):** [`ui-ux-agent`](../../../agents/ui-ux-agent/AGENT.md), [`db-agent`](../../../agents/db-agent/AGENT.md), [`devops-agent`](../../../agents/devops-agent/AGENT.md).
- **Downstream Chain:** [`branching.md`](../plan/references/branching.md), [`test`](../../engineering/test/SKILL.md), [`review`](../../engineering/review/SKILL.md), [`verify`](../../engineering/verify/SKILL.md), [`ship`](../ship/SKILL.md).
- **Use when:** `TASK.md` is approved at Checkpoint 1 (`approve-task.ts`). **Do not use:** On `main`, unapproved plans, or failing `pre-execute`.

## Workflow

1. **Pass entry guardrails:** Run `node <factory>/scripts/check-gates.ts --gate pre-execute --task <TASK.md>` and confirm `git symbolic-ref --quiet --short HEAD` matches `task_branch`. Abort on failure. If planning docs are uncommitted, stage only them into one `docs(plan): ...` commit first.
2. **Execute Phases `01..N` continuously:** For each phase not marked `done`:
   - Run `node <factory>/scripts/resolve-context.ts --files <in-scope-csv> --checklist` (plus linked ADRs and `DESIGN.md` if UI touched) before coding.
   - Edit only declared `In Scope` files and run the phase's exact `Verification` commands.
   - Mark phase `done` in `0k-*.md` and `TASK.md`, stage only phase files, and commit per [`rules/global/git-commit.md`](../../../rules/global/git-commit.md) (zero `--no-verify`).
3. **Diagnose failures (`<= 3` attempts):** Write a 4-line Root-Cause Brief before patching any failure (never apply blind symptom patches). Stop and escalate if a check fails 3 times, a new ADR fork or spec gap appears, or dirty files conflict with scope.
4. **Run post-phase verification:** Chain [`test`](../../engineering/test/SKILL.md) (commit `test(...)` if changed), [`review`](../../engineering/review/SKILL.md) (`check-rules.ts`, commit `fix(...)` if changed), and [`verify`](../../engineering/verify/SKILL.md) (API/browser/prod probes).
5. **Pre-ship gate & Checkpoint 2 (`⏸`):** Run `node <factory>/scripts/check-gates.ts --gate pre-ship --task <TASK.md>`. Pause and show the Phase Commit table (`git log --reverse <base_commit>..HEAD`) before [`ship`](../ship/SKILL.md) unless full auto-ship was opted in at Checkpoint 1.

## Output & Guards

- **Outputs:** One verified Conventional Commit per phase (`01..N`), post-phase verification summary, and Phase Commit table.
- **Guards:** Never touch `main`, stage unrelated edits, commit secrets, skip `pre-execute`/`pre-ship`, or bypass Checkpoint 2 without opt-in.
