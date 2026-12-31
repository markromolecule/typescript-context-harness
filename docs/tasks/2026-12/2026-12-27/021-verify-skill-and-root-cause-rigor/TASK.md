---
title: "Add verify Skill, Root-Cause Protocol & Anti-Patch Static Rules"
type: task
task_id: "021"
status: done
created: "2026-12-30"
context_brief: "../../../../context/2026-12/2026-12-27/verify-skill-and-root-cause-rigor/CONTEXT.md"
target_branch: "main"
task_branch: "feat/021-verify-skill-and-root-cause-rigor"
base_commit: "d367b32"
approved_plan_hash: "8b33e5a22e830cafc4428f86b7bab2182b9d54b043bf9d91fb9f892773e2b5a8"
approved_at: "2026-12-30"
approved_by: "maintainer"
tags: [task, verify, testing, review, rules, workflow]
---

# 021: Add `verify` Skill, Root-Cause Protocol & Anti-Patch Static Rules

> **Token Budget:** Execution roadmap only (target <= 70 lines). Link `CONTEXT.md` and ADRs; never duplicate specs here.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`](../../../../context/2026-12/2026-12-27/verify-skill-and-root-cause-rigor/CONTEXT.md)
- **Accepted ADRs:** [`ADR-0020`](../../../../adr/2026-12/2026-12-27/ADR-0020-verify-stage-root-cause-protocol-and-prod-checks.md), [`ADR-0018`](../../../../adr/2026-12/2026-12-27/ADR-0018-two-checkpoint-automated-loop-and-hardened-gates.md), [`ADR-0019`](../../../../adr/2026-12/2026-12-27/ADR-0019-strict-rule-enforcement-and-hybrid-eval-runner.md)
- **Governing Rules & Principles:** [`type-safety.md`](../../../../../rules/typescript/common/type-safety.md), [`error-handling.md`](../../../../../rules/typescript/common/error-handling.md), [`pragmatic-design.md`](../../../../../rules/typescript/common/pragmatic-design.md), [`plain-writing.md`](../../../../../rules/global/plain-writing.md), [`git-commit.md`](../../../../../rules/global/git-commit.md), [`kiss.md`](../../../../../principles/kiss.md), [`single-responsibility.md`](../../../../../principles/single-responsibility.md)

## 2. Branch Allocation

| Field         | Value                                        |
| ------------- | -------------------------------------------- |
| Target Branch | `main`                                       |
| Task Branch   | `feat/021-verify-skill-and-root-cause-rigor` |
| Base Commit   | `d367b32`                                    |

## 3. Phases

| Phase | File                                                                                   | Goal                                                                               | Depends On | Verification                                                                                   | Commit    | Status |
| ----- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------- | --------- | ------ |
| `01`  | [`01-static-anti-patch-and-prod-rules.md`](./01-static-anti-patch-and-prod-rules.md)   | Add `.only`/`.skip`, `err.stack` leak, and `waitForTimeout` rules to `check-rules` | `-`        | `pnpm typecheck && node --test scripts/tests/ts-rule-checker.test.ts && pnpm format:check`     | `0854f70` | `done` |
| `02`  | [`02-verify-skill-and-root-cause-rigor.md`](./02-verify-skill-and-root-cause-rigor.md) | Create `verify` skill + playbook; strengthen `test`, `review`, `execute`, agents   | `01`       | `pnpm validate:strict && pnpm sync-skills -- --dry-run && pnpm format:check`                   | `605f6ef` | `done` |
| `03`  | [`03-host-bootstrap-evals-and-tests.md`](./03-host-bootstrap-evals-and-tests.md)       | Update `host-bootstrap.ts`, evals (`11` scenarios), and portable link tests        | `01, 02`   | `pnpm typecheck && pnpm test && pnpm eval -- --skip-static && pnpm check:rules -- --diff main` | `c5f6635` | `done` |
| `04`  | [`04-root-docs-guides-and-index-sync.md`](./04-root-docs-guides-and-index-sync.md)     | Align root docs/guides (`12` skills, `ADR-0020`), sync indexes, full sweep         | `03`       | `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval && pnpm format:check`        | `f80bfb4` | `done` |

## 4. Risks & Blockers

- Static regexes in `ts-rule-checker.ts` must stay single-purpose (CodeQL-safe) with zero false positives on strings, comments, or production CLI scripts.
- Every `SKILL.md` must stay `<= 120` lines (`pnpm validate:strict`) and pass `plain-writing.md`.

## 5. Approval & Completion Gate

- [x] Task branch created from fresh `origin/main` (`feat/021-verify-skill-and-root-cause-rigor`)
- [x] User approved phase breakdown at Checkpoint 1 (`approve-task.ts`)
- [x] All phases verified and committed atomically (`pnpm typecheck`, `pnpm test`, `pnpm validate:strict`, `pnpm eval`, `pnpm format:check`)
- [x] Per-phase commits reviewed (Checkpoint 2 Pre-PR Review Gate or explicit auto-ship) and ready for grouped PR into `main`
