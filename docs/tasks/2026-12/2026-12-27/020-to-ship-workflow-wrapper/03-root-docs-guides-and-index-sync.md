---
title: "Align Root Docs, Guides, Skill Counts & Index Sync"
type: phase
parent: "./TASK.md"
phase: "03"
task_branch: "feat/020-to-ship-workflow-wrapper"
base_commit: "a635868"
status: done
commit: "eeca180"
created: "2026-12-30"
tags: [task, phase, docs, sync]
---

# Phase 03: Align Root Docs, Guides, Skill Counts & Index Sync

## Objective

- Promote `/to-ship` across root docs and developer guides, update skill counts from `10` to `11`, sync indexes, and run full verification.

## Prerequisites

- Phase 02 (`02-host-bootstrap-evals-and-tests.md`).
- Active branch must match `feat/020-to-ship-workflow-wrapper` before editing files.

## Scope & Files

- **In Scope:**
  - `AGENTS.md`, `README.md`: Promote `/to-ship` as the primary workflow entry point (keeping `/context` as Stage 1).
  - `docs/guide/workflow-guide.md`: Update section to `All 11 Skills at a Glance`, add `/to-ship` row, and note `/to-ship` entry.
  - `docs/guide/submodule-setup.md`: Update `10 skills` -> `11 skills` and host `AGENTS.md` snippet to match `host-bootstrap.ts`.
  - `docs/guide/architecture-and-relationships.md`: Update `skills/ (10)` -> `skills/ (11)` and table description.
- **Out of Scope:**
  - Historical `docs/tasks/001..019`, prior ADRs, and `CHANGELOG.md` (updated at `/ship`).
- **Applicable Rules & Principles:** [`plain-writing.md`](../../../../../rules/global/plain-writing.md), [`git-commit.md`](../../../../../rules/global/git-commit.md), [`kiss.md`](../../../../../principles/kiss.md)

## Tasks

- [x] 03.1: Update `AGENTS.md` and `README.md` to promote `/to-ship` as the primary entry trigger (keeping `/context` callable directly).
- [x] 03.2: Update `docs/guide/{workflow-guide,submodule-setup,architecture-and-relationships}.md` with `/to-ship` and `11` skills count.
- [x] 03.3: Run `node scripts/sync-indexes.ts` and `pnpm format`.
- [x] 03.4: Run full verification (`pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval && pnpm check:staleness && pnpm check:rules -- --diff origin/main --strict && pnpm format:check`) and `lint-copy.mjs --strict`.

## Verification

- **Checks:** `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval && pnpm check:staleness && pnpm check:rules -- --diff origin/main --strict && pnpm format:check`
- **Test Cases:** Zero stale `10 skills` references in active docs; `validate:strict`, `eval`, `sync-skills --dry-run`, and `lint-copy.mjs --strict` pass with zero errors.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Keep all relative links valid across `AGENTS.md`, `README.md`, and `docs/guide/*`; revert phase commit if needed.
