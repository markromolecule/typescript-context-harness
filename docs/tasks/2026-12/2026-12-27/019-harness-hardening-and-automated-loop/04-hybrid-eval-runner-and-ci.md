---
title: "Hybrid Executable Eval Runner and CI Integration"
type: phase
parent: "./TASK.md"
phase: "04"
task_branch: "feat/019-harness-hardening-and-automated-loop"
base_commit: "afa6f0e"
status: done
commit: "54d6439"
created: "2026-12-30"
tags: [task, phase, evals, ci]
---

# Phase 04: Hybrid Executable Eval Runner and CI Integration

## Objective

- Build `scripts/run-evals.ts` (`pnpm eval`) to execute every `evals/*/eval.json` suite deterministically in CI (zero API keys) plus support `--runner <cmd>` live CLI grading, and wire it into `.github/workflows/ci.yml`.

## Prerequisites

- Phase 03 (`03-hardened-gates-and-approval-receipt.md`).
- Active branch must match `feat/019-harness-hardening-and-automated-loop` before editing files.

## Scope & Files

- **In Scope:**
  - `scripts/lib/evals/deterministic-scenarios.ts`: Sandbox fixture verifiers for every scenario in `evals/context-to-plan/eval.json` and `evals/autonomous-delivery/eval.json`.
  - `scripts/lib/evals/eval-runner.ts`: Suite loader, `staticChecks` runner, deterministic scenario dispatcher (fails on unregistered scenarios), `--runner <cmd>` live CLI adapter grading `expectedFiles`/`forbiddenFiles`/`lineBudgets`, and `evals/results/` JSON/Markdown reporter.
  - `scripts/run-evals.ts`: CLI supporting `--suite <id>`, `--skip-static`, `--runner <cmd>`, `--report`, `--json`, and `-h/--help`.
  - `package.json`: Add `"eval": "node scripts/run-evals.ts"`.
  - `.github/workflows/ci.yml` & `.github/AUTOMATION.md`: Add `Eval Suites` job (`pnpm eval -- --skip-static`) wired into `ci-gate`.
  - `scripts/tests/eval-runner.test.ts`: Unit tests for deterministic execution, unregistered-scenario failure, and mock `--runner` grading + report output.
- **Out of Scope:**
  - Modifying workflow skills or root guides (Phases 05-06).
- **Applicable Rules & Principles:** [`type-safety.md`](../../../../../rules/typescript/common/type-safety.md), [`pragmatic-design.md`](../../../../../rules/typescript/common/pragmatic-design.md), [`async-discipline.md`](../../../../../rules/typescript/common/async-discipline.md), [`error-handling.md`](../../../../../rules/typescript/common/error-handling.md), [`module-and-imports.md`](../../../../../rules/typescript/common/module-and-imports.md), [`runtime-validation.md`](../../../../../rules/typescript/common/runtime-validation.md), [`plain-writing.md`](../../../../../rules/global/plain-writing.md), [`kiss.md`](../../../../../principles/kiss.md), [`single-responsibility.md`](../../../../../principles/single-responsibility.md)

## Tasks

- [x] 04.1: Implement sandbox deterministic verifiers in `scripts/lib/evals/deterministic-scenarios.ts` covering every scenario across both eval suites.
- [x] 04.2: Implement `scripts/lib/evals/eval-runner.ts` and `scripts/run-evals.ts` (deterministic mode + `--runner <cmd>` live adapter + `evals/results/` reporting).
- [x] 04.3: Add `"eval"` to `package.json`, add `Eval Suites` job to `.github/workflows/ci.yml` and `.github/AUTOMATION.md`.
- [x] 04.4: Add unit tests in `scripts/tests/eval-runner.test.ts` verifying deterministic pass, missing-verifier failure, and mock `--runner` grading.

## Verification

- **Checks:** `pnpm typecheck && node --test scripts/tests/eval-runner.test.ts && pnpm eval -- --skip-static && pnpm validate:strict && pnpm format:check`
- **Test Cases:** All scenarios in `context-to-plan` and `autonomous-delivery` execute and pass deterministically; unregistered scenario ID fails; mock `--runner` violating `forbiddenFiles` or `lineBudgets` fails and writes report to `evals/results/`.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Keep temp sandboxes isolated under `os.tmpdir()` and clean them in `finally` blocks so CI leaves zero dirty files; revert phase commit if needed.
