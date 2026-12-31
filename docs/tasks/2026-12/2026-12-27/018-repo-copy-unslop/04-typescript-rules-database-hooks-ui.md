---
title: "Clean TypeScript Rules (Database, Hooks, and UI)"
type: phase
parent: "./TASK.md"
phase: "04"
task_branch: "refactor/018-repo-copy-unslop"
base_commit: "b91d9fe"
status: done
commit: ""
created: "2026-12-29"
tags: [task, phase, rules]
---

# Phase 04: Clean TypeScript Rules (Database, Hooks, and UI)

## Objective

- Unslop all 16 rule files and indexes under `rules/typescript/database/`, `rules/typescript/hooks/`, and `rules/typescript/ui/`, including `frontend.md`.

## Prerequisites

- Phase `03` committed and green.
- Active branch must match `refactor/018-repo-copy-unslop` before editing files.

## Scope & Files

- **In Scope:**
  - `rules/typescript/database/*.md` (6 rule files + `README.md`)
  - `rules/typescript/hooks/*.md` (4 rule files + `README.md`)
  - `rules/typescript/ui/*.md` (6 rule files + `README.md`, including fixing the `<300ms` vs `300-400ms` duration contradiction in `frontend.md`)
  - `rules/typescript/README.md` (if updated by `pnpm sync:indexes`)
- **Out of Scope:**
  - `rules/typescript/api/`, `rules/typescript/common/`, `agents/`, `skills/`, `templates/`, and `docs/`.
  - Changing CSS token values, spacing grids, or visual rules in `frontend.md`.
- **Applicable Rules & Principles:** [`rules/global/plain-writing.md`](../../../../../rules/global/plain-writing.md), [`principles/kiss.md`](../../../../../principles/kiss.md).

## Tasks

- [x] `04.1`: Rewrite prose and frontmatter descriptions in `rules/typescript/database/*.md` for Pass 1 and Pass 2 compliance.
- [x] `04.2`: Rewrite prose and frontmatter descriptions in `rules/typescript/hooks/*.md` for Pass 1 and Pass 2 compliance.
- [x] `04.3`: Rewrite `rules/typescript/ui/*.md` (removing redundant summaries in `frontend.md:62,76,98`, aligning transition timing to `<300ms`, and preserving all visual specs).
- [x] `04.4`: Run `pnpm sync:indexes` and verify all links and schemas.

## Verification

- **Checks:** `lint-copy.mjs --strict` on `rules/typescript/database/`, `hooks/`, and `ui/`, plus `pnpm sync:indexes && pnpm test && pnpm validate:strict && pnpm format:check`.
- **Test Cases:** All 16 rules pass `typescript-rule.schema.json`, `principle-rule-links`, and `lint-copy.mjs --strict` with zero visual-rule regressions.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add <phase-files>`, zero `--no-verify`).

## Risks & Rollback

- `frontend.md` contains strict visual token and layout specs. Keep every numeric constraint (8px grid, contrast ratios, breakpoints) untouched while trimming filler prose.
