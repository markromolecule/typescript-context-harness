---
title: "Add Time-Grouped Docs Hierarchy (Month/Sunday-Week) and Synced Maps"
type: task
task_id: "024"
status: approved
created: "2026-12-31"
context_brief: "../../../../context/2026-12/2026-12-27/time-grouped-docs/CONTEXT.md"
target_branch: "main"
task_branch: "feat/024-time-grouped-docs"
base_commit: "2230380"
approved_plan_hash: "6e441b6fbe1a5f68c30d364f48bf626cb912af29b9cd67eeab3087e0d678396f"
approved_at: "2026-12-31"
approved_by: "joseph"
tags: [task, docs, indexing, traceability, workflow]
---

# 024: Add Time-Grouped Docs Hierarchy (Month/Sunday-Week) and Synced Maps

> **Token Budget:** Execution roadmap only (target <= 70 lines). Link `CONTEXT.md` and ADRs; never duplicate specs here.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`](../../../../context/2026-12/2026-12-27/time-grouped-docs/CONTEXT.md)
- **Accepted ADRs:** [`ADR-0023`](../../../../adr/2026-12/2026-12-27/ADR-0023-time-grouped-docs-and-synced-maps.md), [`ADR-0013`](../../../../adr/2026-12/2026-12-20/ADR-0013-context-map-archival-and-scoped-routing.md)
- **Governing Rules & Principles:** [`plain-writing.md`](../../../../../rules/global/plain-writing.md), [`naming-conventions.md`](../../../../../rules/global/naming-conventions.md), [`git-commit.md`](../../../../../rules/global/git-commit.md), [`type-safety.md`](../../../../../rules/typescript/common/type-safety.md), [`pragmatic-design.md`](../../../../../rules/typescript/common/pragmatic-design.md), [`kiss.md`](../../../../../principles/kiss.md), [`single-responsibility.md`](../../../../../principles/single-responsibility.md)

## 2. Branch Allocation

| Field         | Value                        |
| ------------- | ---------------------------- |
| Target Branch | `main`                       |
| Task Branch   | `feat/024-time-grouped-docs` |
| Base Commit   | `2230380`                    |

## 3. Phases

| Phase | File                                                                                                         | Goal                                                                                                  | Depends On | Verification                                                                                                    | Commit | Status    |
| ----- | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------------- | ------ | --------- |
| `01`  | [`01-time-bucket-helper-and-recursive-validators.md`](./01-time-bucket-helper-and-recursive-validators.md)   | Add Sunday-week helper & CLI, recursive validators, month-hub sync, scaffolding, archival, unit tests | `-`        | `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval -- --skip-static && pnpm format:check`        | `-`    | `done`    |
| `02`  | [`02-migrate-existing-docs-and-sync-maps.md`](./02-migrate-existing-docs-and-sync-maps.md)                   | Migrate `001..024` tasks/contexts & `ADR-0001..0023`, rewrite links, slim `CONTEXT-MAP.md`, sync hubs | `01`       | `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval -- --skip-static && pnpm format:check`        | `-`    | `done`    |
| `03`  | [`03-skills-templates-guides-evals-and-copy-audit.md`](./03-skills-templates-guides-evals-and-copy-audit.md) | Update `context`/`adr`/`plan` skills, templates, guides, `host-bootstrap`, evals, & copy lint sweep   | `02`       | `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval && pnpm check:staleness && pnpm format:check` | `-`    | `planned` |

## 4. Risks & Blockers

- Phase 01 supports both legacy flat and `YYYY-MM/<sunday>/` layouts so pre-commit hooks pass before Phase 02 migrates `001..024`.
- Phase 02 moves files and rewrites every relative link atomically so `pnpm validate:strict` verifies zero broken links on commit.

## 5. Approval & Completion Gate

- [x] Task branch created from fresh `origin/main` (`feat/024-time-grouped-docs`)
- [x] User approved phase breakdown at Checkpoint 1 (`approve-task.ts`)
- [ ] All phases verified and committed atomically (`pnpm typecheck`, `pnpm test`, `pnpm validate:strict`, `pnpm eval`, `pnpm format:check`)
- [ ] Per-phase commits reviewed (Checkpoint 2 Pre-PR Review Gate or explicit auto-ship) and ready for grouped PR into `main`
