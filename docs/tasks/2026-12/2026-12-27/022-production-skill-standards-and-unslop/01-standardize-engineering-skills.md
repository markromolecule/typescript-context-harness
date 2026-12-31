---
title: "Standardize and Unslop All 6 Engineering Skills"
type: phase
parent: "./TASK.md"
phase: "01"
task_branch: "feat/022-production-skill-standards-and-unslop"
base_commit: "f110777"
status: done
commit: "c3409c7"
created: "2026-12-30"
tags: [task, phase, skills, engineering, plain-writing]
---

# Phase 01: Standardize and Unslop All 6 Engineering Skills

## Objective

- Rewrite all 6 engineering skills, their `references/*.md`, their `agents/openai.yaml`, and `skills/engineering/README.md` to meet `ADR-0021` (`<= 80` lines, `<= 450` words, required `tags`, `20..260`-char trigger-clear `description`, canonical sections, zero duplication, and `shut-up-shakespeare` Pass 1 + Pass 2 clean).

## Prerequisites

- Approved `TASK.md` and `pre-execute` gate passing on `feat/022-production-skill-standards-and-unslop`.

## Scope & Files

- **In Scope:**
  - `skills/engineering/{grill-with-docs,refactor,review,test,ui-ux,verify}/SKILL.md`: Standardize anatomy (`## Role & Scope`, `## Workflow`, `## Output & Guards`), cut bloat to `<= 80` lines and `<= 450` words, add missing `tags`, tighten descriptions (`Use when / Do not use`), replace hardcoded rule dump in `refactor` with `resolve-context.ts`.
  - `skills/engineering/{review,test,ui-ux,verify}/references/*.md`: Trim repetition, walls of text, and Pass 2 fluff while keeping all checklists, commands, and eval-asserted invariants intact.
  - `skills/engineering/*/agents/openai.yaml`: Tighten `short_description` (`<= 120` chars) and `default_prompt` (`<= 220` chars).
  - `skills/engineering/README.md`: Sync via `node scripts/sync-indexes.ts`.
- **Out of Scope:**
  - Productivity skills (Phase 02), schema/validator changes (Phase 03), root docs/guides (Phase 04).
- **Applicable Rules & Principles:** [`plain-writing.md`](../../../../../rules/global/plain-writing.md), [`naming-conventions.md`](../../../../../rules/global/naming-conventions.md), [`git-commit.md`](../../../../../rules/global/git-commit.md), [`kiss.md`](../../../../../principles/kiss.md), [`single-responsibility.md`](../../../../../principles/single-responsibility.md)

## Tasks

- [x] 01.1: Rewrite `grill-with-docs`, `refactor`, `review`, `test`, `ui-ux`, and `verify` `SKILL.md` files to canonical anatomy (`<= 80` lines, `<= 450` words, required `tags`, crisp trigger descriptions, bidirectional agent links intact).
- [x] 01.2: Trim and unslop `review-checklist.md`, `adversarial-testing.md`, `design-grill-and-ux.md`, `external-sources.md`, and `verification-playbook.md` (zero duplication with `SKILL.md`).
- [x] 01.3: Tighten all 6 `agents/openai.yaml` files (`short_description <= 120`, `default_prompt <= 220` chars) and sync `skills/engineering/README.md`.
- [x] 01.4: Verify `lint-copy.mjs --strict`, `pnpm validate:strict`, `pnpm test`, `pnpm eval -- --skip-static`, and `pnpm format:check`.

## Verification

- **Checks:** `pnpm validate:strict && pnpm test && pnpm eval -- --skip-static && pnpm format:check` plus `lint-copy.mjs --strict` and word/line audit script.
- **Test Cases:** All 6 engineering `SKILL.md` files `<= 80` lines and `<= 450` words; zero broken links or agent mismatches; `verify` deterministic eval passes; zero `lint-copy.mjs --strict` findings.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Keep all `agents/*/AGENT.md` bidirectional links and `verification-playbook.md` tokens (`Symptom`, `Root Cause`, `System Impact`, `Permanent Fix`, `/healthz`, `waitForTimeout`) intact; revert commit if needed.
