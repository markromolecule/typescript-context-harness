---
title: "Wire Playbook Routing, Scaffolding, and Host Bootstrap"
type: phase
parent: "./TASK.md"
phase: "02"
task_branch: "feat/023-playbooks-architecture"
base_commit: "b67a91b"
status: done
commit: "4bf7655"
created: "2026-12-31"
tags: [task, phase, playbooks, routing, scaffolding]
---

# Phase 02: Wire Playbook Routing, Scaffolding, and Host Bootstrap

## Objective

- Route matching playbooks deterministically in `resolve-context.ts`, support `pnpm new playbook <slug>`, and wire the triad pointer in `bootstrap-host.ts`.

## Prerequisites

- Phase 01 (`01-playbook-schema-validator-and-starter-playbooks.md`).
- Active branch must match `feat/023-playbooks-architecture` before editing files.

## Scope & Files

- **In Scope:**
  - `scripts/lib/routing/rule-loader.ts` & `scripts/lib/routing/context-resolver.ts`: Load `playbooks/*.md`, match playbooks by `layers` and `rules`, and emit a `PLAYBOOKS:` section in compact and checklist output.
  - `scripts/lib/scaffolding.ts` & `scripts/new.ts`: Add `playbook` kind (`pnpm new playbook <kebab-case-name>`) emitting a schema-valid, non-bloated playbook.
  - `scripts/lib/sync/host-bootstrap.ts`: Add a 1-line triad pointer (`playbooks/`, `principles/`, `skills/`) in `renderHostAgentsBlock`.
  - `scripts/tests/context-resolver.test.ts`, `scripts/tests/scaffolding.test.ts`, `scripts/tests/host-bootstrap.test.ts`, `scripts/tests/context-archive.test.ts`: Add unit tests verifying playbook routing, scaffolding compliance, host bootstrap triad block, and release packaging entry.
- **Out of Scope:**
  - Hub READMEs, architecture guides, and eval suites (Phase 03).
- **Applicable Rules & Principles:** [`type-safety.md`](../../../../../rules/typescript/common/type-safety.md), [`error-handling.md`](../../../../../rules/typescript/common/error-handling.md), [`runtime-validation.md`](../../../../../rules/typescript/common/runtime-validation.md), [`async-discipline.md`](../../../../../rules/typescript/common/async-discipline.md), [`module-and-imports.md`](../../../../../rules/typescript/common/module-and-imports.md), [`pragmatic-design.md`](../../../../../rules/typescript/common/pragmatic-design.md), [`plain-writing.md`](../../../../../rules/global/plain-writing.md), [`naming-conventions.md`](../../../../../rules/global/naming-conventions.md), [`git-commit.md`](../../../../../rules/global/git-commit.md), [`kiss.md`](../../../../../principles/kiss.md), [`single-responsibility.md`](../../../../../principles/single-responsibility.md)

## Tasks

- [x] 02.1: Add `loadPlaybooks` to `scripts/lib/routing/rule-loader.ts` and extend `ResolvedContext` plus formatters in `scripts/lib/routing/context-resolver.ts` to emit matched `PLAYBOOKS:`.
- [x] 02.2: Add `"playbook"` support in `scripts/lib/scaffolding.ts` and `scripts/new.ts`, ensuring generated playbooks pass `validatePlaybookIntegrity`.
- [x] 02.3: Update `renderHostAgentsBlock` in `scripts/lib/sync/host-bootstrap.ts` with a concise triad pointer for host repos.
- [x] 02.4: Update unit tests (`context-resolver.test.ts`, `scaffolding.test.ts`, `host-bootstrap.test.ts`, `context-archive.test.ts`), sync `scripts/README.md`, and run `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval -- --skip-static && pnpm check:rules -- --diff origin/main --strict && pnpm format:check`.

## Verification

- **Checks:** `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval -- --skip-static && pnpm check:rules -- --diff origin/main --strict && pnpm format:check`
- **Test Cases:** `--layers database` routes `schema-migration.md`; `--layers common` routes general playbooks; `pnpm new playbook` output passes `validatePlaybookIntegrity`; `bootstrap-host.ts` includes `playbooks/`.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Keep existing `ResolvedContext` fields intact and append `playbooks` so existing callers and tests stay compatible; revert commit if needed.
