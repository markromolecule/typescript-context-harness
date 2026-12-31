---
title: "Static Anti-Patch and Production Hygiene Rules in check-rules"
type: phase
parent: "./TASK.md"
phase: "01"
task_branch: "feat/021-verify-skill-and-root-cause-rigor"
base_commit: "d367b32"
status: done
commit: "0854f70"
created: "2026-12-30"
tags: [task, phase, rules, static-analysis]
---

# Phase 01: Static Anti-Patch and Production Hygiene Rules in `check-rules`

## Objective

- Add mechanical static checks for focused/skipped tests, HTTP error stack leaks, and flaky sleep waits to `scripts/lib/rules/ts-rule-checker.ts` with audited `// rule-allow` support and regression tests.

## Prerequisites

- None.
- Active branch must match `feat/021-verify-skill-and-root-cause-rigor` before editing files.

## Scope & Files

- **In Scope:**
  - `scripts/lib/rules/ts-rule-checker.ts`: Add `no-focused-or-skipped-test` (error), `no-error-stack-leak` (error), and `no-flaky-sleep` (warning, error under `--strict`) using CodeQL-safe regex patterns.
  - `scripts/tests/ts-rule-checker.test.ts`: Add positive, negative, comment/string immunity, and `// rule-allow` tests for all 3 new rules.
- **Out of Scope:**
  - New `verify` skill and Markdown updates (Phase 02), eval updates (Phase 03), root docs (Phase 04).
- **Applicable Rules & Principles:** [`type-safety.md`](../../../../../rules/typescript/common/type-safety.md), [`error-handling.md`](../../../../../rules/typescript/common/error-handling.md), [`pragmatic-design.md`](../../../../../rules/typescript/common/pragmatic-design.md), [`plain-writing.md`](../../../../../rules/global/plain-writing.md), [`kiss.md`](../../../../../principles/kiss.md), [`single-responsibility.md`](../../../../../principles/single-responsibility.md)

## Tasks

- [x] 01.1: Add `no-focused-or-skipped-test` (error on `.only(` / `.skip(` in `*.test.ts` / `*.spec.ts`) to `scripts/lib/rules/ts-rule-checker.ts`.
- [x] 01.2: Add `no-error-stack-leak` (error on `.stack` sent inside HTTP response payloads in non-test files) and `no-flaky-sleep` (warning on `waitForTimeout(` or `setTimeout` sleep promises in test/E2E files).
- [x] 01.3: Register all 3 rule IDs in `KNOWN_ALLOWABLE_RULES` and verify `// rule-allow:<id> <reason>` support.
- [x] 01.4: Add unit tests in `scripts/tests/ts-rule-checker.test.ts` and self-audit `scripts/**/*.ts` with `--strict`.

## Verification

- **Checks:** `pnpm typecheck && node --test scripts/tests/ts-rule-checker.test.ts && node scripts/check-rules.ts --files "$(find scripts -name '*.ts' | tr '\n' ',')" --strict && pnpm format:check`
- **Test Cases:** `test.only`/`it.skip` fail; `res.json({ stack: err.stack })` fails; `page.waitForTimeout(500)` warns and fails under `--strict`; `// rule-allow` with reason suppresses cleanly; strings/comments do not false-trigger.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Use separate single-purpose regexes to avoid mixed-anchor CodeQL alerts; revert phase commit if needed.
