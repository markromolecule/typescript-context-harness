---
title: "MIT License and Inline Rule Checklist Routing"
type: phase
parent: "./TASK.md"
phase: "01"
task_branch: "feat/019-harness-hardening-and-automated-loop"
base_commit: "afa6f0e"
status: done
commit: "a93c7ff"
created: "2026-12-30"
tags: [task, phase, license, routing]
---

# Phase 01: MIT License and Inline Rule Checklist Routing

## Objective

- Add root MIT `LICENSE` and extend `resolve-context.ts` with `--checklist` so agents receive concrete rule bullets inline before writing code.

## Prerequisites

- None.
- Active branch must match `feat/019-harness-hardening-and-automated-loop` before editing files.

## Scope & Files

- **In Scope:**
  - `LICENSE`: Root MIT license text (`Copyright (c) 2026 markromolecule`).
  - `package.json`: Add `"license": "MIT"`.
  - `scripts/lib/routing/context-resolver.ts`: Extract compact rule checklist items per matched rule and add `formatResolvedContextChecklist`.
  - `scripts/resolve-context.ts`: Add `--checklist` CLI flag and update `HELP_TEXT`.
  - `scripts/tests/context-resolver.test.ts`: Add unit tests for checklist extraction and formatting.
- **Out of Scope:**
  - Static TS diff checking (Phase 02), gate hardening (Phase 03), and root doc updates (Phase 06).
- **Applicable Rules & Principles:** [`type-safety.md`](../../../../../rules/typescript/common/type-safety.md), [`pragmatic-design.md`](../../../../../rules/typescript/common/pragmatic-design.md), [`async-discipline.md`](../../../../../rules/typescript/common/async-discipline.md), [`error-handling.md`](../../../../../rules/typescript/common/error-handling.md), [`module-and-imports.md`](../../../../../rules/typescript/common/module-and-imports.md), [`runtime-validation.md`](../../../../../rules/typescript/common/runtime-validation.md), [`plain-writing.md`](../../../../../rules/global/plain-writing.md), [`kiss.md`](../../../../../principles/kiss.md), [`single-responsibility.md`](../../../../../principles/single-responsibility.md)

## Tasks

- [x] 01.1: Create root `LICENSE` (MIT, Copyright 2026 `markromolecule`) and add `"license": "MIT"` to `package.json`.
- [x] 01.2: Add `ruleChecklists` extraction in `scripts/lib/routing/context-resolver.ts` (compact bullets parsed from matched rule Markdown, skipping code blocks and Governing Principles).
- [x] 01.3: Wire `--checklist` in `scripts/resolve-context.ts` and include checklist bullets in text and `--json` outputs.
- [x] 01.4: Add regression tests in `scripts/tests/context-resolver.test.ts` verifying `--checklist` output and code-block exclusion.

## Verification

- **Checks:** `pnpm typecheck && node --test scripts/tests/context-resolver.test.ts && node scripts/resolve-context.ts --layers common --checklist && pnpm validate:strict && pnpm format:check`
- **Test Cases:** Matched rule yields concise bullets; fenced code examples are excluded; `--checklist` omits empty sections cleanly; `--json` exposes `ruleChecklists`.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Keep checklist extraction capped per rule (for example, `<= 6` bullets) so output stays token-efficient; revert phase commit if needed.
