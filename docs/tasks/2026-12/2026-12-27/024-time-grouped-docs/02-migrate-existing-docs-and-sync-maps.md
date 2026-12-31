---
title: "Migrate Existing Docs to Month/Sunday-Week Buckets and Sync Maps"
type: phase
parent: "./TASK.md"
phase: "02"
task_branch: "feat/024-time-grouped-docs"
base_commit: "2230380"
status: done
commit: "f6e756f"
created: "2026-12-31"
tags: [task, phase, docs, migration, indexing]
---

# Phase 02: Migrate Existing Docs to Month/Sunday-Week Buckets and Sync Maps

## Objective

- Atomically move all existing `docs/tasks/001..024`, `docs/context/*`, and `docs/adr/ADR-0001..0023` into `YYYY-MM/<sunday-YYYY-MM-DD>/` buckets, rewrite every relative link, slim `CONTEXT-MAP.md` to active-only, upgrade `ARCHIVE.md` with 1-hop `ADRs` links, and generate month-hub READMEs.

## Prerequisites

- Phase 01 (`01-time-bucket-helper-and-recursive-validators.md`).
- Active branch must match `feat/024-time-grouped-docs` before editing files.

## Scope & Files

- **In Scope:**
  - `docs/tasks/`: Move `001..024` folders into `docs/tasks/2026-12/{2026-12-13,2026-12-20,2026-12-27}/<NNN>-<slug>/` and generate `docs/tasks/2026-12/README.md` + slim `docs/tasks/README.md`.
  - `docs/context/`: Move all 24 feature context folders into `docs/context/2026-12/{2026-12-13,2026-12-20,2026-12-27}/<slug>/`, slim `docs/context/CONTEXT-MAP.md` to active-only (`<= 40` lines), upgrade `docs/context/ARCHIVE.md` with `ADRs` column, and generate `docs/context/2026-12/README.md` + `docs/context/README.md`.
  - `docs/adr/`: Move `ADR-0001..0023` into `docs/adr/2026-12/{2026-12-13,2026-12-20,2026-12-27}/` and generate `docs/adr/2026-12/README.md` + slim `docs/adr/README.md`.
  - Cross-links across `docs/guide/*.md`, `CHANGELOG.md`, `README.md`, and moved files: Rewrite every relative link pointing to moved contexts, tasks, or ADRs so zero broken links exist.
- **Out of Scope:**
  - Updating skill runbooks, templates, `host-bootstrap.ts`, and eval scenarios (Phase 03).
- **Applicable Rules & Principles:** [`plain-writing.md`](../../../../../rules/global/plain-writing.md), [`naming-conventions.md`](../../../../../rules/global/naming-conventions.md), [`git-commit.md`](../../../../../rules/global/git-commit.md), [`kiss.md`](../../../../../principles/kiss.md), [`single-responsibility.md`](../../../../../principles/single-responsibility.md)

## Tasks

- [x] 02.1: Move all `docs/adr/ADR-*.md`, `docs/context/*/`, and `docs/tasks/*/` into `YYYY-MM/<sunday-YYYY-MM-DD>/` buckets using each artifact's canonical frontmatter date and Sunday-start rule.
- [x] 02.2: Rewrite all affected relative links inside moved `CONTEXT.md`, `ADR-*.md`, `TASK.md`, phase files, `docs/guide/*.md`, `CHANGELOG.md`, and `README.md`.
- [x] 02.3: Slim `docs/context/CONTEXT-MAP.md` to active-only (`<= 40` lines) and add the `ADRs` column to `docs/context/ARCHIVE.md` for 1-hop traceability across all shipped features.
- [x] 02.4: Run `pnpm sync:indexes`, `pnpm format`, and verify `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval -- --skip-static && pnpm check:staleness && pnpm format:check`.

## Verification

- **Checks:** `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval -- --skip-static && pnpm check:staleness && pnpm format:check`
- **Test Cases:** Zero broken links across every `CONTEXT.md`, `TASK.md`, `ADR-*.md`, `CONTEXT-MAP.md`, `ARCHIVE.md`, `docs/guide/*.md`, and month hub README; `CONTEXT-MAP.md <= 40` lines.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Relative link depths increase by 2 levels (`../` -> `../../../`) inside bucketed files; verify programmatically and validate with `pnpm validate:strict` before committing; revert commit if needed.
