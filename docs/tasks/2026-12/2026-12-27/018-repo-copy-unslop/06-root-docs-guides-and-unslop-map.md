---
title: "Clean Root Docs, Guides, and Add UNSLOP-MAP.md"
type: phase
parent: "./TASK.md"
phase: "06"
task_branch: "refactor/018-repo-copy-unslop"
base_commit: "b91d9fe"
status: done
commit: ""
created: "2026-12-29"
tags: [task, phase, docs, guides]
---

# Phase 06: Clean Root Docs, Guides, and Add `UNSLOP-MAP.md`

## Objective

- Unslop root docs and `docs/guide/`, add `docs/guide/UNSLOP-MAP.md`, and confirm zero lint errors across every active surface in the repo.

## Prerequisites

- Phase `05` committed and green.
- Active branch must match `refactor/018-repo-copy-unslop` before editing files.

## Scope & Files

- **In Scope:**
  - `README.md`, `AGENTS.md`, `docs/README.md`, `.github/AUTOMATION.md`, `schemas/README.md`
  - `docs/guide/*.md` (`README.md`, `architecture-and-relationships.md`, `maintenance.md`, `submodule-setup.md`, `workflow-guide.md`)
  - New `docs/guide/UNSLOP-MAP.md` (<= 60 lines, tracking audited surfaces, verified facts, and exempt historical paths)
  - `docs/context/CONTEXT-MAP.md` and `docs/tasks/README.md` (if synced by `pnpm sync:indexes`)
- **Out of Scope:**
  - Historical `docs/tasks/001..017`, archived `docs/context/*`, and accepted/superseded `docs/adr/ADR-0001..0017`.
  - Literal `harness` GitHub clone URLs (`README.md:21`, `docs/guide/submodule-setup.md:20`).
- **Applicable Rules & Principles:** [`rules/global/plain-writing.md`](../../../../../rules/global/plain-writing.md), [`principles/kiss.md`](../../../../../principles/kiss.md).

## Tasks

- [x] `06.1`: Unslop `README.md`, `AGENTS.md`, and run Pass 2 deletion checks on `docs/README.md`, `.github/AUTOMATION.md`, and `schemas/README.md`.
- [x] `06.2`: Unslop all 5 files under `docs/guide/`, preserving all runnable commands, tables, and ASCII architecture diagrams.
- [x] `06.3`: Author `docs/guide/UNSLOP-MAP.md` (<= 60 lines) listing all audited surfaces, verified fact pointers, and exempt historical paths.
- [x] `06.4`: Run `pnpm sync:indexes` and verify zero errors across the entire active surface with `lint-copy.mjs --strict`.

## Verification

- **Checks:** Full active-surface `lint-copy.mjs --strict` sweep (0 errors, 0 warnings) plus `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check`.
- **Test Cases:** `docs/guide/README.md` indexes `UNSLOP-MAP.md`; all root agent instruction links pass `readme-link-integrity`; zero active files fail `lint-copy.mjs --strict`.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add <phase-files>`, zero `--no-verify`).

## Risks & Rollback

- `docs/guide/README.md` must link `UNSLOP-MAP.md` or `validate:strict` fails. Run `pnpm sync:indexes` immediately after creating it.
