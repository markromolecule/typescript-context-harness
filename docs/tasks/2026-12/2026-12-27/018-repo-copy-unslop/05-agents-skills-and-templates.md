---
title: "Clean Agents, Skills, and Templates"
type: phase
parent: "./TASK.md"
phase: "05"
task_branch: "refactor/018-repo-copy-unslop"
base_commit: "b91d9fe"
status: done
commit: ""
created: "2026-12-29"
tags: [task, phase, agents, skills, templates]
---

# Phase 05: Clean Agents, Skills, and Templates

## Objective

- Unslop all files in `agents/`, `skills/` (including references and category indexes), and `templates/` while honoring every schema and line budget.

## Prerequisites

- Phase `04` committed and green.
- Active branch must match `refactor/018-repo-copy-unslop` before editing files.

## Scope & Files

- **In Scope:**
  - `agents/*/AGENT.md` (6 agents) and `agents/README.md`
  - `skills/**/SKILL.md` (10 skills), `skills/**/references/*.md`, `skills/*/README.md`, and `skills/README.md`
  - `templates/*.md` (all 10 templates + `templates/README.md`)
- **Out of Scope:**
  - `README.md`, `AGENTS.md`, `docs/guide/`, and historical records.
  - Renaming skill folders, slash triggers (`/context`, `/review`), or agent IDs.
- **Applicable Rules & Principles:** [`rules/global/plain-writing.md`](../../../../../rules/global/plain-writing.md), [`principles/single-responsibility.md`](../../../../../principles/single-responsibility.md).

## Tasks

- [x] `05.1`: Unslop all 6 `agents/*/AGENT.md` files and `agents/README.md` without breaking bidirectional `AGENT.md` and `SKILL.md` links.
- [x] `05.2`: Unslop all 10 `SKILL.md` files, their `references/*.md` files, and skill category READMEs while keeping every `SKILL.md` <= 120 lines.
- [x] `05.3`: Unslop all `templates/*.md` files (removing em-dashes, inflated vocabulary, and filler while preserving YAML frontmatter keys and placeholders).
- [x] `05.4`: Run `pnpm sync:indexes` and verify `pnpm sync-skills -- --dry-run` works cleanly.

## Verification

- **Checks:** `lint-copy.mjs --strict` on `agents/`, `skills/`, and `templates/`, plus `pnpm sync:indexes && pnpm sync-skills -- --dry-run && pnpm test && pnpm validate:strict && pnpm format:check`.
- **Test Cases:** `agent-integrity`, `skill-integrity` (<= 120 lines, zero orphaned references), `agent-skill-links`, and `scaffolding.test.ts` all pass.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add <phase-files>`, zero `--no-verify`).

## Risks & Rollback

- Splitting long sentences in `SKILL.md` can add lines near the 120-line budget. Keep rewrites tighter so total line counts decrease.
