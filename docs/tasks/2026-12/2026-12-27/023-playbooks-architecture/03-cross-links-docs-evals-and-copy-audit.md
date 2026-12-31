---
title: "Link Triad Across Docs, Guides, and Evals with Copy Audit"
type: phase
parent: "./TASK.md"
phase: "03"
task_branch: "feat/023-playbooks-architecture"
base_commit: "b67a91b"
status: done
commit: "2f8dd17"
created: "2026-12-31"
tags: [task, phase, playbooks, docs, evals]
---

# Phase 03: Link Triad Across Docs, Guides, and Evals with Copy Audit

## Objective

- Link the `playbooks` (what/sequence), `principles` (why/judgement), and `skills` (how/execution) triad across hub docs and guides, lock it with a deterministic eval scenario, and complete the `shut-up-shakespeare` audit.

## Prerequisites

- Phases 01 and 02 (`01-playbook-schema-validator-and-starter-playbooks.md`, `02-routing-scaffolding-and-host-bootstrap.md`).
- Active branch must match `feat/023-playbooks-architecture` before editing files.

## Scope & Files

- **In Scope:**
  - `README.md`, `AGENTS.md`, `principles/README.md`, `skills/README.md`, `agents/README.md`, `rules/README.md`: Cross-link `playbooks/` and explain the 3-layer contract concisely.
  - `docs/guide/architecture-and-relationships.md`, `docs/guide/workflow-guide.md`, `docs/guide/maintenance.md`: Document `playbooks/` in the graph diagram, directory matrix, and contributor checklist.
  - `evals/autonomous-delivery/eval.json` & `scripts/lib/evals/deterministic-scenarios.ts`: Add deterministic scenario asserting `playbooks/` budgets, triad links, plain-writing lint, and `resolve-context.ts` output.
- **Out of Scope:**
  - Editing historical `docs/adr/ADR-0001..0021` or shipped `docs/tasks/001..022`.
  - Modifying `skills/*/references/` tool checklists.
- **Applicable Rules & Principles:** [`type-safety.md`](../../../../../rules/typescript/common/type-safety.md), [`plain-writing.md`](../../../../../rules/global/plain-writing.md), [`naming-conventions.md`](../../../../../rules/global/naming-conventions.md), [`git-commit.md`](../../../../../rules/global/git-commit.md), [`pragmatic-design.md`](../../../../../rules/typescript/common/pragmatic-design.md), [`kiss.md`](../../../../../principles/kiss.md), [`single-responsibility.md`](../../../../../principles/single-responsibility.md)

## Tasks

- [x] 03.1: Update `README.md`, `AGENTS.md`, `principles/README.md`, `skills/README.md`, `agents/README.md`, `rules/README.md`, and `docs/guide/{architecture-and-relationships,workflow-guide,maintenance}.md` to document and link `playbooks/`.
- [x] 03.2: Add a deterministic playbook contract scenario in `evals/autonomous-delivery/eval.json` and `scripts/lib/evals/deterministic-scenarios.ts`.
- [x] 03.3: Run `pnpm sync:indexes` and `pnpm format`.
- [x] 03.4: Run `shut-up-shakespeare` Pass 1 (`lint-copy.mjs --strict`) and Pass 2 self-review across all files in `playbooks/` and touched docs, then run `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval && pnpm check:rules -- --diff origin/main --strict && pnpm check:staleness && pnpm format:check`.

## Verification

- **Checks:** `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval && pnpm check:rules -- --diff origin/main --strict && pnpm check:staleness && pnpm format:check` plus `lint-copy.mjs --strict`.
- **Test Cases:** Deterministic eval verifies all 4 playbooks, schema/budget enforcement, triad links, and routed output; zero broken links and zero copy-lint findings.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Preserve existing eval scenario IDs and assertions when adding the new playbook scenario; revert commit if needed.
