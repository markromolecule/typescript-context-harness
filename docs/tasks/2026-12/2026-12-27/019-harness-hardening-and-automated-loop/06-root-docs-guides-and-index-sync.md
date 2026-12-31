---
title: "Root Docs, Guides, Index Sync & Full Verification Sweep"
type: phase
parent: "./TASK.md"
phase: "06"
task_branch: "feat/019-harness-hardening-and-automated-loop"
base_commit: "afa6f0e"
status: done
commit: "49eeefc"
created: "2026-12-30"
tags: [task, phase, docs, sync]
---

# Phase 06: Root Docs, Guides, Index Sync & Full Verification Sweep

## Objective

- Align `AGENTS.md`, `README.md`, and `docs/guide/*` on the 2-checkpoint loop, approval threat model, 3-layer rule checks, `pnpm eval`, and MIT license. Sync auto-generated indexes and verify copy hygiene.

## Prerequisites

- Phase 05 (`05-skills-agents-and-templates-alignment.md`).
- Active branch must match `feat/019-harness-hardening-and-automated-loop` before editing files.

## Scope & Files

- **In Scope:**
  - `AGENTS.md`, `README.md`, `evals/README.md`, `docs/guide/{workflow-guide,submodule-setup,architecture-and-relationships,maintenance}.md`.
  - Auto-synced indexes via `node scripts/sync-indexes.ts` (`scripts/README.md`, `docs/adr/README.md`, etc.).
- **Out of Scope:**
  - Historical `docs/tasks/001..018` and `CHANGELOG.md` (updated at `/ship`).
- **Applicable Rules & Principles:** [`plain-writing.md`](../../../../../rules/global/plain-writing.md), [`git-commit.md`](../../../../../rules/global/git-commit.md), [`kiss.md`](../../../../../principles/kiss.md)

## Tasks

- [x] 06.1: Update `AGENTS.md` and `README.md` with the single 2-checkpoint diagram, new commands (`pnpm check:rules`, `pnpm approve:task`, `pnpm eval`), and MIT license reference.
- [x] 06.2: Update `docs/guide/{workflow-guide,submodule-setup,architecture-and-relationships,maintenance}.md` and `evals/README.md` (including honest threat-model note for local vs. HMAC approval lock and ADR-0018/0019 links).
- [x] 06.3: Run `node scripts/sync-indexes.ts` and `pnpm format`.
- [x] 06.4: Run full verification (`pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval && pnpm check:staleness && pnpm check:rules -- --diff origin/main && pnpm format:check`) and `lint-copy.mjs --strict` on every modified file.

## Verification

- **Checks:** `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval && pnpm check:staleness && pnpm check:rules -- --diff origin/main && pnpm format:check`
- **Test Cases:** Zero doc contradictions across `AGENTS.md`, `README.md`, `workflow-guide.md`, `handoff.md`, `host-bootstrap.ts`; `sync-indexes.ts` clean; `validate:strict` and `lint-copy.mjs --strict` pass with zero errors.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Check `docs/guide/architecture-and-relationships.md` directory counts and ADR list so `validate:strict` stays clean; revert phase commit if needed.
