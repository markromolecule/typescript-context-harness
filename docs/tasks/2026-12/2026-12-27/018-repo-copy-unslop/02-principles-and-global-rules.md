---
title: "Clean Principles, Global Rules, and Add plain-writing.md"
type: phase
parent: "./TASK.md"
phase: "02"
task_branch: "refactor/018-repo-copy-unslop"
base_commit: "b91d9fe"
status: done
commit: ""
created: "2026-12-29"
tags: [task, phase, principles, rules]
---

# Phase 02: Clean Principles, Global Rules, and Add `plain-writing.md`

## Objective

- Unslop all `principles/` and `rules/global/` docs and add `rules/global/plain-writing.md` (`alwaysApply: false`) as the ongoing plain-language rule.

## Prerequisites

- Phase `01` committed and green.
- Active branch must match `refactor/018-repo-copy-unslop` before editing files.

## Scope & Files

- **In Scope:**
  - `principles/*.md` (all 8 principle docs + `principles/README.md`)
  - `rules/global/1-3-1-rule.md`, `rules/global/git-commit.md`, `rules/global/naming-conventions.md`, `rules/global/README.md`
  - New `rules/global/plain-writing.md` (schema-valid `global-rule.schema.json`, `alwaysApply: false`, file/layer routed)
  - `README.md` and `rules/README.md` only if updated by `pnpm sync:indexes`
- **Out of Scope:**
  - `rules/typescript/**`, `agents/`, `skills/`, `templates/`, `docs/guide/`, and historical docs.
- **Applicable Rules & Principles:** [`rules/global/1-3-1-rule.md`](../../../../../rules/global/1-3-1-rule.md), [`principles/kiss.md`](../../../../../principles/kiss.md).

## Tasks

- [x] `02.1`: Apply `shut-up-shakespeare` Pass 1 and Pass 2 to all 8 files in `principles/` while preserving frontmatter `sources`, `rules`, and links.
- [x] `02.2`: Apply Pass 1 and Pass 2 to `rules/global/1-3-1-rule.md`, `git-commit.md`, and `naming-conventions.md`.
- [x] `02.3`: Create `rules/global/plain-writing.md` (`alwaysApply: false`, `appliesTo: ["**/*.md", "**/*.mdx", "**/*.ts", "**/*.tsx"]`, `layers: ["documentation", "ui", "components"]`).
- [x] `02.4`: Run `pnpm sync:indexes` so `rules/global/README.md` and `principles/README.md` stay current.

## Verification

- **Checks:** `lint-copy.mjs --strict` on every file in `principles/` and `rules/global/`, plus `pnpm sync:indexes && pnpm test && pnpm validate:strict && pnpm format:check`.
- **Test Cases:** `schemas/global-rule.schema.json` validates `plain-writing.md`; `resolve-context.ts --layers documentation` routes `plain-writing.md`; all principle-rule cross-links stay intact.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add <phase-files>`, zero `--no-verify`).

## Risks & Rollback

- Editing `principles/` frontmatter `rules:` or `sources:` arrays breaks `validate:strict`. Keep frontmatter links untouched and re-run `pnpm sync:indexes`.
