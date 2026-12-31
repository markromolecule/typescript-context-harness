---
title: "Standardize and Unslop All 6 Productivity Skills"
type: phase
parent: "./TASK.md"
phase: "02"
task_branch: "feat/022-production-skill-standards-and-unslop"
base_commit: "f110777"
status: done
commit: "a02a952"
created: "2026-12-30"
tags: [task, phase, skills, productivity, plain-writing]
---

# Phase 02: Standardize and Unslop All 6 Productivity Skills

## Objective

- Rewrite all 6 productivity skills, `references/*.md`, `agents/openai.yaml`, and indexes to meet `ADR-0021` (`<= 80` lines, `<= 450` words, required `tags`, `verify` updates, canonical sections, and `shut-up-shakespeare` clean).

## Prerequisites

- Phase 01 (`01-standardize-engineering-skills.md`).
- Active branch must match `feat/022-production-skill-standards-and-unslop` before editing files.

## Scope & Files

- **In Scope:**
  - `skills/productivity/{to-ship,context,adr,plan,execute,ship}/SKILL.md`: Standardize anatomy (`## Role & Scope`, `## Workflow`, `## Output & Guards`), cut bloat to `<= 80` lines and `<= 450` words, add missing `tags`, update stale descriptions (`to-ship`, `execute`, `context`).
  - `skills/productivity/context/references/{discovery-readiness,handoff}.md`, `skills/productivity/plan/references/branching.md`, `skills/productivity/ship/references/pr-workflow.md`: De-duplicate against `SKILL.md` and trim fluff while keeping all runnable CLI commands, triage tables, and eval tokens.
  - `skills/productivity/*/agents/openai.yaml`: Tighten `short_description` (`<= 120` chars) and `default_prompt` (`<= 220` chars).
  - `skills/productivity/README.md` & `skills/README.md`: Fix stale `verify` omissions and sync via `node scripts/sync-indexes.ts`.
- **Out of Scope:**
  - Schema/validator changes (Phase 03), root docs/guides (Phase 04).
- **Applicable Rules & Principles:** [`plain-writing.md`](../../../../../rules/global/plain-writing.md), [`naming-conventions.md`](../../../../../rules/global/naming-conventions.md), [`git-commit.md`](../../../../../rules/global/git-commit.md), [`kiss.md`](../../../../../principles/kiss.md), [`single-responsibility.md`](../../../../../principles/single-responsibility.md)

## Tasks

- [x] 02.1: Rewrite `to-ship`, `context`, `adr`, `plan`, `execute`, and `ship` `SKILL.md` files to canonical anatomy (`<= 80` lines, `<= 450` words, required `tags`, crisp trigger descriptions, bidirectional agent links intact).
- [x] 02.2: Trim and de-duplicate `discovery-readiness.md`, `handoff.md`, `branching.md`, and `pr-workflow.md` while keeping all required CLI commands and eval invariants.
- [x] 02.3: Tighten all 6 `agents/openai.yaml` files (`short_description <= 120`, `default_prompt <= 220` chars), fix `skills/productivity/README.md` intro/links, and run `node scripts/sync-indexes.ts`.
- [x] 02.4: Verify `lint-copy.mjs --strict`, `pnpm validate:strict`, `pnpm test`, `pnpm eval -- --skip-static`, `pnpm sync-skills -- --dry-run`, and `pnpm format:check`.

## Verification

- **Checks:** `pnpm validate:strict && pnpm test && pnpm eval -- --skip-static && pnpm sync-skills -- --dry-run && pnpm format:check` plus `lint-copy.mjs --strict`.
- **Test Cases:** All 12 `SKILL.md` files `<= 80` lines and `<= 450` words; `branching.md` and `pr-workflow.md` eval invariants pass; exported `to-ship` and `verify` portable links pass in `host-bootstrap.test.ts`.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Keep `branching.md` (`git status --short`, `stash, commit, or abort`), `pr-workflow.md` (`gh pr checks --watch`, `git merge --abort`), and `to-ship` links (`../context/SKILL.md`, `../ship/SKILL.md`) intact; revert commit if needed.
