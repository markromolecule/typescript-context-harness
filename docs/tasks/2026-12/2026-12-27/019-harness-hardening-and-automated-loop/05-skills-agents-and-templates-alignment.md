---
title: "Align Skills, Agents, Templates, Evals & Host Bootstrap"
type: phase
parent: "./TASK.md"
phase: "05"
task_branch: "feat/019-harness-hardening-and-automated-loop"
base_commit: "afa6f0e"
status: done
commit: "1be2fb8"
created: "2026-12-30"
tags: [task, phase, skills, agents, host-bootstrap]
---

# Phase 05: Align Skills, Agents, Templates, Evals & Host Bootstrap

## Objective

- Update skills, agents, templates, eval suites, and `host-bootstrap.ts` to enforce the 2-checkpoint automated loop (`ADR-0018`), host `pre-ship` + `archive-context.ts` parity, and 3-layer rule checks (`ADR-0019`).

## Prerequisites

- Phases 03 and 04 (`03-hardened-gates-and-approval-receipt.md`, `04-hybrid-eval-runner-and-ci.md`).
- Active branch must match `feat/019-harness-hardening-and-automated-loop` before editing files.

## Scope & Files

- **In Scope:**
  - `skills/productivity/{context,plan,execute,ship}/SKILL.md` and `skills/productivity/context/references/{handoff,discovery-readiness}.md`, `skills/productivity/ship/references/pr-workflow.md`.
  - `skills/engineering/{grill-with-docs,review}/SKILL.md`.
  - `agents/{pm-agent,architect-agent,pr-agent}/AGENT.md`.
  - `templates/{CONTEXT,TASK}.md`.
  - `scripts/lib/sync/host-bootstrap.ts` & `scripts/tests/host-bootstrap.test.ts`.
  - `evals/{context-to-plan,autonomous-delivery}/eval.json` (sync scenario text with 2-checkpoint loop and host `pre-ship`).
- **Out of Scope:**
  - Root `README.md`, `AGENTS.md`, and `docs/guide/*` updates (Phase 06).
- **Applicable Rules & Principles:** [`type-safety.md`](../../../../../rules/typescript/common/type-safety.md), [`pragmatic-design.md`](../../../../../rules/typescript/common/pragmatic-design.md), [`async-discipline.md`](../../../../../rules/typescript/common/async-discipline.md), [`error-handling.md`](../../../../../rules/typescript/common/error-handling.md), [`module-and-imports.md`](../../../../../rules/typescript/common/module-and-imports.md), [`runtime-validation.md`](../../../../../rules/typescript/common/runtime-validation.md), [`plain-writing.md`](../../../../../rules/global/plain-writing.md), [`git-commit.md`](../../../../../rules/global/git-commit.md), [`kiss.md`](../../../../../principles/kiss.md), [`single-responsibility.md`](../../../../../principles/single-responsibility.md)

## Tasks

- [x] 05.1: Update `context`, `grill-with-docs`, `plan`, `execute`, `review`, and `ship` skills + references for the 2-checkpoint loop, adaptive grilling (`auto-clear`), `approve-task.ts`, `resolve-context --checklist`, `check-rules.ts`, and host `pre-ship` + `archive-context.ts` (keep every `SKILL.md <= 120` lines).
- [x] 05.2: Update `pm-agent`, `architect-agent`, and `pr-agent` `AGENT.md` workflows and operating rules (keep only `sync-indexes.ts` factory-only).
- [x] 05.3: Update `templates/CONTEXT.md` (`auto-clear`), `templates/TASK.md` (approval metadata, `<= 70` lines), `scripts/lib/sync/host-bootstrap.ts`, and `scripts/tests/host-bootstrap.test.ts`.
- [x] 05.4: Update `evals/*/eval.json` scenarios if needed and verify `pnpm eval -- --skip-static` stays green.

## Verification

- **Checks:** `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval -- --skip-static && pnpm sync-skills -- --dry-run && pnpm format:check`
- **Test Cases:** All 10 `SKILL.md` files stay `<= 120` lines; `host-bootstrap.test.ts` asserts updated 2-checkpoint flow, `check-rules.ts`, and `check-gates.ts` lines; `validate:strict` passes with zero errors.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Keep every `SKILL.md` under 120 lines by placing detailed examples in `references/`; revert phase commit if needed.
