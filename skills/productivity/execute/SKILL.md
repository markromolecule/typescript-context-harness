---
name: execute
description: "Autonomously execute an approved phased TASK.md from Phase 01 through Phase N on task_branch: create one atomic Conventional Commit per verified phase, chain test and review, and pause at the Pre-PR Review Gate before ship unless auto-ship is opted in (/execute, [EXECUTE])."
compatibility: Requires rules/global/git-commit.md, skills/productivity/plan/references/branching.md, and skills/productivity/ship/SKILL.md
tags: [execute, autonomous, delivery, workflow, commits]
---

# Autonomous Phased Execution (Per-Phase Atomic Commits)

Run an approved `TASK.md` from **Phase 01 through Phase N** with one atomic Conventional Commit per verified phase, then chain `test`, `review`, and `verify`. Pause at the **Pre-PR Review Gate (`⏸`)** before `ship` unless full auto-ship was opted in.

## Agent Role Ownership

- **Primary Owner:** [`architect-agent`](../../../agents/architect-agent/AGENT.md) (continuous phase execution, per-phase atomic commits, rule/principle adherence, circuit-breaker judgment, post-phase orchestration).
- **Specialist Consultants (lazy-loaded only if touched):** [`ui-ux-agent`](../../../agents/ui-ux-agent/AGENT.md) (UI/`DESIGN.md` read-first), [`db-agent`](../../../agents/db-agent/AGENT.md) (schemas/migrations/Prisma-Kysely), [`devops-agent`](../../../agents/devops-agent/AGENT.md) (CI/CD, env/secrets, deploy configs).

## Entry Guardrails (Verify Before Editing Any File)

1. **Approved Plan & Hardened Gate (`ADR-0018`):** Confirm Checkpoint 1 user approval and `approved_plan_hash` receipt (`scripts/approve-task.ts`). Run `node <factory>/scripts/check-gates.ts --gate pre-execute --task <TASK.md>` (verifies `CONTEXT.md`, phases, rule coverage, branch, and plan hash/HMAC) and abort immediately on failure.
2. **Branch Isolation Guard:** Run `git symbolic-ref --quiet --short HEAD` per [`branching.md`](../plan/references/branching.md). It MUST exactly match `task_branch` in `TASK.md` (never `main`). Abort immediately on mismatch.
3. **Scoped Baseline & Planning Commit:** Inspect `git status --short` and never stage unrelated edits. If uncommitted planning docs (`CONTEXT.md`, `ADR-*`, `TASK.md`, phase files, `CONTEXT-MAP.md`) exist on `task_branch`, stage only them for an initial `docs(plan): ...` commit before Phase 01.

## Procedure (Continuous Phase 01 → Phase N Commit Loop)

### 1. Execute, Verify & Commit Each Phase Atomically

For each phase (`01-*.md`, `02-*.md`, …, `N-*.md`) whose status is not `done`:

- **Load & Read Inline Rule Checklist First (`ADR-0019`):** Read the current phase file and run `node <factory>/scripts/resolve-context.ts --files <in-scope-csv> --checklist` (plus linked ADRs) before writing code.
- **Enforce `In Scope` / `Out of Scope`:** Edit only files within the phase's declared scope. If UI files are touched, read repo-root `DESIGN.md` and `rules/typescript/ui/frontend.md` first.
- **Verify Immediately:** Complete all phase tasks and run the phase's exact `Verification` commands (typecheck + targeted affected-module tests/validators).
- **Atomic Phase Commit (`rules/global/git-commit.md`):** Mark Phase `0k` `status: done` in `0k-*.md` and `TASK.md`. Stage only Phase `0k`'s files plus `0k-*.md` and `TASK.md`, then create one Conventional Commit (zero `--no-verify`, zero secrets).
- **Advance Automatically:** Proceed immediately to Phase `k+1` without pausing unless a circuit-breaker triggers.

### 2. Circuit-Breaker Policy (Hard Stop Only When Required)

Auto-diagnose and fix failures within scope up to **3 attempts** per failing check. Write a 4-line **Root-Cause Brief** (`Symptom | Root Cause | System Impact | Permanent Fix + Regression Test`) before patching any failure (never apply blind symptom patches). **Stop and escalate ONLY when:**

1. A verification check, pre-commit hook, test, or fix still fails after **3 attempts** (report exact command, error output, and root-cause hypothesis).
2. Implementation uncovers a **new architectural fork** or **unconsidered product edge case** not covered by `CONTEXT.md` or accepted ADRs.
3. `HEAD !== task_branch`, secrets/credentials would be committed, or an unrelated dirty file conflicts with a phase's `In Scope` path.

### 3. Post-Phase Testing, Review & Pre-PR Review Gate (`⏸`)

Once Phase N is verified and committed, continue automatically:

1. **Adversarial End-to-End Testing ([`test`](../../engineering/test/SKILL.md)):** Run targeted affected-module & failure-seeking E2E tests (never weaken failing assertions). If files change, create one focused `test(<scope>): ...` commit (scoped staging).
2. **Full Rule & Principle Review ([`review`](../../engineering/review/SKILL.md)):** Run `node <factory>/scripts/check-rules.ts --diff <base_commit>` and audit `git diff <base_commit>...HEAD` for bugs, rules, principles, anti-patch discipline, and `DESIGN.md`; auto-fix root causes and re-verify (≤ 3 attempts). Create one focused `fix(<scope>): ...` or `refactor(<scope>): ...` commit if files change.
3. **Pre-Gated Runtime & Production Verification ([`verify`](../../engineering/verify/SKILL.md)):** Run live API/endpoint probes, Playwright or Selenium browser flows (via the adaptive surface matrix), and senior-engineer production-readiness checks. Fix any defect only after a Root-Cause Brief and regression test (≤ 3 attempts).
4. **Mechanical Pre-Ship Check & Checkpoint 2 (`⏸`, Default Stop Before `ship`):** Run `node <factory>/scripts/check-gates.ts --gate pre-ship --task <TASK.md>` (works in both host and factory repos). Unless full auto-ship was opted in at Checkpoint 1, stop before pushing and show the **Phase Commit Review Table** (`Phase | Commit SHA | Subject | Files`) from `git log --reverse <base_commit>..HEAD`. Let the user inspect commits (`git show <sha>`), request fixes, or confirm running [`ship`](../ship/SKILL.md) to open 1 grouped PR.
5. **Auto-Ship Fast-Forward (Explicit Opt-In Only):** When the user explicitly approved full auto-ship in `plan`, hand off directly to [`ship`](../ship/SKILL.md) (`pr-agent`) without pausing.

## Quality Gates

- Active branch matches `task_branch` throughout; `main` is never touched; unrelated local edits are never staged.
- Every phase (`01`..`N`) is `done`, hook-verified, and isolated in its own Conventional Commit (`rules/global/git-commit.md`, zero `--no-verify`).
- Post-phase `test` and `review` commits run only when files change. Default Pre-PR Review Gate pauses with a Phase Commit table unless full auto-ship was approved.
- **No-Echo discipline:** Never restate loaded rules, templates, or unchanged files. Emit only edits, compact verdicts, and the Phase Commit table.
