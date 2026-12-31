---
title: "Update Skills, Templates, Guides, Host Bootstrap, and Evals"
type: phase
parent: "./TASK.md"
phase: "03"
task_branch: "feat/024-time-grouped-docs"
base_commit: "2230380"
status: done
commit: "da29db7"
created: "2026-12-31"
tags: [task, phase, skills, templates, evals]
---

# Phase 03: Update Skills, Templates, Guides, Host Bootstrap, and Evals

## Objective

- Align `context`, `adr`, and `plan` skills, starter templates, `host-bootstrap.ts`, developer guides, and deterministic evals with the month/Sunday-week hierarchy and `pnpm doc:path`, verified with `shut-up-shakespeare`.

## Prerequisites

- Phases 01 and 02 (`01-time-bucket-helper-and-recursive-validators.md`, `02-migrate-existing-docs-and-sync-maps.md`).
- Active branch must match `feat/024-time-grouped-docs` before editing files.

## Scope & Files

- **In Scope:**
  - `skills/productivity/context/SKILL.md`, `skills/productivity/context/references/discovery-readiness.md`, `skills/productivity/context/references/handoff.md`: Use `doc-path.ts` and `YYYY-MM/<sunday>/` paths while staying `<= 80` lines and `<= 450` words.
  - `skills/productivity/adr/SKILL.md`, `skills/productivity/plan/SKILL.md`, `skills/productivity/plan/references/branching.md`: Use `doc-path.ts`, recursive ID allocation, and active-only `CONTEXT-MAP.md` + month hubs.
  - `templates/CONTEXT-MAP.md`, `templates/CONTEXT.md`, `templates/ADR.md`, `templates/TASK.md`, `templates/PR.md`: Align default relative paths and 7-column `ADRs` mapping row.
  - `scripts/lib/sync/host-bootstrap.ts` & `scripts/tests/host-bootstrap.test.ts`: Add `doc-path.ts` helper pointer in host `AGENTS.md`.
  - `docs/guide/workflow-guide.md`, `docs/guide/architecture-and-relationships.md`, `docs/guide/maintenance.md`, `README.md`, `AGENTS.md`: Document month/Sunday-week layout, `pnpm doc:path`, and `ADR-0023`.
  - `evals/context-to-plan/eval.json`, `scripts/lib/evals/deterministic-scenarios.ts`, `scripts/tests/eval-runner.test.ts`: Add deterministic scenario verifying Sunday-week bucketing, active-only `CONTEXT-MAP.md`, month hubs, and 1-to-1 link integrity.
- **Out of Scope:**
  - Changing historical ADR bodies beyond link updates already completed in Phase 02.
- **Applicable Rules & Principles:** [`type-safety.md`](../../../../../rules/typescript/common/type-safety.md), [`plain-writing.md`](../../../../../rules/global/plain-writing.md), [`naming-conventions.md`](../../../../../rules/global/naming-conventions.md), [`git-commit.md`](../../../../../rules/global/git-commit.md), [`pragmatic-design.md`](../../../../../rules/typescript/common/pragmatic-design.md), [`kiss.md`](../../../../../principles/kiss.md), [`single-responsibility.md`](../../../../../principles/single-responsibility.md)

## Tasks

- [x] 03.1: Update `context`, `adr`, and `plan` skills and references to call `doc-path.ts` and enforce `YYYY-MM/<sunday>/` paths under `ADR-0021` budgets.
- [x] 03.2: Update `templates/{CONTEXT-MAP,CONTEXT,ADR,TASK,PR}.md`, `host-bootstrap.ts`, and `host-bootstrap.test.ts`.
- [x] 03.3: Update `docs/guide/{workflow-guide,architecture-and-relationships,maintenance}.md`, `README.md`, and `AGENTS.md`.
- [x] 03.4: Add deterministic eval scenario `time-grouped-docs-and-synced-maps`, update `eval-runner.test.ts` (`13/13`), run `pnpm sync:indexes` + `pnpm format`, run `lint-copy.mjs --strict` across all touched docs/skills, and pass full CI verification.

## Verification

- **Checks:** `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval && pnpm check:rules -- --diff origin/main --strict && pnpm check:staleness && pnpm format:check` plus `lint-copy.mjs --strict`.
- **Test Cases:** All 12 skills stay `<= 80` lines / `<= 450` words; 13/13 eval scenarios pass; zero copy-lint or broken-link findings.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Keep existing eval scenario IDs intact and confirm `sync-skills.ts --dry-run` rewrites all exported skill links cleanly; revert commit if needed.
