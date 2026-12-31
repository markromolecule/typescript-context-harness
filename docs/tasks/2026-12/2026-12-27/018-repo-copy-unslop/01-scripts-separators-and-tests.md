---
title: "Clean Scripts CLI Strings, Separators, Evals, and Tests"
type: phase
parent: "./TASK.md"
phase: "01"
task_branch: "refactor/018-repo-copy-unslop"
base_commit: "b91d9fe"
status: done
commit: ""
created: "2026-12-29"
tags: [task, phase, scripts, evals]
---

# Phase 01: Clean Scripts CLI Strings, Separators, Evals, and Tests

## Objective

- Replace em-dashes in `scripts/` CLI help text, formatters, parser regex, tests, and `evals/` while auditing script comments for bloat.

## Prerequisites

- None.
- Active branch must match `refactor/018-repo-copy-unslop` before editing files.

## Scope & Files

- **In Scope:**
  - `scripts/*.ts` (`archive-context.ts`, `bootstrap-host.ts`, `check-gates.ts`, `check-staleness.ts`, `resolve-context.ts`, `sync-skills.ts`, `validate.ts`, and any other CLI `HELP_TEXT` strings)
  - `scripts/lib/sync/index-sync.ts` (update `HELP_TEXT` summary regex at line 66 to accept `-` or `—`)
  - `scripts/lib/routing/context-resolver.ts` and `scripts/lib/sync/context-archive.ts` (replace `—` output separators and table placeholders with `-`)
  - `scripts/tests/*.test.ts` (update separator assertions in `context-resolver.test.ts`, `context-archive.test.ts`, and any related tests)
  - `scripts/README.md` (synced via `pnpm sync:indexes`)
  - `evals/README.md` and `evals/autonomous-delivery/eval.json`
- **Out of Scope:**
  - `principles/`, `rules/`, `agents/`, `skills/`, `templates/`, `docs/guide/`, and root Markdown docs.
  - Runtime behavior changes beyond separator characters.
- **Applicable Rules & Principles:** [`rules/typescript/common/type-safety.md`](../../../../../rules/typescript/common/type-safety.md), [`rules/typescript/common/pragmatic-design.md`](../../../../../rules/typescript/common/pragmatic-design.md), [`principles/kiss.md`](../../../../../principles/kiss.md).

## Tasks

- [x] `01.1`: Replace `—` with `-` in CLI `HELP_TEXT` headers and formatter outputs across `scripts/`.
- [x] `01.2`: Update `scripts/lib/sync/index-sync.ts:66` regex and unit tests in `scripts/tests/` so summary extraction and assertions pass cleanly.
- [x] `01.3`: Audit `scripts/**/*.ts` comments for Pass 2 syntax narration or boilerplate JSDoc and trim any filler.
- [x] `01.4`: Clean `evals/README.md` and `evals/autonomous-delivery/eval.json:128` and run `pnpm sync:indexes`.

## Verification

- **Checks:** `pnpm sync:indexes && pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check` plus `lint-copy.mjs --strict` on `scripts/` and `evals/README.md`.
- **Test Cases:** `index-sync` extracts CLI summaries from `.ts - <summary>`; `context-resolver` formats `- <rule> - <desc>`; `context-archive` writes `-` empty cells; zero em-dashes remain in `scripts/` and `evals/`.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add <phase-files>`, zero `--no-verify`).

## Risks & Rollback

- Regex mismatch in `index-sync.ts` could fall back to generic script summaries in `scripts/README.md`. Verify `scripts/README.md` diff and `graph-and-index-sync.test.ts` before committing.
