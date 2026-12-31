---
title: "Align Root Docs, Guides, Skill Counts & Index Sync"
type: phase
parent: "./TASK.md"
phase: "04"
task_branch: "feat/021-verify-skill-and-root-cause-rigor"
base_commit: "d367b32"
status: done
commit: "f80bfb4"
created: "2026-12-30"
tags: [task, phase, docs, sync]
---

# Phase 04: Align Root Docs, Guides, Skill Counts & Index Sync

## Objective

- Update `AGENTS.md`, `README.md`, and `docs/guide/*` with `verify`, `ADR-0020`, and `12` skills count, sync all auto-generated indexes, and pass full verification plus copy lint.

## Prerequisites

- Phase 03 (`03-host-bootstrap-evals-and-tests.md`).
- Active branch must match `feat/021-verify-skill-and-root-cause-rigor` before editing files.

## Scope & Files

- **In Scope:**
  - `AGENTS.md`, `README.md`: Update workflow diagram to include `verify` after `review`.
  - `docs/guide/workflow-guide.md`: Update diagram, `All 12 Skills at a Glance`, add `/verify` row, and document Root-Cause Brief + pre-gated verification.
  - `docs/guide/submodule-setup.md`: Update `11 skills` -> `12 skills` and host `AGENTS.md` snippet.
  - `docs/guide/architecture-and-relationships.md`: Update `skills/ (11)` -> `skills/ (12)` and add `ADR-0020` link.
  - Auto-synced indexes via `node scripts/sync-indexes.ts` (`docs/adr/README.md`, `skills/*/README.md`, etc.).
- **Out of Scope:**
  - Historical `docs/tasks/001..020` and `CHANGELOG.md` (updated at `/ship`).
- **Applicable Rules & Principles:** [`plain-writing.md`](../../../../../rules/global/plain-writing.md), [`git-commit.md`](../../../../../rules/global/git-commit.md), [`kiss.md`](../../../../../principles/kiss.md)

## Tasks

- [x] 04.1: Update `AGENTS.md` and `README.md` with `verify` in the canonical 2-checkpoint diagram.
- [x] 04.2: Update `docs/guide/{workflow-guide,submodule-setup,architecture-and-relationships}.md` with `verify`, `12` skills count, Root-Cause Brief guardrail, and `ADR-0020`.
- [x] 04.3: Run `node scripts/sync-indexes.ts` and `pnpm format`.
- [x] 04.4: Run full verification (`pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval && pnpm check:staleness && pnpm check:rules -- --diff origin/main --strict && pnpm format:check`) and `lint-copy.mjs --strict`.

## Verification

- **Checks:** `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval && pnpm check:staleness && pnpm check:rules -- --diff origin/main --strict && pnpm format:check`
- **Test Cases:** Zero stale `11 skills` references in active docs; all `12` skills synced and validated; `11/11` eval scenarios pass; `lint-copy.mjs --strict` clean on all modified files.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Keep all relative links valid across root docs and guides; revert phase commit if needed.
