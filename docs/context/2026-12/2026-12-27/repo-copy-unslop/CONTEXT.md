---
feature: repo-copy-unslop
date: 2026-12-29
status: shipped
grill_status: completed
owner: pm-agent
reviewers: [architect-agent]
contextMap: ../../../CONTEXT-MAP.md
---

# Context: Repo-Wide Copy Unslop (`shut-up-shakespeare`)

> **Token Budget:** High-signal brief only (target <= 120 lines). Link to evidence and ADRs rather than pasting prose.

## 1. Goal & Measurable Success

- **Problem:** Active factory docs, skills, agents, rules, principles, templates, and CLI help text contain em-dashes, inflated vocabulary, long sentences, and redundant prose. A full scan with `lint-copy.mjs --strict` flagged 85 active `.md` files (423 errors), 1 eval JSON file, and CLI strings in `scripts/`.
- **User Value:** Maintainers and AI agents read shorter, direct instructions with lower token cost and zero hype.
- **Success Criteria:**
  - All active surfaces pass `lint-copy.mjs --strict` (0 errors, 0 warnings at `--max-words 25`).
  - Pass 2 deletion review removes redundant intros, summaries, padded triads, and hype without losing technical rules or contracts.
  - New `rules/global/plain-writing.md` (`alwaysApply: false`) and `docs/guide/UNSLOP-MAP.md` record plain-language rules and audited surfaces.
  - `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check` passes cleanly.

## 2. Actors, Ownership & Boundaries

| Actor / System            | Permissions / Authority                                                          | Boundary Touched                                               |
| ------------------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Repo maintainer (user)    | Approves scope, plan, and Pre-PR gate                                            | All active Markdown, `evals/`, and `scripts/` strings          |
| AI coding agents          | Consume `AGENTS.md`, `skills/`, `agents/`, `rules/`, `principles/`, `templates/` | Skill sync, context routing, workflow gates                    |
| Validation & sync scripts | Enforce schemas, links, line limits, and `README.md` index tables                | `scripts/lib/sync/index-sync.ts`, `schemas/`, `scripts/tests/` |

## 3. Scope & Non-Goals

- **In Scope (Confirmed 2026-12-29):**
  - Active Markdown surfaces: `README.md`, `AGENTS.md`, `docs/guide/`, `agents/`, `skills/`, `rules/`, `principles/`, `templates/`, `evals/README.md`, and `evals/autonomous-delivery/eval.json`.
  - `scripts/` CLI `HELP_TEXT`, output separators (`context-resolver.ts`, `context-archive.ts`), `index-sync.ts` summary parser regex, and affected unit tests.
  - Add `rules/global/plain-writing.md` (`alwaysApply: false`, file/layer routed) and `docs/guide/UNSLOP-MAP.md` (auto-indexed in `docs/guide/README.md`), with zero external linter dependencies or CI gates.
  - Revert the unstaged `text` to `mermaid` edit in `docs/guide/architecture-and-relationships.md:11` before branching from `origin/main`.
  - Re-sync generated `README.md` index blocks (`pnpm sync:indexes`) and verify all schemas, tests, and formatting.
- **Non-Goals (Explicitly Excluded):**
  - Historical records stay immutable: shipped `docs/tasks/001..017`, archived `docs/context/*` briefs, and accepted/superseded `docs/adr/ADR-0001..0017`.
  - No external linter vendoring, no new CI workflow gate, and no script logic changes beyond separator parsing and tests.
  - No changes to `DESIGN.md` visual rules, CSS tokens, or literal repo URLs containing `harness` (`README.md:21`, `docs/guide/submodule-setup.md:20`).

## 4. Key Scenarios & Recovery

| Scenario             | Trigger                                              | Expected Outcome                                           | Failure / Recovery                                             |
| -------------------- | ---------------------------------------------------- | ---------------------------------------------------------- | -------------------------------------------------------------- |
| Active prose cleanup | Rewrite copy across scoped directories               | Zero `lint-copy.mjs --strict` errors and lower line counts | Re-run linter per file before each phase commit                |
| CLI separator update | Replace `—` with `-` in `scripts/` strings           | `index-sync.ts` extracts summaries and unit tests pass     | Update `index-sync.ts:66`, formatters, and tests in one phase  |
| Index sync drift     | Rule, agent, skill, or script summaries change       | `pnpm sync:indexes` updates `README.md` tables cleanly     | `pnpm validate:strict` fails on broken or missing links        |
| Stale branch start   | `HEAD` is merged `feat/017-per-phase-atomic-commits` | `plan` branches cleanly from fresh `origin/main`           | Revert `docs/guide/architecture-and-relationships.md:11` first |

## 5. Evidence Inventory (Links Only)

| Source (`path:line`)                                       | State      | Fact & Consequence                                                                                                   |
| ---------------------------------------------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------- |
| `lint-copy.mjs --strict` active scan                       | `verified` | 85 active `.md` files fail (423 errors); `evals/autonomous-delivery/eval.json:128` has 1 em-dash.                    |
| Historical scan (`docs/tasks`, `docs/context`, `docs/adr`) | `verified` | 110 files (842 errors) excluded as immutable historical records.                                                     |
| `rules/typescript/ui/frontend.md:19-125`                   | `verified` | 34 lint errors, redundant summaries (lines 62, 76, 98), and `<300ms` vs `300-400ms` duration conflict.               |
| `scripts/lib/sync/index-sync.ts:66`                        | `verified` | Parses CLI summaries with `".ts — "`; coupled with `context-resolver.ts:230`, `context-archive.ts:153`, and 2 tests. |
| `docs/guide/architecture-and-relationships.md:11`          | `verified` | Unstaged edit changes ` ```text ` to ` ```mermaid ` around an ASCII diagram; user confirmed revert.                  |
| `git rev-parse HEAD` vs `origin/main`                      | `verified` | `HEAD` is merged into `origin/main`; `HEAD..origin/main` only touches `package.json` and `pnpm-lock.yaml`.           |

## 6. Linked Decisions & Supporting Docs

- **ADRs:** None required (no external dependencies, schema changes, or hard-to-reverse architecture forks).
- **Supporting Docs:** `docs/guide/UNSLOP-MAP.md` (created during execution to track audited surfaces and exemptions).

## 7. Open Unknowns & Blockers

None. All scope, script, rule, and branching questions were resolved during grilling on 2026-12-29.

## 8. Ready Gate & `plan` Handoff

- [x] Success criteria, scope, and non-goals explicitly confirmed by user (`2026-12-29`)
- [x] `grill-with-docs` completed (`grill_status: completed`)
- [x] Every material architecture fork recorded via `adr`, approved by user (`status: accepted`), and linked above (0 forks)
- [x] Resolved Q&A pruned; brief is ready for `plan` handoff
