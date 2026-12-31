---
title: "Gate Hardening, 3-Layer Rule Checks, Hybrid Eval Runner & 2-Checkpoint Loop"
type: task
task_id: "019"
status: done
created: "2026-12-30"
context_brief: "../../../../context/2026-12/2026-12-27/harness-hardening-and-automated-loop/CONTEXT.md"
target_branch: "main"
task_branch: "feat/019-harness-hardening-and-automated-loop"
base_commit: "afa6f0e"
tags: [task, gates, rules, evals, workflow, license]
approved_plan_hash: "a74e6376d643ee29c91e6e9aeed51905122462043efb7aa98c905d151c56f4c5"
approved_at: "2026-12-30"
approved_by: "maintainer"
---

# 019: Gate Hardening, 3-Layer Rule Checks, Hybrid Eval Runner & 2-Checkpoint Loop

> **Token Budget:** Execution roadmap only (target <= 70 lines). Link `CONTEXT.md` and ADRs; never duplicate specs here.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`](../../../../context/2026-12/2026-12-27/harness-hardening-and-automated-loop/CONTEXT.md)
- **Accepted ADRs:** [`ADR-0018`](../../../../adr/2026-12/2026-12-27/ADR-0018-two-checkpoint-automated-loop-and-hardened-gates.md), [`ADR-0019`](../../../../adr/2026-12/2026-12-27/ADR-0019-strict-rule-enforcement-and-hybrid-eval-runner.md)
- **Governing Rules & Principles:** [`type-safety.md`](../../../../../rules/typescript/common/type-safety.md), [`pragmatic-design.md`](../../../../../rules/typescript/common/pragmatic-design.md), [`async-discipline.md`](../../../../../rules/typescript/common/async-discipline.md), [`module-and-imports.md`](../../../../../rules/typescript/common/module-and-imports.md), [`plain-writing.md`](../../../../../rules/global/plain-writing.md), [`git-commit.md`](../../../../../rules/global/git-commit.md), [`kiss.md`](../../../../../principles/kiss.md), [`single-responsibility.md`](../../../../../principles/single-responsibility.md)

## 2. Branch Allocation

| Field         | Value                                           |
| ------------- | ----------------------------------------------- |
| Target Branch | `main`                                          |
| Task Branch   | `feat/019-harness-hardening-and-automated-loop` |
| Base Commit   | `afa6f0e`                                       |

## 3. Phases

| Phase | File                                                                                           | Goal                                                                       | Depends On | Verification                                                                                    | Commit    | Status |
| ----- | ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ---------- | ----------------------------------------------------------------------------------------------- | --------- | ------ |
| `01`  | [`01-license-and-checklist-routing.md`](./01-license-and-checklist-routing.md)                 | Add MIT `LICENSE` and `resolve-context.ts --checklist` inline rule bullets | `-`        | `pnpm typecheck && node --test scripts/tests/context-resolver.test.ts`                          | `a93c7ff` | `done` |
| `02`  | [`02-static-ts-rule-checker.md`](./02-static-ts-rule-checker.md)                               | Build zero-dep `scripts/check-rules.ts` TS diff auditor with allowlists    | `01`       | `pnpm typecheck && node --test scripts/tests/ts-rule-checker.test.ts`                           | `7239682` | `done` |
| `03`  | [`03-hardened-gates-and-approval-receipt.md`](./03-hardened-gates-and-approval-receipt.md)     | Harden gates, add `approve-task.ts` plan-hash/HMAC, wire rule checks       | `01, 02`   | `pnpm typecheck && node --test scripts/tests/workflow-gates.test.ts && pnpm test`               | `bb0d6dd` | `done` |
| `04`  | [`04-hybrid-eval-runner-and-ci.md`](./04-hybrid-eval-runner-and-ci.md)                         | Build hybrid `scripts/run-evals.ts` (`pnpm eval`) and wire `ci.yml`        | `03`       | `pnpm typecheck && node --test scripts/tests/eval-runner.test.ts && pnpm eval -- --skip-static` | `54d6439` | `done` |
| `05`  | [`05-skills-agents-and-templates-alignment.md`](./05-skills-agents-and-templates-alignment.md) | Align skills, agents, templates, evals, and `host-bootstrap.ts`            | `03, 04`   | `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm sync-skills -- --dry-run`          | `1be2fb8` | `done` |
| `06`  | [`06-root-docs-guides-and-index-sync.md`](./06-root-docs-guides-and-index-sync.md)             | Align root docs and guides, sync indexes, and run full verification sweep  | `05`       | `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval && pnpm format:check`         | `49eeefc` | `done` |

## 4. Risks & Blockers

- Static TS rule checks must ignore strings and comments to avoid false positives on regex or test literals.
- Every `SKILL.md` must stay `<= 120` lines (`pnpm validate:strict`) and prose must pass `plain-writing.md`.

## 5. Approval & Completion Gate

- [x] Task branch created from fresh `origin/main` (`feat/019-harness-hardening-and-automated-loop`)
- [x] User approved phase breakdown before `execute` starts
- [x] All phases verified and committed atomically (`pnpm typecheck`, `pnpm test`, `pnpm validate:strict`, `pnpm eval`, `pnpm format:check`)
- [x] Per-phase commits reviewed (Pre-PR Review Gate or explicit auto-ship) and ready for grouped PR into `main`
