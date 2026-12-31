---
title: "Repo-Wide Copy Unslop (shut-up-shakespeare)"
type: task
task_id: "018"
status: done
created: "2026-12-29"
context_brief: "../../../../context/2026-12/2026-12-27/repo-copy-unslop/CONTEXT.md"
target_branch: "main"
task_branch: "refactor/018-repo-copy-unslop"
base_commit: "b91d9fe"
tags: [task, documentation, anti-slop]
---

# 018: Repo-Wide Copy Unslop (`shut-up-shakespeare`)

> **Token Budget:** Execution roadmap only (target <= 70 lines). Link `CONTEXT.md` rather than duplicating scope prose.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`](../../../../context/2026-12/2026-12-27/repo-copy-unslop/CONTEXT.md)
- **Accepted ADRs:** None required.
- **Governing Rules & Principles:** [`rules/global/git-commit.md`](../../../../../rules/global/git-commit.md), [`rules/typescript/common/pragmatic-design.md`](../../../../../rules/typescript/common/pragmatic-design.md), [`principles/kiss.md`](../../../../../principles/kiss.md), [`principles/single-responsibility.md`](../../../../../principles/single-responsibility.md).

## 2. Branch Allocation

| Field         | Value                           |
| ------------- | ------------------------------- |
| Target Branch | `main`                          |
| Task Branch   | `refactor/018-repo-copy-unslop` |
| Base Commit   | `b91d9fe`                       |

## 3. Phases

| Phase | File                                                                                     | Goal                                                        | Depends On | Verification                                                                                    | Commit    | Status |
| ----- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ---------- | ----------------------------------------------------------------------------------------------- | --------- | ------ |
| `01`  | [`01-scripts-separators-and-tests.md`](./01-scripts-separators-and-tests.md)             | Clean CLI strings, parser regex, evals, and tests           | `-`        | `pnpm sync:indexes && pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check` | `38dd2b7` | `done` |
| `02`  | [`02-principles-and-global-rules.md`](./02-principles-and-global-rules.md)               | Clean principles, global rules, and add `plain-writing.md`  | `01`       | `lint-copy.mjs --strict` + `pnpm sync:indexes && pnpm validate:strict && pnpm format:check`     | `62f72d9` | `done` |
| `03`  | [`03-typescript-rules-api-and-common.md`](./03-typescript-rules-api-and-common.md)       | Clean `rules/typescript/api/` and `common/`                 | `02`       | `lint-copy.mjs --strict` + `pnpm sync:indexes && pnpm validate:strict && pnpm format:check`     | `bc04393` | `done` |
| `04`  | [`04-typescript-rules-database-hooks-ui.md`](./04-typescript-rules-database-hooks-ui.md) | Clean `rules/typescript/database/`, `hooks/`, and `ui/`     | `03`       | `lint-copy.mjs --strict` + `pnpm sync:indexes && pnpm validate:strict && pnpm format:check`     | `a8e7fcc` | `done` |
| `05`  | [`05-agents-skills-and-templates.md`](./05-agents-skills-and-templates.md)               | Clean `agents/`, `skills/`, and `templates/`                | `04`       | `lint-copy.mjs --strict` + `pnpm sync:indexes && pnpm validate:strict && pnpm format:check`     | `3b6aa01` | `done` |
| `06`  | [`06-root-docs-guides-and-unslop-map.md`](./06-root-docs-guides-and-unslop-map.md)       | Clean root docs, guides, and add `docs/guide/UNSLOP-MAP.md` | `05`       | Full active `lint-copy.mjs --strict` + full `pnpm` suite                                        | `fbcf341` | `done` |

## 4. Risks & Blockers

- Changing `index-sync.ts` separator parsing without updating CLI `HELP_TEXT` and unit tests breaks `pnpm test`. Phase `01` updates them together.
- Editing skill or rule links can break `validate:strict` cross-references. Run `pnpm sync:indexes && pnpm validate:strict` after every phase.

## 5. Approval & Completion Gate

- [x] Task branch created and verified (`refactor/018-repo-copy-unslop`)
- [x] User approved phase breakdown before `execute` starts
- [x] All phases verified and committed atomically (`pnpm typecheck`, `pnpm format:check`, `pnpm validate:strict`, `pnpm test`)
- [x] Per-phase commits reviewed (Pre-PR Review Gate or explicit auto-ship) and ready for grouped PR into `main`
