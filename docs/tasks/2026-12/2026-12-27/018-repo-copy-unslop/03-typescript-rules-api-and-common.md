---
title: "Clean TypeScript Rules (API and Common)"
type: phase
parent: "./TASK.md"
phase: "03"
task_branch: "refactor/018-repo-copy-unslop"
base_commit: "b91d9fe"
status: done
commit: ""
created: "2026-12-29"
tags: [task, phase, rules]
---

# Phase 03: Clean TypeScript Rules (API and Common)

## Objective

- Unslop all 17 rule files and indexes under `rules/typescript/api/` and `rules/typescript/common/` while keeping technical requirements intact.

## Prerequisites

- Phase `02` committed and green.
- Active branch must match `refactor/018-repo-copy-unslop` before editing files.

## Scope & Files

- **In Scope:**
  - `rules/typescript/api/*.md` (7 rule files + `README.md`)
  - `rules/typescript/common/*.md` (10 rule files + `README.md`)
  - `rules/typescript/README.md` (if updated by `pnpm sync:indexes`)
- **Out of Scope:**
  - `rules/typescript/database/`, `rules/typescript/hooks/`, `rules/typescript/ui/`, `agents/`, `skills/`, `templates/`, and `docs/`.
- **Applicable Rules & Principles:** [`rules/global/plain-writing.md`](../../../../../rules/global/plain-writing.md), [`principles/kiss.md`](../../../../../principles/kiss.md).

## Tasks

- [x] `03.1`: Rewrite prose and frontmatter descriptions in `rules/typescript/api/*.md` to pass `lint-copy.mjs --strict` and Pass 2 deletion checks.
- [x] `03.2`: Rewrite prose and frontmatter descriptions in `rules/typescript/common/*.md` to pass `lint-copy.mjs --strict` and Pass 2 deletion checks.
- [x] `03.3`: Keep all `appliesTo`, `layers`, `principles`, and relative links intact, then run `pnpm sync:indexes`.

## Verification

- **Checks:** `lint-copy.mjs --strict` on all files in `rules/typescript/api/` and `rules/typescript/common/`, plus `pnpm sync:indexes && pnpm test && pnpm validate:strict && pnpm format:check`.
- **Test Cases:** All 17 rules pass `typescript-rule.schema.json` and principle-rule cross-reference validation; `context-resolver.test.ts` remains green.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add <phase-files>`, zero `--no-verify`).

## Risks & Rollback

- Over-trimming could drop concrete constraints or code examples. Preserve every normative rule, boundary, and principle link while cutting fluff.
