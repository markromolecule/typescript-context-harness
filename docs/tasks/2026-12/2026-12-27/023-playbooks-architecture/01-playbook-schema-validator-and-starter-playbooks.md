---
title: "Add Playbook Schema, Integrity Validator, and 4 Starter Playbooks"
type: phase
parent: "./TASK.md"
phase: "01"
task_branch: "feat/023-playbooks-architecture"
base_commit: "b67a91b"
status: done
commit: "875992e"
created: "2026-12-31"
tags: [task, phase, playbooks, schemas, validators]
---

# Phase 01: Add Playbook Schema, Integrity Validator, and 4 Starter Playbooks

## Objective

- Introduce the validated top-level `playbooks/` layer (`schemas/playbook.schema.json`, `playbook-integrity.ts`, layout/discovery/index wiring, 4 starter playbooks, and unit tests) in one hook-safe commit.

## Prerequisites

- Accepted `ADR-0022` and `pre-plan` gate passing.
- Active branch must match `feat/023-playbooks-architecture` before editing files.

## Scope & Files

- **In Scope:**
  - `schemas/playbook.schema.json`: Draft 2020-12 JSON Schema for playbook frontmatter (`name`, `title`, `description`, `owner`, `layers`, `principles`, `skills`, `rules`, `tags`).
  - `scripts/lib/config/layout.ts` & `scripts/lib/staged-checks.ts`: Register `playbooks` root, release entry, and staged-check root.
  - `scripts/lib/types/validation.ts` & `scripts/lib/validators/schema-validator.ts`: Add `"playbook"` document kind and schema mapping.
  - `scripts/lib/validators/plain-writing.ts`, `scripts/lib/validators/skill-integrity.ts`, `scripts/lib/validators/playbook-integrity.ts`: Share plain-writing, word-count, and H2 helpers; enforce `<= 80` lines, `<= 450` words, canonical sections (`Trigger & Scope`, `Sequence`, `Exit & Recovery`), link existence, and frontmatter/body parity to `principles/` and `skills/`.
  - `scripts/lib/loaders/document-discovery.ts`, `scripts/lib/loaders/index-targets.ts`, `scripts/lib/validators/document-validators.ts`: Discover, index, and validate `playbooks/*.md` and `playbooks/README.md`.
  - `playbooks/README.md`, `playbooks/feature-delivery.md`, `playbooks/bugfix-and-incident.md`, `playbooks/schema-migration.md`, `playbooks/refactor-and-hardening.md`: Author 4 concise, unslopped starter playbooks and index.
  - `scripts/tests/playbook-integrity.test.ts`: Positive and failure-seeking unit tests for every playbook gate.
- **Out of Scope:**
  - `resolve-context.ts`, `pnpm new playbook`, and `bootstrap-host.ts` (Phase 02).
  - Hub docs, guides, and eval scenarios (Phase 03).
- **Applicable Rules & Principles:** [`type-safety.md`](../../../../../rules/typescript/common/type-safety.md), [`error-handling.md`](../../../../../rules/typescript/common/error-handling.md), [`runtime-validation.md`](../../../../../rules/typescript/common/runtime-validation.md), [`async-discipline.md`](../../../../../rules/typescript/common/async-discipline.md), [`module-and-imports.md`](../../../../../rules/typescript/common/module-and-imports.md), [`pragmatic-design.md`](../../../../../rules/typescript/common/pragmatic-design.md), [`plain-writing.md`](../../../../../rules/global/plain-writing.md), [`naming-conventions.md`](../../../../../rules/global/naming-conventions.md), [`git-commit.md`](../../../../../rules/global/git-commit.md), [`kiss.md`](../../../../../principles/kiss.md), [`single-responsibility.md`](../../../../../principles/single-responsibility.md)

## Tasks

- [x] 01.1: Create `schemas/playbook.schema.json` and register `playbooks` in `layout.ts`, `staged-checks.ts`, `validation.ts`, and `schema-validator.ts`.
- [x] 01.2: Extract shared plain-writing and markdown helpers into `scripts/lib/validators/plain-writing.ts`, refactor `skill-integrity.ts` to reuse them, and implement `scripts/lib/validators/playbook-integrity.ts`.
- [x] 01.3: Wire `"playbook"` discovery, index targets, and validation in `document-discovery.ts`, `index-targets.ts`, and `document-validators.ts`.
- [x] 01.4: Write `playbooks/README.md` and the 4 starter playbooks (`feature-delivery`, `bugfix-and-incident`, `schema-migration`, `refactor-and-hardening`), verify all 5 with `lint-copy.mjs --strict`, and run `pnpm sync:indexes`.
- [x] 01.5: Add `scripts/tests/playbook-integrity.test.ts` and run `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval -- --skip-static && pnpm check:rules -- --diff origin/main --strict && pnpm format:check`.

## Verification

- **Checks:** `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval -- --skip-static && pnpm check:rules -- --diff origin/main --strict && pnpm format:check` plus `lint-copy.mjs --strict` on all files in `playbooks/`.
- **Test Cases:** Valid playbooks pass; violations (`> 80` lines, `> 450` words, missing canonical H2, broken link, frontmatter principle/skill omitted from body, banned punctuation or filler word) fail loudly.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Keep all plain-writing regexes single-purpose (CodeQL-safe) and re-export existing `skill-integrity.ts` helper names so no existing tests break; revert commit if needed.
