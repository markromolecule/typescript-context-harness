---
title: Unslop Audit Map
status: active
updated: 2026-12-30
copy_skill: shut-up-shakespeare
---

# Unslop Audit Map (`typescript-context-factory`)

Pointer index for the active-surface plain-writing audit governed by [`rules/global/plain-writing.md`](../../rules/global/plain-writing.md).

## 1. Audited Surfaces

| Surface                    | Path or Glob                                       | Status  | Last Lint  |
| -------------------------- | -------------------------------------------------- | ------- | ---------- |
| Root docs & guides         | `README.md`, `AGENTS.md`, `docs/guide/*.md`        | `clean` | 2026-12-29 |
| Principles & global rules  | `principles/*.md`, `rules/global/*.md`             | `clean` | 2026-12-29 |
| TypeScript rules           | `rules/typescript/**/*.md`                         | `clean` | 2026-12-29 |
| Agents, skills & templates | `agents/**`, `skills/**/*.md`, `templates/*.md`    | `clean` | 2026-12-30 |
| Scripts & evals            | `scripts/**/*.ts`, `scripts/README.md`, `evals/**` | `clean` | 2026-12-29 |

## 2. Verified Fact Pointers

| Topic                 | Verified Fact                                                    | Source (`path:line`)                              |
| --------------------- | ---------------------------------------------------------------- | ------------------------------------------------- |
| Skill budget          | Max 80 lines & 450 words per `SKILL.md` (`ADR-0021`)             | `scripts/lib/validators/skill-integrity.ts:13-14` |
| Gate line budgets     | `CONTEXT-MAP` <= 60, `CONTEXT` <= 120, `ADR` <= 80, `TASK` <= 70 | `scripts/lib/gates/gate-helpers.ts:16-21`         |
| UI motion cap         | Standard UI transitions stay under `300ms`                       | `rules/typescript/ui/frontend.md:34`              |
| Script summary parser | Extracts CLI `HELP_TEXT` after `.ts - ` or `.ts — `              | `scripts/lib/sync/index-sync.ts:66`               |
| Plain-writing rule    | `alwaysApply: false`, routed by file/layer                       | `rules/global/plain-writing.md:5-7`               |

## 3. Exempt Paths

Intentionally skipped as immutable history or exact upstream identifiers:

- Shipped task plans (`docs/tasks/001-*` through `017-*`) and archived contexts (`docs/context/*-2026-12-17..21/`).
- Accepted and superseded historical ADRs (`docs/adr/ADR-0001` through `ADR-0017`).
- Literal remote repo URLs containing `typescript-context-harness.git` (`README.md:21`, `docs/guide/submodule-setup.md:20`).
- Backwards-compatible regex character class `[-—]` in `scripts/lib/sync/index-sync.ts:66`.
