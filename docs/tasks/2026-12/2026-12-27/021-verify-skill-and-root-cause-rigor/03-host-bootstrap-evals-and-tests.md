---
title: "Update Host Bootstrap, Evals & Regression Tests for verify"
type: phase
parent: "./TASK.md"
phase: "03"
task_branch: "feat/021-verify-skill-and-root-cause-rigor"
base_commit: "d367b32"
status: done
commit: "c5f6635"
created: "2026-12-30"
tags: [task, phase, scripts, evals, tests]
---

# Phase 03: Update Host Bootstrap, Evals & Regression Tests for `verify`

## Objective

- Wire `verify` into `host-bootstrap.ts`, add a deterministic `verify` scenario to `evals/autonomous-delivery/eval.json` and `deterministic-scenarios.ts`, and verify exported `verify/SKILL.md` portable links in tests.

## Prerequisites

- Phases 01 and 02 (`01-static-anti-patch-and-prod-rules.md`, `02-verify-skill-and-root-cause-rigor.md`).
- Active branch must match `feat/021-verify-skill-and-root-cause-rigor` before editing files.

## Scope & Files

- **In Scope:**
  - `scripts/lib/sync/host-bootstrap.ts`: Include `verify` in the managed host `AGENTS.md` 2-checkpoint loop.
  - `scripts/tests/host-bootstrap.test.ts`: Assert `.agents/skills/verify/SKILL.md` and `references/verification-playbook.md` export cleanly with valid portable links, and `AGENTS.md` includes `verify`.
  - `evals/autonomous-delivery/eval.json`: Add `skills/engineering/verify/SKILL.md` to `targetSkills` and add `verify-root-cause-and-prod-checks` scenario.
  - `scripts/lib/evals/deterministic-scenarios.ts` & `scripts/tests/eval-runner.test.ts`: Implement deterministic verifier for `autonomous-delivery/verify-root-cause-and-prod-checks` (`11` total scenarios).
- **Out of Scope:**
  - Root docs and guides (Phase 04).
- **Applicable Rules & Principles:** [`type-safety.md`](../../../../../rules/typescript/common/type-safety.md), [`pragmatic-design.md`](../../../../../rules/typescript/common/pragmatic-design.md), [`plain-writing.md`](../../../../../rules/global/plain-writing.md), [`kiss.md`](../../../../../principles/kiss.md), [`single-responsibility.md`](../../../../../principles/single-responsibility.md)

## Tasks

- [x] 03.1: Update `scripts/lib/sync/host-bootstrap.ts` to include `verify` in the managed workflow flow.
- [x] 03.2: Extend `scripts/tests/host-bootstrap.test.ts` to verify exported `verify/SKILL.md`, `verification-playbook.md`, all rewritten portable links, and `verify` in host `AGENTS.md`.
- [x] 03.3: Add `skills/engineering/verify/SKILL.md` and `verify-root-cause-and-prod-checks` to `evals/autonomous-delivery/eval.json`, implement its verifier in `deterministic-scenarios.ts`, and update `eval-runner.test.ts` count (`10` -> `11`).
- [x] 03.4: Run `pnpm typecheck && pnpm test && pnpm eval -- --skip-static && pnpm check:rules -- --diff origin/main --strict`.

## Verification

- **Checks:** `pnpm typecheck && pnpm test && pnpm eval -- --skip-static && pnpm check:rules -- --diff origin/main --strict && pnpm format:check`
- **Test Cases:** `11/11` deterministic eval scenarios pass; `verify-root-cause-and-prod-checks` proves static anti-patch checks catch `.only`, `err.stack`, and `waitForTimeout` and `verify/SKILL.md` exports cleanly.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Keep deterministic scenario assertions tied to real factory modules without mock stubs; revert phase commit if needed.
