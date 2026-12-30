---
name: plan
description: Turn a ready, grilled CONTEXT.md handoff into an isolated Git task branch and a structured, phased implementation plan under docs/tasks/ using TASK.md and PHASE.md templates without writing production code (/plan, [PLAN]).
compatibility: Requires templates/TASK.md, templates/PHASE.md, and skills/productivity/plan/references/branching.md
---

# Phased Implementation Planning

Convert a `ready` context brief (`grill_status: completed | auto-clear | user-opted-out`) into an isolated Git branch and phased task files under `docs/tasks/` for **Checkpoint 1** user approval. **Do not write production code during planning.**

## Agent Role Ownership

- **Primary Owner:** [`architect-agent`](../../../agents/architect-agent/AGENT.md) (phase decomposition, module boundaries, rules/principles alignment, verification steps).
- **Collaborator:** [`pm-agent`](../../../agents/pm-agent/AGENT.md) (verifies phases trace cleanly back to `CONTEXT.md` scope and non-goals).

## Output Structure

Determine the next 3-digit `<task#>` by scanning `docs/tasks/` (`001`, `002`, ...):

```text
docs/tasks/<task#>-<feature-name>-<YYYY-MM-DD>/
├── TASK.md              # Master plan from templates/TASK.md
├── 01-<desc>.md         # Phase 1 from templates/PHASE.md
└── 02-<desc>.md         # Phase 2 from templates/PHASE.md
```

## Procedure

### 1. Consume & Verify `context` Handoff (Hard Guardrail)

- Read `docs/context/CONTEXT-MAP.md` and the feature's `docs/context/<feature>-<date>/CONTEXT.md`.
- **Mechanical gate:** Run `node <factory>/scripts/check-gates.ts --gate pre-plan --context <CONTEXT.md>` and abort immediately on non-zero exit.
- **Refuse to branch or plan** unless BOTH conditions hold:
  1. `status: ready`, **and**
  2. `grill_status` is `completed`, `auto-clear`, or `user-opted-out` (never `pending`).
- If `CONTEXT.md` is missing, not `ready`, or has `grill_status: pending`, stop and invoke [`context`](../context/SKILL.md) or `grill-with-docs` first. Never plan from ungrilled assumptions.
- Open linked `docs/adr/ADR-NNNN-*.md` (must be `status: accepted`) and `docs/glossary.md` only for boundaries relevant to the phases.

### 2. Allocate or Reuse the Task Branch

- Follow [`references/branching.md`](./references/branching.md) to choose **Amend / Re-plan Mode** vs. **New Branch Mode**:
  - **Amend / Re-plan Mode:** If `CONTEXT.md` already maps to an unmerged `task_branch` in `CONTEXT-MAP.md` (or `HEAD` matches it), stay on `task_branch`. Preserve `target_branch`, `base_commit`, and `<task#>` without creating a new branch.
  - **New Branch Mode:** Verify a clean working tree on a base branch (`main`/`master`/`develop`), capture `target_branch` and `base_commit`, increment `<task#>`, and run `git checkout -b <type>/<task#>-<feature-slug>`. If `HEAD` is on an already-merged or unrelated feature branch, stop and warn per `branching.md` instead of nesting branches.
- Push upstream (`git push -u origin <task_branch>`) only when authorized by the user.

### 3. Break Work into Sequential, Independently Committable Phases

- Partition the feature into small, independently verifiable phases ordered by dependency (e.g., `01-schema-and-types`, `02-data-and-service`, `03-controller-and-routes`, `04-ui-and-integration`).
- **Hook-safe slicing (`ADR-0017`):** Every phase MUST keep typecheck, validators, and pre-commit hooks green on its own so `execute` commits atomically without `--no-verify`.
- Run `node <factory>/scripts/resolve-context.ts --layers <csv> --checklist` (or `--files <csv> --checklist`) to read concrete rule checks before finalizing phase boundaries. List every matched domain rule and `type-safety.md` inside each phase's `Applicable Rules & Principles` (`pre-execute` verifies this).
- Keep each phase focused on one vertical slice or boundary with explicit `In Scope` / `Out of Scope` paths and exact verification commands.

### 4. Write or Amend `TASK.md`, Phase Files & Sync `CONTEXT-MAP.md`

- **New Mode:** Create `docs/tasks/<task#>-<feature-name>-<YYYY-MM-DD>/TASK.md` from [`templates/TASK.md`](../../../templates/TASK.md) (target ≤ 70 lines) and phase files `01-<desc>.md`, `02-<desc>.md`, etc. from [`templates/PHASE.md`](../../../templates/PHASE.md).
- **Amend / Re-plan Mode:** Update the existing `TASK.md` in place; keep already `done` phase files untouched as historical record, and revise or append remaining phase files (`0k-<desc>.md`).
- Update the feature's row in `docs/context/CONTEXT-MAP.md` with the `TASK.md` link and `task_branch`.
- Link to `CONTEXT.md` and accepted ADRs rather than copying requirements or ADR rationale.

### 5. Checkpoint 1 Approval (`⏸`) & Stamp Receipt

- Show the concise `CONTEXT.md` goal/scope summary (when combined with `auto-clear`), branch name, task folder, and phase table (`Phase | File | Goal | Depends On | Verification`).
- **Stop and wait for explicit user approval** before execution starts. Offer two modes:
  1. **Default (Checkpoint 2 Pre-PR Review Gate, `ADR-0018`):** `execute` commits each phase (`01 → N`), runs `test`, `review` (`check-rules.ts`), and `pre-ship` gate, then pauses (`⏸`) with the Phase Commit table before `ship`.
  2. **Explicit Full Auto-Ship:** Opt in at Checkpoint 1 to chain straight through `ship` to Merge-Ready (never `main`, never force-push, never auto-merge, never auto-tag).
- Once approved, run `node <factory>/scripts/approve-task.ts --task <TASK.md>` to stamp `approved_plan_hash` (and `approval_hmac` when `CONTEXT_FACTORY_APPROVAL_SECRET` is configured) before launching `execute`.

## Quality Gates

- `CONTEXT.md` verified as `status: ready` with `grill_status !== pending` and all linked ADRs `accepted`.
- Isolated `task_branch` is created and recorded in `TASK.md` and every phase file.
- Every phase has clear file boundaries, governing rules/principles, and runnable verification commands.
- Zero duplicated prose from `CONTEXT.md` or `docs/adr/` (pointers only); no production code modified.
- **No-Echo discipline:** Emit only the branch summary, phase table, and approval prompt without restating loaded rules or templates.
