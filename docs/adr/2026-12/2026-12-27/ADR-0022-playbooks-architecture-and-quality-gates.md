---
id: ADR-0022
title: Top-Level Playbooks Layer, Triad Contract, and Anti-Bloat Gates
date: 2026-12-31
status: accepted
owner: architect-agent
featureContext: ../../../context/2026-12/2026-12-27/playbooks-architecture/CONTEXT.md
---

# ADR-0022: Top-Level Playbooks Layer, Triad Contract, and Anti-Bloat Gates

> **Token Budget:** Compact 1-3-1 record (target <= 80 lines). Capture the decision, tradeoffs, and verification; link `CONTEXT.md` for background.

## 1. Context & Problem (Define)

- **Problem:** Cross-cutting sequences (feature delivery, incident fixes, schema migrations, refactors) currently sit across guides and single-skill references. The factory lacks a validated layer separating what/sequence (`playbooks/`) from why/judgement (`principles/`) and how/execution (`skills/`).
- **Constraints:** Zero new npm dependencies (`ADR-0003`), strict `pnpm validate:strict` graph integrity (`ADR-0007`, `ADR-0011`, `ADR-0012`), plain-writing compliance (`rules/global/plain-writing.md`), and zero duplication with `skills/*/references/`.
- **Success Condition:** Playbooks live as a validated, routable, non-bloated layer (`<= 80` lines, `<= 450` words) linked cleanly to `principles/`, `skills/`, `rules/`, and `agents/`.

## 2. Options Considered (Compare: 3 Viable Approaches)

| Option                                           | How It Works                                                                                                                                                                                                                                               | Pros                                                                                                                                    | Cons / Risks                                                       | Best When                                                        |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------- |
| **A. Top-level `playbooks/` graph node**         | Add `playbooks/` to `FACTORY_LAYOUT`, `schemas/playbook.schema.json`, `playbook-integrity.ts` (`<= 80` lines / `<= 450` words + copy lint), `sync:indexes`, `resolve-context.ts`, and `pnpm new playbook`; keep tool checklists in `skills/*/references/`. | Clear triad (`playbooks` / `principles` / `skills`); mechanically checked for bloat, broken links, and fluff; deterministically routed. | Touches layout, validators, routing, scaffolding, and tests.       | Shared multi-repo factories needing strict, zero-bloat runbooks. |
| **B. Lightweight `docs/playbooks/`**             | Add Markdown runbooks under `docs/playbooks/` with a `README.md` checked only by `index-integrity.ts`.                                                                                                                                                     | Small initial diff; low script changes.                                                                                                 | No schema, no line/word cap, no copy lint, no context routing.     | Informal docs with manual human review only.                     |
| **C. Consolidate inside `skills/*/references/`** | Keep all playbooks inside skill `references/` folders and standardize headings there.                                                                                                                                                                      | Reuses `skill-integrity.ts` and `sync-skills.ts` with no new top-level root.                                                            | Cross-skill sequences have no single home; blurs _what_ and _how_. | Single-skill workflows without multi-agent sequences.            |

## 3. Decision & Rationale (Recommend)

- **Chosen Option:** **A. Top-level `playbooks/` graph node**
- **Why:** Option A enforces the triad (`playbooks` = what/sequence, `principles` = why/judgement, `skills` = how/execution) mechanically. Reusing shared plain-writing checks from `skill-integrity.ts` prevents drift and AI fluff without extra packages. Keeping skill-specific checklists in `skills/*/references/` avoids breaking exported skills or duplicating tool commands.
- **Governing Principles / Rules:** [`kiss.md`](../../../../principles/kiss.md), [`single-responsibility.md`](../../../../principles/single-responsibility.md), [`plain-writing.md`](../../../../rules/global/plain-writing.md), [`type-safety.md`](../../../../rules/typescript/common/type-safety.md), [`pragmatic-design.md`](../../../../rules/typescript/common/pragmatic-design.md)

## 4. Consequences & Migration Impact

- **Positive:** Agents load short, verified sequences with direct links to governing principles and execution skills; CI blocks bloat, missing links, and filler copy automatically.
- **Tradeoffs / Follow-ups:** Every playbook must stay `<= 80` lines and `<= 450` words, use canonical H2 sections (`Trigger & Scope`, `Sequence`, `Exit & Recovery`), declare valid `owner`, `principles`, and `skills` links with body parity, and ship with 4 starter playbooks (`feature-delivery`, `bugfix-and-incident`, `schema-migration`, `refactor-and-hardening`).

## 5. Verification Criteria

- Unit tests prove `playbook-integrity.ts` rejects `> 80` lines, `> 450` words, missing sections, broken or missing body-parity links, and banned plain-writing words/punctuation.
- `resolve-context.ts` deterministically outputs matching `PLAYBOOKS:` entries, and `pnpm new playbook` scaffolds compliant playbooks.
- All 4 starter playbooks and touched docs pass `pnpm typecheck`, `pnpm test`, `pnpm validate:strict`, `pnpm eval`, `pnpm format:check`, and `lint-copy.mjs --strict`.
