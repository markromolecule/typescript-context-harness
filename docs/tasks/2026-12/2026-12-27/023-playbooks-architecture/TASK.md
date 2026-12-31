---
title: "Add Top-Level Playbooks Layer, Triad Links, Routing, and Quality Gates"
type: task
task_id: "023"
status: done
created: "2026-12-31"
context_brief: "../../../../context/2026-12/2026-12-27/playbooks-architecture/CONTEXT.md"
target_branch: "main"
task_branch: "feat/023-playbooks-architecture"
base_commit: "b67a91b"
approved_plan_hash: "e6d502f10eb2cb89de42b3a69e91705d122fdf046eb3190a2cdd2454d4bc3fc4"
approved_at: "2026-12-31"
approved_by: "joseph"
tags: [task, playbooks, schemas, routing, quality]
---

# 023: Add Top-Level Playbooks Layer, Triad Links, Routing, and Quality Gates

> **Token Budget:** Execution roadmap only (target <= 70 lines). Link `CONTEXT.md` and ADRs; never duplicate specs here.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`](../../../../context/2026-12/2026-12-27/playbooks-architecture/CONTEXT.md)
- **Accepted ADRs:** [`ADR-0022`](../../../../adr/2026-12/2026-12-27/ADR-0022-playbooks-architecture-and-quality-gates.md), [`ADR-0021`](../../../../adr/2026-12/2026-12-27/ADR-0021-production-skill-standards-and-quality-gates.md)
- **Governing Rules & Principles:** [`plain-writing.md`](../../../../../rules/global/plain-writing.md), [`naming-conventions.md`](../../../../../rules/global/naming-conventions.md), [`git-commit.md`](../../../../../rules/global/git-commit.md), [`type-safety.md`](../../../../../rules/typescript/common/type-safety.md), [`pragmatic-design.md`](../../../../../rules/typescript/common/pragmatic-design.md), [`kiss.md`](../../../../../principles/kiss.md), [`single-responsibility.md`](../../../../../principles/single-responsibility.md)

## 2. Branch Allocation

| Field         | Value                             |
| ------------- | --------------------------------- |
| Target Branch | `main`                            |
| Task Branch   | `feat/023-playbooks-architecture` |
| Base Commit   | `b67a91b`                         |

## 3. Phases

| Phase | File                                                                                                               | Goal                                                                                            | Depends On | Verification                                                                                                    | Commit    | Status |
| ----- | ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------------- | --------- | ------ |
| `01`  | [`01-playbook-schema-validator-and-starter-playbooks.md`](./01-playbook-schema-validator-and-starter-playbooks.md) | Add schema, shared plain-writing validator, `playbook-integrity.ts`, 4 starter playbooks, tests | `-`        | `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval -- --skip-static && pnpm format:check`        | `875992e` | `done` |
| `02`  | [`02-routing-scaffolding-and-host-bootstrap.md`](./02-routing-scaffolding-and-host-bootstrap.md)                   | Wire `playbooks/` into `resolve-context.ts`, `pnpm new playbook`, `bootstrap-host.ts`, tests    | `01`       | `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval -- --skip-static && pnpm format:check`        | `4bf7655` | `done` |
| `03`  | [`03-cross-links-docs-evals-and-copy-audit.md`](./03-cross-links-docs-evals-and-copy-audit.md)                     | Link triad across hub docs & guides, add eval check, run full `shut-up-shakespeare` & CI sweep  | `02`       | `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval && pnpm check:staleness && pnpm format:check` | `2f8dd17` | `done` |

## 4. Risks & Blockers

- Phase 01 ships schema, validator, `playbooks/README.md`, and the 4 starter playbooks together so `validate:strict` and pre-commit hooks stay green on commit 1.
- Preserve existing `resolve-context.ts`, `skill-integrity.ts`, and `host-bootstrap.ts` contracts while adding `playbooks/` support.

## 5. Approval & Completion Gate

- [x] Task branch created from fresh `origin/main` (`feat/023-playbooks-architecture`)
- [x] User approved phase breakdown at Checkpoint 1 (`approve-task.ts`)
- [x] All phases verified and committed atomically (`pnpm typecheck`, `pnpm test`, `pnpm validate:strict`, `pnpm eval`, `pnpm format:check`)
- [x] Per-phase commits reviewed (Checkpoint 2 Pre-PR Review Gate or explicit auto-ship) and ready for grouped PR into `main`
