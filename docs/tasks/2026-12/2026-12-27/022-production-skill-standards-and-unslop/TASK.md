---
title: "Standardize Production Skills, Unslop Copy & Enforce Quality Gates"
type: task
task_id: "022"
status: done
created: "2026-12-30"
context_brief: "../../../../context/2026-12/2026-12-27/production-skill-standards-and-unslop/CONTEXT.md"
target_branch: "main"
task_branch: "feat/022-production-skill-standards-and-unslop"
base_commit: "f110777"
approved_plan_hash: "b5a7c381e343cf2d6d1ca4e3054f15bfcc97076db7b8b22052bfad8b1c9ea645"
approved_at: "2026-12-30"
approved_by: "joseph"
tags: [task, skills, quality, plain-writing, validation]
---

# 022: Standardize Production Skills, Unslop Copy & Enforce Quality Gates

> **Token Budget:** Execution roadmap only (target <= 70 lines). Link `CONTEXT.md` and ADRs; never duplicate specs here.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`](../../../../context/2026-12/2026-12-27/production-skill-standards-and-unslop/CONTEXT.md)
- **Accepted ADRs:** [`ADR-0021`](../../../../adr/2026-12/2026-12-27/ADR-0021-production-skill-standards-and-quality-gates.md), [`ADR-0020`](../../../../adr/2026-12/2026-12-27/ADR-0020-verify-stage-root-cause-protocol-and-prod-checks.md)
- **Governing Rules & Principles:** [`plain-writing.md`](../../../../../rules/global/plain-writing.md), [`naming-conventions.md`](../../../../../rules/global/naming-conventions.md), [`git-commit.md`](../../../../../rules/global/git-commit.md), [`type-safety.md`](../../../../../rules/typescript/common/type-safety.md), [`pragmatic-design.md`](../../../../../rules/typescript/common/pragmatic-design.md), [`kiss.md`](../../../../../principles/kiss.md), [`single-responsibility.md`](../../../../../principles/single-responsibility.md)

## 2. Branch Allocation

| Field         | Value                                            |
| ------------- | ------------------------------------------------ |
| Target Branch | `main`                                           |
| Task Branch   | `feat/022-production-skill-standards-and-unslop` |
| Base Commit   | `f110777`                                        |

## 3. Phases

| Phase | File                                                                                             | Goal                                                                                       | Depends On | Verification                                                                                                    | Commit    | Status |
| ----- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ | ---------- | --------------------------------------------------------------------------------------------------------------- | --------- | ------ |
| `01`  | [`01-standardize-engineering-skills.md`](./01-standardize-engineering-skills.md)                 | Standardize & unslop all 6 engineering skills, references, `openai.yaml`, & index          | `-`        | `pnpm validate:strict && pnpm test && pnpm eval -- --skip-static && pnpm format:check`                          | `c3409c7` | `done` |
| `02`  | [`02-standardize-productivity-skills.md`](./02-standardize-productivity-skills.md)               | Standardize & unslop all 6 productivity skills, references, `openai.yaml`, & indexes       | `01`       | `pnpm validate:strict && pnpm test && pnpm eval -- --skip-static && pnpm format:check`                          | `a02a952` | `done` |
| `03`  | [`03-skill-schema-validator-and-scaffolding.md`](./03-skill-schema-validator-and-scaffolding.md) | Tighten `skill.schema.json`, `skill-integrity.ts` quality gates, `scaffolding.ts`, & tests | `01, 02`   | `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval -- --skip-static && pnpm format:check`        | `72331c5` | `done` |
| `04`  | [`04-docs-guides-and-index-sync.md`](./04-docs-guides-and-index-sync.md)                         | Align root docs, guides, `UNSLOP-MAP.md`, `scripts/README.md`, sync indexes, full sweep    | `03`       | `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval && pnpm check:staleness && pnpm format:check` | `05b7d48` | `done` |

## 4. Risks & Blockers

- Rewrite all 12 skills (Phases 01 and 02) before tightening `skill-integrity.ts` (Phase 03) so every phase commit passes pre-commit hooks cleanly.
- Preserve every string/link contract asserted in `deterministic-scenarios.ts`, `agent-skill-links.ts`, and `host-bootstrap.test.ts`.

## 5. Approval & Completion Gate

- [x] Task branch created from fresh `origin/main` (`feat/022-production-skill-standards-and-unslop`)
- [ ] User approved phase breakdown at Checkpoint 1 (`approve-task.ts`)
- [x] All phases verified and committed atomically (`pnpm typecheck`, `pnpm test`, `pnpm validate:strict`, `pnpm eval`, `pnpm format:check`)
- [x] Per-phase commits reviewed (Checkpoint 2 Pre-PR Review Gate or explicit auto-ship) and ready for grouped PR into `main`
