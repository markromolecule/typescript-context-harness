---
id: ADR-0023
title: Time-Grouped Docs Hierarchy (Month/Sunday-Week) and Synced Maps
date: 2026-12-31
status: accepted
owner: architect-agent
featureContext: ../../../context/2026-12/2026-12-27/time-grouped-docs/CONTEXT.md
---

# ADR-0023: Time-Grouped Docs Hierarchy (Month/Sunday-Week) and Synced Maps

> **Token Budget:** Compact 1-3-1 record (target <= 80 lines). Capture the decision, tradeoffs, and verification; link `CONTEXT.md` for background.

## 1. Context & Problem (Define)

- **Problem:** Flat `docs/tasks/`, `docs/context/`, and `docs/adr/` directories already hold 23 tasks and 22 ADRs. `CONTEXT-MAP.md` sits at 50/60 lines with zero active work because historical ADRs stay inline, and flat README tables grow without bound.
- **Constraints:** Preserve separate `docs/context/`, `docs/tasks/`, and `docs/adr/` trees, keep zero new npm dependencies (`ADR-0003`), preserve host repo compatibility for legacy flat paths, and guarantee zero broken links under `pnpm validate:strict`.
- **Success Condition:** All three doc trees group items under chronological `YYYY-MM/<sunday-YYYY-MM-DD>/` folders, `CONTEXT-MAP.md` stays `<= 60` lines forever, month hubs stay compact, and 1-to-1 `CONTEXT <-> ADR <-> TASK` cross-links are verified mechanically.

## 2. Options Considered (Compare: 3 Viable Approaches)

| Option                                           | How It Works                                                                                                                                                                                                                                                               | Pros                                                                                                                   | Cons / Risks                                                   | Best When                                                       |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | --------------------------------------------------------------- |
| **A. Parallel `YYYY-MM/<sunday>/` + Active Map** | Keep `docs/{context,tasks,adr}/` with `YYYY-MM/<sunday-YYYY-MM-DD>/` buckets (month = Sunday's `YYYY-MM`), slim `CONTEXT-MAP.md` to active-only, generate month hub READMEs, add `doc-path.ts` CLI, migrate `001..024` + `ADR-0001..0023`, and enforce 1-to-1 link checks. | Chronological sorting forever; active map stays `<= 40` lines; 1-hop traceability across all 3 trees; host-compatible. | One-time migration rewriting relative links across `001..024`. | Growing repos needing scalable navigation and low agent tokens. |
| **B. Parallel Buckets + Inline ADR Table**       | Same `YYYY-MM/<sunday>/` folder structure and helper CLI, but keep all accepted ADRs listed inline inside `CONTEXT-MAP.md`.                                                                                                                                                | Smaller change to `CONTEXT-MAP.md` validator.                                                                          | `CONTEXT-MAP.md` breaches its 60-line budget within ~8 ADRs.   | Tiny repos with fewer than 20 lifetime ADRs.                    |
| **C. Unified `docs/work/` Bundle Tree**          | Merge `context`, `tasks`, and `adr` into `docs/work/YYYY-MM/<sunday>/<NNN>-<slug>/` containing all three artifact types in one folder.                                                                                                                                     | Single folder per feature; shortest cross-links.                                                                       | Breaking layout change across every skill, template, and host. | Greenfield repos with no existing `docs/{adr,context,tasks}/`.  |

## 3. Decision & Rationale (Recommend)

- **Chosen Option:** **A. Parallel `YYYY-MM/<sunday>/` + Active Map**
- **Why:** Option A fixes directory sprawl and unbounded `CONTEXT-MAP.md` growth while keeping the established 3-tree mental model and host backwards-compatibility. Assigning a week's month from its Sunday start date (`YYYY-MM/YYYY-MM-DD`) prevents split weeks across month or year boundaries. Moving historical ADR lookup to `docs/adr/README.md` (and `YYYY-MM/README.md` hubs) keeps `CONTEXT-MAP.md` strictly active-only (`<= 60` lines forever).
- **Governing Principles / Rules:** [`kiss.md`](../../../../principles/kiss.md), [`single-responsibility.md`](../../../../principles/single-responsibility.md), [`plain-writing.md`](../../../../rules/global/plain-writing.md), [`type-safety.md`](../../../../rules/typescript/common/type-safety.md), [`pragmatic-design.md`](../../../../rules/typescript/common/pragmatic-design.md)

## 4. Consequences & Migration Impact

- **Positive:** Agents read ~30-line active `CONTEXT-MAP.md` or small month hubs instead of scanning flat folders; `pnpm doc:path` removes manual Sunday math and relative path errors; `validate:strict` blocks broken `CONTEXT <-> ADR <-> TASK` links.
- **Tradeoffs / Follow-ups:** Migrate existing `001..024` tasks/contexts and `ADR-0001..0023` in one atomic phase with deterministic link rewriting, update `context`/`adr`/`plan` skills and templates, and keep recursive discovery tolerant of flat host paths.

## 5. Verification Criteria

- Unit tests prove UTC Sunday bucketing (including Sunday itself, mid-week, month rollover, and Dec/Jan year rollover), recursive `nextTaskId`/`nextAdrId`, 1-to-1 link validation failures, and host legacy flat-path archival.
- `CONTEXT-MAP.md` stays `<= 40` lines with zero active-row drift; all `docs/{tasks,context,adr}/YYYY-MM/README.md` hubs sync cleanly via `pnpm sync:indexes`.
- Full verification passes (`pnpm typecheck`, `pnpm test`, `pnpm validate:strict`, `pnpm eval`, `pnpm check:staleness`, `pnpm format:check`, and `lint-copy.mjs --strict`).
