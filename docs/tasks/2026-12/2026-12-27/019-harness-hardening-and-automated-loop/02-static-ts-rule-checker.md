---
title: "Zero-Dependency Static TypeScript Rule Checker"
type: phase
parent: "./TASK.md"
phase: "02"
task_branch: "feat/019-harness-hardening-and-automated-loop"
base_commit: "afa6f0e"
status: done
commit: "7239682"
created: "2026-12-30"
tags: [task, phase, rules, static-analysis]
---

# Phase 02: Zero-Dependency Static TypeScript Rule Checker

## Objective

- Build a zero-dependency TypeScript diff rule auditor (`scripts/check-rules.ts`) that fails hard on high-signal `rules/typescript/` violations, supports audited `// rule-allow:<id> <reason>` escapes, and warns on heuristics.

## Prerequisites

- Phase 01 (`01-license-and-checklist-routing.md`).
- Active branch must match `feat/019-harness-hardening-and-automated-loop` before editing files.

## Scope & Files

- **In Scope:**
  - `scripts/lib/rules/ts-rule-checker.ts`: Comment- and string-aware TS rule scanner, allowlist parser, severity classification, and compact formatter.
  - `scripts/check-rules.ts`: CLI entry point supporting `--files <csv>`, `--diff <base>`, `--strict`, `--json`, and `-h/--help`.
  - `package.json`: Add `"check:rules": "node scripts/check-rules.ts"` script.
  - `scripts/tests/ts-rule-checker.test.ts`: Unit tests for every high-signal rule, heuristic, comment/string immunity, and allowlist enforcement.
- **Out of Scope:**
  - Wiring `check-rules.ts` into `pre-ship` (Phase 03) or skill docs (Phase 05).
- **Applicable Rules & Principles:** [`type-safety.md`](../../../../../rules/typescript/common/type-safety.md), [`pragmatic-design.md`](../../../../../rules/typescript/common/pragmatic-design.md), [`async-discipline.md`](../../../../../rules/typescript/common/async-discipline.md), [`error-handling.md`](../../../../../rules/typescript/common/error-handling.md), [`module-and-imports.md`](../../../../../rules/typescript/common/module-and-imports.md), [`runtime-validation.md`](../../../../../rules/typescript/common/runtime-validation.md), [`plain-writing.md`](../../../../../rules/global/plain-writing.md), [`kiss.md`](../../../../../principles/kiss.md), [`single-responsibility.md`](../../../../../principles/single-responsibility.md)

## Tasks

- [x] 02.1: Implement lexical comment/string stripping in `scripts/lib/rules/ts-rule-checker.ts` so code checks never fire on string literals or prose comments.
- [x] 02.2: Implement high-signal error checks (`no-explicit-any`, `no-ts-ignore`, `no-empty-catch`, `no-packages-importing-apps`, `no-route-importing-db`, `no-hardcoded-secret`) and heuristic warnings (`no-console-log`, `no-double-cast`).
- [x] 02.3: Implement audited `// rule-allow:<id> <reason>` parsing (suppress only with non-empty reason; error on reasonless `invalid-rule-allow`).
- [x] 02.4: Implement `scripts/check-rules.ts`, add `check:rules` to `package.json`, and add comprehensive tests in `scripts/tests/ts-rule-checker.test.ts`.

## Verification

- **Checks:** `pnpm typecheck && node --test scripts/tests/ts-rule-checker.test.ts && node scripts/check-rules.ts --files scripts/check-rules.ts,scripts/lib/rules/ts-rule-checker.ts --strict && pnpm format:check`
- **Test Cases:** Each error rule triggers on real TS violations; strings and comments containing `any` or `@ts-ignore` do not trigger; `// rule-allow:no-explicit-any boundary cast` suppresses cleanly; reasonless `// rule-allow:no-explicit-any` errors; `--strict` promotes heuristic warnings.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Keep scanner rules high-signal and conservatively scoped to avoid noisy false positives on host repos; revert phase commit if needed.
