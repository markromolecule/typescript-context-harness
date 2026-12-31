---
title: "Align Root Docs, Guides, UNSLOP-MAP & Indexes"
type: phase
parent: "./TASK.md"
phase: "04"
task_branch: "feat/022-production-skill-standards-and-unslop"
base_commit: "f110777"
status: done
commit: "05b7d48"
created: "2026-12-30"
tags: [task, phase, docs, sync]
---

# Phase 04: Align Root Docs, Guides, UNSLOP-MAP & Indexes

## Objective

- Update active docs and guides to `ADR-0021` limits (`<= 80` lines, `<= 450` words, required `tags`, canonical anatomy). Refresh `UNSLOP-MAP.md`, sync indexes, and pass full verification.

## Prerequisites

- Phase 03 (`03-skill-schema-validator-and-scaffolding.md`).
- Active branch must match `feat/022-production-skill-standards-and-unslop` before editing files.

## Scope & Files

- **In Scope:**
  - `README.md`, `skills/README.md`, `docs/guide/{workflow-guide,architecture-and-relationships,maintenance,UNSLOP-MAP}.md`: Update `<= 120 lines` skill budget references to `<= 80 lines / <= 450 words`, add `ADR-0021` link, and update `UNSLOP-MAP.md` verified facts and date.
  - Auto-synced indexes via `node scripts/sync-indexes.ts` (`docs/adr/README.md`, `docs/tasks/README.md`, `scripts/README.md`, `skills/*/README.md`).
- **Out of Scope:**
  - Historical `docs/adr/ADR-0001..0020`, shipped `docs/tasks/001..021`, and `CHANGELOG.md` (updated at `/ship`).
- **Applicable Rules & Principles:** [`plain-writing.md`](../../../../../rules/global/plain-writing.md), [`git-commit.md`](../../../../../rules/global/git-commit.md), [`kiss.md`](../../../../../principles/kiss.md)

## Tasks

- [x] 04.1: Update skill line/word budget mentions and `ADR-0021` links across `README.md`, `skills/README.md`, and `docs/guide/{workflow-guide,architecture-and-relationships,maintenance,UNSLOP-MAP}.md`.
- [x] 04.2: Run `node scripts/sync-indexes.ts` and `pnpm format`.
- [x] 04.3: Verify zero stale `120 lines` skill budget mentions remain in active docs and run `lint-copy.mjs --strict` across all edited Markdown files.
- [x] 04.4: Run full verification (`pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval && pnpm check:staleness && pnpm check:rules -- --diff origin/main --strict && pnpm format:check`).

## Verification

- **Checks:** `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval && pnpm check:staleness && pnpm check:rules -- --diff origin/main --strict && pnpm format:check`
- **Test Cases:** Zero stale `120 lines` skill budget references in active docs; all 89+ context docs validate strictly; `11/11` eval scenarios pass; `lint-copy.mjs --strict` clean on all modified docs.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Keep historical ADRs and shipped tasks untouched while syncing active guides and READMEs; revert commit if needed.
