---
title: "Add to-ship Workflow Wrapper Skill and Align Related Docs"
type: task
task_id: "020"
status: done
created: "2026-12-30"
context_brief: "../../../../context/2026-12/2026-12-27/to-ship-workflow-wrapper/CONTEXT.md"
target_branch: "main"
task_branch: "feat/020-to-ship-workflow-wrapper"
base_commit: "a635868"
approved_plan_hash: "614d3e9022244b60a2a1d6d142a4215cb90416fbfe9466e8ab1e6d5d62ed5e0f"
approved_at: "2026-12-30"
approved_by: "maintainer"
tags: [task, skills, workflow, to-ship]
---

# 020: Add `to-ship` Workflow Wrapper Skill and Align Related Docs

> **Token Budget:** Execution roadmap only (target <= 70 lines). Link `CONTEXT.md` and ADRs; never duplicate specs here.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`](../../../../context/2026-12/2026-12-27/to-ship-workflow-wrapper/CONTEXT.md)
- **Accepted ADRs:** [`ADR-0018`](../../../../adr/2026-12/2026-12-27/ADR-0018-two-checkpoint-automated-loop-and-hardened-gates.md), [`ADR-0019`](../../../../adr/2026-12/2026-12-27/ADR-0019-strict-rule-enforcement-and-hybrid-eval-runner.md)
- **Governing Rules & Principles:** [`type-safety.md`](../../../../../rules/typescript/common/type-safety.md), [`pragmatic-design.md`](../../../../../rules/typescript/common/pragmatic-design.md), [`plain-writing.md`](../../../../../rules/global/plain-writing.md), [`git-commit.md`](../../../../../rules/global/git-commit.md), [`kiss.md`](../../../../../principles/kiss.md), [`single-responsibility.md`](../../../../../principles/single-responsibility.md)

## 2. Branch Allocation

| Field         | Value                               |
| ------------- | ----------------------------------- |
| Target Branch | `main`                              |
| Task Branch   | `feat/020-to-ship-workflow-wrapper` |
| Base Commit   | `a635868`                           |

## 3. Phases

| Phase | File                                                                               | Goal                                                                        | Depends On | Verification                                                                                   | Commit    | Status |
| ----- | ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------- | --------- | ------ |
| `01`  | [`01-to-ship-skill-and-agent-wiring.md`](./01-to-ship-skill-and-agent-wiring.md)   | Create `skills/productivity/to-ship/` and wire core agents & `context`      | `-`        | `pnpm validate:strict && pnpm sync-skills -- --dry-run && pnpm format:check`                   | `840b3fe` | `done` |
| `02`  | [`02-host-bootstrap-evals-and-tests.md`](./02-host-bootstrap-evals-and-tests.md)   | Update `host-bootstrap.ts`, eval suites, and regression tests for `to-ship` | `01`       | `pnpm typecheck && pnpm test && pnpm eval -- --skip-static && pnpm check:rules -- --diff main` | `23ce7df` | `done` |
| `03`  | [`03-root-docs-guides-and-index-sync.md`](./03-root-docs-guides-and-index-sync.md) | Promote `/to-ship` in root docs/guides, update counts (`11`), sync indexes  | `02`       | `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval && pnpm format:check`        | `eeca180` | `done` |

## 4. Risks & Blockers

- `to-ship/SKILL.md` must stay `<= 120` lines, pass `validate:strict` bidirectional agent links, and keep prose compliant with `plain-writing.md`.

## 5. Approval & Completion Gate

- [x] Task branch created from fresh `origin/main` (`feat/020-to-ship-workflow-wrapper`)
- [x] User approved Context and phase breakdown at Checkpoint 1 (`approve-task.ts`)
- [x] All phases verified and committed atomically (`pnpm typecheck`, `pnpm test`, `pnpm validate:strict`, `pnpm eval`, `pnpm format:check`)
- [x] Per-phase commits reviewed (Checkpoint 2 Pre-PR Review Gate or explicit auto-ship) and ready for grouped PR into `main`
