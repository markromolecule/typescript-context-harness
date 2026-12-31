---
feature: time-grouped-docs
date: 2026-12-31
status: shipped
grill_status: completed
owner: pm-agent
reviewers: [architect-agent]
contextMap: ../../../CONTEXT-MAP.md
---

# Context: Time-Grouped Docs Hierarchy and Synced Traceability Maps

> **Token Budget:** High-signal brief only (target <= 120 lines). Link ADRs and `path:line` evidence; never paste raw files.

## 1. Goal & Measurable Success

- **Problem:** Flat folders under `docs/tasks/`, `docs/context/`, and `docs/adr/` already hold 23 tasks and 22 ADRs after 2 weeks. `CONTEXT-MAP.md` is at 50/60 lines because all historical ADRs sit inline, and flat README tables grow unboundedly.
- **User Value:** Developers browse work cleanly by month and Sunday-start week, while agents read a compact active-only `CONTEXT-MAP.md` and 1-hop traceability maps without scanning dozens of files.
- **Success Criteria:**
  - `docs/tasks/`, `docs/context/`, and `docs/adr/` group artifacts under `YYYY-MM/<sunday-YYYY-MM-DD>/` (Sunday = first day of week; month equals the Sunday date's `YYYY-MM`).
  - All existing `001..024` tasks, contexts, and `ADR-0001..0023` migrate cleanly with zero broken links across the repository.
  - `CONTEXT-MAP.md` holds active features and active/proposed ADRs only (`<= 60` lines forever); `ARCHIVE.md` and month hub READMEs (`YYYY-MM/README.md`) provide 1-hop `Feature <-> CONTEXT <-> ADR <-> TASK` traceability.
  - Deterministic helper (`scripts/lib/docs/time-buckets.ts`, `scripts/doc-path.ts`), `sync:indexes`, `archive-context.ts`, `scaffolding.ts`, `validate:strict`, skills (`context`, `adr`, `plan`), and templates stay synced and pass all checks plus `lint-copy.mjs --strict`.

## 2. Actors, Ownership & Boundaries

| Actor / System       | Permissions / Authority                                 | Boundary Touched                                           |
| -------------------- | ------------------------------------------------------- | ---------------------------------------------------------- |
| `architect-agent`    | Owns bucket helper, recursive validators, index sync    | `scripts/lib/docs/`, `scripts/lib/validators/`, `scripts/` |
| `pm-agent`           | Owns context/ADR/task templates, skills, and guides     | `skills/productivity/`, `templates/`, `docs/guide/`        |
| Host AI coding agent | Resolves bucket paths via CLI and navigates 1-hop maps  | `scripts/doc-path.ts`, `CONTEXT-MAP.md`, `ARCHIVE.md`      |
| CI / pre-commit hook | Enforces valid cross-links, budgets, and synced indexes | `scripts/validate.ts`, `scripts/check-gates.ts`            |

## 3. Scope & Non-Goals

- **In Scope:**
  - Add pure UTC Sunday-start bucket helper (`scripts/lib/docs/time-buckets.ts`) and CLI (`scripts/doc-path.ts`, `pnpm doc:path`).
  - Update recursive discovery, index targets, month-hub index sync, `context-map-integrity.ts` (1-to-1 `TASK -> CONTEXT`, `ADR -> CONTEXT`, active-only `CONTEXT-MAP.md` + `docs/adr/README.md` registry), `scaffolding.ts`, and `context-archive.ts`.
  - Migrate all existing tasks (`001..024`), contexts, and ADRs (`ADR-0001..0023`) into `YYYY-MM/<sunday-YYYY-MM-DD>/` buckets and rewrite every affected relative link across docs, guides, CHANGELOG, and evals.
  - Update `context`, `adr`, and `plan` skills, `templates/{CONTEXT-MAP,CONTEXT,ADR,TASK}.md`, `host-bootstrap.ts`, unit tests, and deterministic evals.
- **Non-Goals (Explicitly Excluded):**
  - Merging `docs/tasks/`, `docs/context/`, and `docs/adr/` into one combined `docs/work/` directory.
  - Breaking host repositories that still contain legacy flat `docs/tasks/` or `docs/context/` folders (validators and archival keep backwards-compatible recursive scanning).
  - Adding runtime npm dependencies (`ADR-0003`).

## 4. Key Scenarios & Recovery

| Scenario                  | Trigger                                          | Expected Outcome                                                            | Failure / Recovery                                                       |
| ------------------------- | ------------------------------------------------ | --------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Compute Sunday bucket     | `pnpm doc:path task my-feat --date 2027-01-01`   | Maps Friday `2027-01-01` to Sunday `2026-12/2026-12-27/025-my-feat/TASK.md` | Rejects invalid ISO dates; exits `1`                                     |
| Active map token budget   | 100+ historical tasks and ADRs exist             | `CONTEXT-MAP.md` stays `<= 40` lines (active-only); months isolate history  | `pre-plan` and `validate:strict` flag stale shipped rows or broken links |
| 1-to-1 traceability check | `TASK.md` or `ADR` points to missing context     | `pnpm validate:strict` fails with exact broken cross-link finding           | Author fixes link or runs migration/sync before committing               |
| Host legacy flat folder   | Host repo runs `archive-context.ts` on flat path | Resolves relative path from `docs/context/` and archives cleanly            | Zero breakage for existing host submodules                               |

## 5. Evidence Inventory (Links Only)

| Source (`path:line`)                                      | State      | Fact & Consequence                                                                 |
| --------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------- |
| `docs/context/CONTEXT-MAP.md:1-50`                        | `verified` | At 50/60 lines with 0 active contexts due to 22 inline historical ADR rows.        |
| `scripts/lib/validators/context-map-integrity.ts:132-153` | `verified` | Uses flat `listFlatMarkdownFiles(docs/adr)`; must switch to recursive `walkFiles`. |
| `scripts/lib/loaders/index-targets.ts:163-188`            | `verified` | Indexes flat `docs/adr/` and flat `TASK.md` table; extend to month hubs.           |
| `scripts/lib/scaffolding.ts:34-41,148-163`                | `verified` | `nextAdrId` reads flat `docs/adr/`; must scan recursively and write into bucket.   |
| `scripts/lib/sync/context-archive.ts:116-162`             | `verified` | Computes relative links from `docs/context/`; extend to keep ADR column synced.    |
| `scripts/lib/gates/pre-plan-gate.ts:62-104`               | `verified` | Resolves ADR links relative to `CONTEXT.md`; works seamlessly with any depth.      |

## 6. Linked Decisions & Supporting Docs

- **ADRs:**
  - [`ADR-0023`](../../../../adr/2026-12/2026-12-27/ADR-0023-time-grouped-docs-and-synced-maps.md): Sunday-start `YYYY-MM/<sunday>/` buckets for `context`/`tasks`/`adr`, active-only `CONTEXT-MAP.md`, month hubs, and 1-to-1 link validation (`accepted`).

## 7. Open Unknowns & Blockers

None. User confirmed `YYYY-MM/<sunday-YYYY-MM-DD>/` path format, full migration of `001..024` + `ADR-0001..0023`, active-only `CONTEXT-MAP.md` with 1-to-1 link validation, and `ADR-0023` Option A on `2026-12-31`.

## 8. Ready Gate & `plan` Handoff

- [x] Success criteria, scope, and non-goals explicitly confirmed by user (`2026-12-31`)
- [x] `grill-with-docs` completed (`grill_status: completed`)
- [x] Every material architecture fork recorded via `adr`, approved by user (`status: accepted`), and linked above
- [x] Resolved Q&A pruned; brief is ready for `plan` handoff
