---
title: "Add Sunday-Week Path Helper, Recursive Validators, and Month-Hub Sync"
type: phase
parent: "./TASK.md"
phase: "01"
task_branch: "feat/024-time-grouped-docs"
base_commit: "2230380"
status: done
commit: "bc2c92d"
created: "2026-12-31"
tags: [task, phase, docs, scripts, validators]
---

# Phase 01: Add Sunday-Week Path Helper, Recursive Validators, and Month-Hub Sync

## Objective

- Build the deterministic Sunday-start bucket helper, `pnpm doc:path` CLI, recursive 1-to-1 link validation, month-hub index generation, bucket-aware ADR scaffolding, and archive preservation while remaining backwards-compatible with flat paths.

## Prerequisites

- Accepted `ADR-0023` and `pre-plan` gate passing.
- Active branch must match `feat/024-time-grouped-docs` before editing files.

## Scope & Files

- **In Scope:**
  - `scripts/lib/docs/time-buckets.ts` & `scripts/doc-path.ts` & `package.json`: Pure UTC Sunday-start bucket calculation (`YYYY-MM/<sunday-YYYY-MM-DD>/`), recursive next task/ADR ID helpers, relative link calculator, and `pnpm doc:path` CLI.
  - `scripts/lib/validators/context-map-integrity.ts`: Discover `ADR-*.md` recursively, allow accepted ADRs to live in `docs/adr/README.md` (or month hubs) instead of requiring inline `CONTEXT-MAP.md` rows, and enforce 1-to-1 `TASK.md -> CONTEXT.md` and `ADR -> CONTEXT.md` link validity.
  - `scripts/lib/loaders/index-targets.ts` & `scripts/lib/sync/index-sync.ts`: Support month hub READMEs (`docs/{tasks,context,adr}/YYYY-MM/README.md`) grouped by Sunday week while falling back to flat indexing when no month dirs exist.
  - `scripts/lib/scaffolding.ts` & `scripts/lib/sync/context-archive.ts`: Generate new ADRs inside `docs/adr/YYYY-MM/<sunday>/` via recursive `nextAdrId` and preserve the `ADRs` column in `ARCHIVE.md` across arbitrary nesting depths.
  - `scripts/tests/time-buckets.test.ts` (new), `scripts/tests/scaffolding.test.ts`, `scripts/tests/context-archive.test.ts`: Unit tests covering Sunday math (including year rollover), recursive IDs, 1-to-1 link checks, bucketed ADR scaffolding, and legacy flat archival.
- **Out of Scope:**
  - Migrating existing `001..024` files (Phase 02).
  - Updating skills, templates, guides, and evals (Phase 03).
- **Applicable Rules & Principles:** [`type-safety.md`](../../../../../rules/typescript/common/type-safety.md), [`error-handling.md`](../../../../../rules/typescript/common/error-handling.md), [`runtime-validation.md`](../../../../../rules/typescript/common/runtime-validation.md), [`async-discipline.md`](../../../../../rules/typescript/common/async-discipline.md), [`module-and-imports.md`](../../../../../rules/typescript/common/module-and-imports.md), [`pragmatic-design.md`](../../../../../rules/typescript/common/pragmatic-design.md), [`plain-writing.md`](../../../../../rules/global/plain-writing.md), [`naming-conventions.md`](../../../../../rules/global/naming-conventions.md), [`git-commit.md`](../../../../../rules/global/git-commit.md), [`kiss.md`](../../../../../principles/kiss.md), [`single-responsibility.md`](../../../../../principles/single-responsibility.md)

## Tasks

- [x] 01.1: Implement `scripts/lib/docs/time-buckets.ts`, `scripts/doc-path.ts`, and add `"doc:path"` in `package.json`.
- [x] 01.2: Update `context-map-integrity.ts` for recursive ADR discovery, active-only `CONTEXT-MAP.md` compatibility, and 1-to-1 `TASK -> CONTEXT` / `ADR -> CONTEXT` link validation.
- [x] 01.3: Update `index-targets.ts` and `index-sync.ts` for automatic month-hub README generation (`YYYY-MM/README.md`) grouped by Sunday week.
- [x] 01.4: Update `scaffolding.ts` (bucketed ADR creation + recursive ID) and `context-archive.ts` (7-column `ADRs` support).
- [x] 01.5: Add `scripts/tests/time-buckets.test.ts`, update `scaffolding.test.ts` and `context-archive.test.ts`, sync `scripts/README.md`, and run verification checks.

## Verification

- **Checks:** `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval -- --skip-static && pnpm check:rules -- --diff origin/main --strict && pnpm format:check`
- **Test Cases:** Sunday itself stays same date, mid-week rolls back to Sunday, Friday `2027-01-01` maps to `2026-12/2026-12-27`, broken `TASK -> CONTEXT` or `ADR -> CONTEXT` fails `validate:strict`, legacy flat host contexts still archive cleanly.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Keep all date calculations in UTC to prevent local-timezone off-by-one bugs; revert commit if needed.
