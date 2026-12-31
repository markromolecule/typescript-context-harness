---
title: "Update Host Bootstrap, Eval Suites & Regression Tests"
type: phase
parent: "./TASK.md"
phase: "02"
task_branch: "feat/020-to-ship-workflow-wrapper"
base_commit: "a635868"
status: done
commit: "23ce7df"
created: "2026-12-30"
tags: [task, phase, scripts, evals, tests]
---

# Phase 02: Update Host Bootstrap, Eval Suites & Regression Tests

## Objective

- Promote `/to-ship` in bootstrapped host `AGENTS.md` output, register `to-ship` in `evals/context-to-plan/eval.json`, and verify `to-ship` export in unit tests and deterministic evals.

## Prerequisites

- Phase 01 (`01-to-ship-skill-and-agent-wiring.md`).
- Active branch must match `feat/020-to-ship-workflow-wrapper` before editing files.

## Scope & Files

- **In Scope:**
  - `scripts/lib/sync/host-bootstrap.ts`: Update `renderHostAgentsBlock` to promote `/to-ship` (with `/context` as Stage 1).
  - `scripts/tests/host-bootstrap.test.ts`: Assert `.agents/skills/to-ship/SKILL.md` is synced and `/to-ship` appears in bootstrapped `AGENTS.md`.
  - `evals/context-to-plan/eval.json`: Add `skills/productivity/to-ship/SKILL.md` to `targetSkills`.
  - `scripts/lib/evals/deterministic-scenarios.ts`: Verify `to-ship/SKILL.md` exists in bootstrapped host skills.
- **Out of Scope:**
  - Root `AGENTS.md`, `README.md`, and `docs/guide/*` updates (Phase 03).
- **Applicable Rules & Principles:** [`type-safety.md`](../../../../../rules/typescript/common/type-safety.md), [`pragmatic-design.md`](../../../../../rules/typescript/common/pragmatic-design.md), [`plain-writing.md`](../../../../../rules/global/plain-writing.md), [`kiss.md`](../../../../../principles/kiss.md), [`single-responsibility.md`](../../../../../principles/single-responsibility.md)

## Tasks

- [x] 02.1: Update `scripts/lib/sync/host-bootstrap.ts` (`renderHostAgentsBlock`) to promote `/to-ship` as the primary entry point (invoking `/context` as Stage 1).
- [x] 02.2: Add assertions in `scripts/tests/host-bootstrap.test.ts` verifying synced `to-ship/SKILL.md` and `/to-ship` guidance in `AGENTS.md`.
- [x] 02.3: Add `skills/productivity/to-ship/SKILL.md` to `evals/context-to-plan/eval.json` and assert `to-ship/SKILL.md` export in `scripts/lib/evals/deterministic-scenarios.ts`.
- [x] 02.4: Run `pnpm typecheck && pnpm test && pnpm eval -- --skip-static && pnpm check:rules -- --diff origin/main --strict`.

## Verification

- **Checks:** `pnpm typecheck && pnpm test && pnpm eval -- --skip-static && pnpm check:rules -- --diff origin/main --strict && pnpm format:check`
- **Test Cases:** `bootstrapHostRepository` writes `.agents/skills/to-ship/SKILL.md` and mentions `/to-ship` in `AGENTS.md`; all 10 deterministic eval scenarios pass.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Keep `/context` clearly documented as Stage 1 so existing host prompts never break; revert phase commit if needed.
