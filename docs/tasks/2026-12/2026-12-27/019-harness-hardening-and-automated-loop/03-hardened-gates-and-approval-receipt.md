---
title: "Hardened Workflow Gates, Plan-Hash Receipts & Pre-Ship Rule Wiring"
type: phase
parent: "./TASK.md"
phase: "03"
task_branch: "feat/019-harness-hardening-and-automated-loop"
base_commit: "afa6f0e"
status: done
commit: "bb0d6dd"
created: "2026-12-30"
tags: [task, phase, gates, security]
---

# Phase 03: Hardened Workflow Gates, Plan-Hash Receipts & Pre-Ship Rule Wiring

## Objective

- Close empty-task and self-attestation gate bypasses, and add `scripts/approve-task.ts` for SHA-256 plan-hash and optional HMAC receipts. Enforce phase rule coverage in `pre-execute`, plus complete phases and TS rule checks in `pre-ship`.

## Prerequisites

- Phases 01 and 02 (`01-license-and-checklist-routing.md`, `02-static-ts-rule-checker.md`).
- Active branch must match `feat/019-harness-hardening-and-automated-loop` before editing files.

## Scope & Files

- **In Scope:**
  - `scripts/lib/gates/approval-receipt.ts`: Canonical `plan_hash` (SHA-256 over `CONTEXT.md`, `TASK.md`, and phase files excluding volatile status/commit/approval fields) plus optional HMAC-SHA256 signing/verification (`CONTEXT_FACTORY_APPROVAL_SECRET`).
  - `scripts/approve-task.ts`: CLI writing `status: approved`, `approved_plan_hash`, `approved_at`, `approved_by`, and optional `approval_hmac` to `TASK.md`.
  - `scripts/lib/gates/pre-plan-gate.ts`: Allow `grill_status: auto-clear`; reject stub `CONTEXT.md` missing non-empty Goal/Scope/Evidence sections.
  - `scripts/lib/gates/pre-execute-gate.ts`: Reject `status: done`, validate `context_brief` via `checkPrePlanGate`, validate `target_branch`/`base_commit`, verify declared phase files exist with required sections and resolved rule coverage, and verify `approved_plan_hash` (+ HMAC when enabled).
  - `scripts/lib/gates/pre-ship-gate.ts` & `scripts/lib/gates/workflow-gates.ts` & `scripts/check-gates.ts`: Require all declared phases `status: done`, run `checkTypeScriptRules` on changed TS files during `pre-ship`, and add `--require-hmac`.
  - `package.json`: Add `"approve:task": "node scripts/approve-task.ts"`.
  - `scripts/tests/workflow-gates.test.ts`: Update and expand tests for every hardened gate invariant and approval-receipt edge case.
- **Out of Scope:**
  - Eval runner (Phase 04) and Markdown skill/doc updates (Phases 05-06).
- **Applicable Rules & Principles:** [`type-safety.md`](../../../../../rules/typescript/common/type-safety.md), [`pragmatic-design.md`](../../../../../rules/typescript/common/pragmatic-design.md), [`async-discipline.md`](../../../../../rules/typescript/common/async-discipline.md), [`error-handling.md`](../../../../../rules/typescript/common/error-handling.md), [`module-and-imports.md`](../../../../../rules/typescript/common/module-and-imports.md), [`runtime-validation.md`](../../../../../rules/typescript/common/runtime-validation.md), [`plain-writing.md`](../../../../../rules/global/plain-writing.md), [`kiss.md`](../../../../../principles/kiss.md), [`single-responsibility.md`](../../../../../principles/single-responsibility.md)

## Tasks

- [x] 03.1: Implement `scripts/lib/gates/approval-receipt.ts` and `scripts/approve-task.ts` with canonical SHA-256 `plan_hash` and `timingSafeEqual` HMAC verification.
- [x] 03.2: Harden `pre-plan-gate.ts` (`auto-clear` support + non-empty `CONTEXT.md` sections).
- [x] 03.3: Harden `pre-execute-gate.ts` (reject `status: done`, validate linked `CONTEXT.md`, phase files, required sections, resolved rule coverage, and plan hash / HMAC).
- [x] 03.4: Harden `pre-ship-gate.ts` and `scripts/check-gates.ts` (all phases `done`, TS rule audit on diff files, `--require-hmac` flag).
- [x] 03.5: Update `scripts/tests/workflow-gates.test.ts` with full positive and negative coverage for empty tasks, tampered plans, forged HMACs, missing rules, incomplete phases, and TS rule failures.

## Verification

- **Checks:** `pnpm typecheck && node --test scripts/tests/workflow-gates.test.ts && pnpm test && pnpm format:check`
- **Test Cases:** Empty `TASK.md` with `status: done` fails `pre-execute`; editing a phase task after approval breaks `approved_plan_hash`; marking phase `status: done` + `commit` preserves `approved_plan_hash`; forged or missing HMAC fails `--require-hmac`; incomplete phase or `any` violation fails `pre-ship`.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Canonical normalization must exclude only volatile progress fields (`status`, `commit`, approval metadata) so progress tracking never breaks `plan_hash`; revert phase commit if needed.
