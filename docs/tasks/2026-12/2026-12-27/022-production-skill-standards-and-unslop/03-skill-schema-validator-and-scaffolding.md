---
title: "Enforce Skill Schema, Validator Quality Gates & Scaffolding"
type: phase
parent: "./TASK.md"
phase: "03"
task_branch: "feat/022-production-skill-standards-and-unslop"
base_commit: "f110777"
status: done
commit: "72331c5"
created: "2026-12-30"
tags: [task, phase, schemas, validators, tests]
---

# Phase 03: Enforce Skill Schema, Validator Quality Gates & Scaffolding

## Objective

- Codify `ADR-0021` mechanically in `schemas/skill.schema.json`, `scripts/lib/validators/skill-integrity.ts`, and `scripts/lib/scaffolding.ts`, backed by unit tests proving failure sensitivity on every new check.

## Prerequisites

- Phases 01 and 02 (`01-standardize-engineering-skills.md`, `02-standardize-productivity-skills.md`) so all 12 skills pass the stricter rules before hooks run.
- Active branch must match `feat/022-production-skill-standards-and-unslop` before editing files.

## Scope & Files

- **In Scope:**
  - `schemas/skill.schema.json`: Require `tags` (`minItems: 1`) and bound `description` (`minLength: 20`, `maxLength: 260`).
  - `scripts/lib/validators/skill-integrity.ts`: Lower `MAX_SKILL_LINES` to `80`, add `MAX_SKILL_WORDS = 450`, enforce canonical `##` sections (`Role & Scope`, `Workflow`, `Output & Guards`), and cap `openai.yaml` lengths. Add CodeQL-safe plain-writing lint on `SKILL.md` and `references/*.md` (ignoring fenced and inline code).
  - `scripts/lib/scaffolding.ts`: Update `kind === "skill"` template to emit compliant frontmatter, canonical `##` sections, and concise `openai.yaml`.
  - `scripts/tests/skill-integrity.test.ts` (new) & `scripts/tests/scaffolding.test.ts`: Add positive and failure-seeking unit tests covering every quality check and scaffold contract.
- **Out of Scope:**
  - Root docs and guides (Phase 04).
- **Applicable Rules & Principles:** [`type-safety.md`](../../../../../rules/typescript/common/type-safety.md), [`error-handling.md`](../../../../../rules/typescript/common/error-handling.md), [`runtime-validation.md`](../../../../../rules/typescript/common/runtime-validation.md), [`async-discipline.md`](../../../../../rules/typescript/common/async-discipline.md), [`module-and-imports.md`](../../../../../rules/typescript/common/module-and-imports.md), [`pragmatic-design.md`](../../../../../rules/typescript/common/pragmatic-design.md), [`plain-writing.md`](../../../../../rules/global/plain-writing.md), [`naming-conventions.md`](../../../../../rules/global/naming-conventions.md), [`git-commit.md`](../../../../../rules/global/git-commit.md), [`kiss.md`](../../../../../principles/kiss.md), [`single-responsibility.md`](../../../../../principles/single-responsibility.md)

## Tasks

- [x] 03.1: Update `schemas/skill.schema.json` to require non-empty `tags` and bound `description` (`20..260` chars).
- [x] 03.2: Extend `scripts/lib/validators/skill-integrity.ts` with `MAX_SKILL_LINES = 80`, `MAX_SKILL_WORDS = 450`, canonical section checks, `openai.yaml` caps, and CodeQL-safe plain-writing lint across `SKILL.md` and `references/*.md`.
- [x] 03.3: Update `scripts/lib/scaffolding.ts` skill generator and add comprehensive tests in `scripts/tests/skill-integrity.test.ts` and `scripts/tests/scaffolding.test.ts`.
- [x] 03.4: Run `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval -- --skip-static && pnpm check:rules -- --diff origin/main --strict && pnpm format:check`.

## Verification

- **Checks:** `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval -- --skip-static && pnpm check:rules -- --diff origin/main --strict && pnpm format:check`
- **Test Cases:** Unit tests confirm violations (> 80 lines, > 450 words, missing section, oversized `openai.yaml`, em-dash, filler word) fail loudly while code blocks pass. All 12 skills pass `pnpm validate:strict`.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Keep all regexes single-purpose (CodeQL-safe) and skip fenced code blocks and inline code spans when linting banned words; revert commit if needed.
