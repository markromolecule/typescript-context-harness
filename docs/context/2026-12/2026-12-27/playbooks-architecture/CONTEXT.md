---
feature: playbooks-architecture
date: 2026-12-31
status: shipped
grill_status: completed
owner: pm-agent
reviewers: [architect-agent]
contextMap: ../../../CONTEXT-MAP.md
---

# Context: Playbooks Architecture and Quality Gates

> **Token Budget:** High-signal brief only (target <= 120 lines). Link ADRs and `path:line` evidence; never paste raw files.

## 1. Goal & Measurable Success

- **Problem:** Cross-cutting sequences (feature delivery, incident fixes, schema migrations, refactors) are split across skill references and guides. The repo lacks a validated `playbooks/` layer separating what/sequence from principles (why/judgement) and skills (how/execution).
- **User Value:** Agents and engineers read one short sequence file per scenario, linked directly to governing principles and execution skills without bloat.
- **Success Criteria:**
  - Top-level `playbooks/` root contains `README.md` plus 4 starter playbooks (`feature-delivery`, `bugfix-and-incident`, `schema-migration`, `refactor-and-hardening`).
  - `schemas/playbook.schema.json` and `playbook-integrity.ts` enforce `<= 80` lines, `<= 450` words, canonical sections, link/body parity to `principles/` and `skills/`, and plain-writing rules.
  - `resolve-context.ts`, `sync:indexes`, `pnpm new playbook`, and `bootstrap-host.ts` support `playbooks/`.
  - All new and touched docs pass `pnpm validate:strict`, `pnpm test`, `pnpm eval`, `pnpm format:check`, and `lint-copy.mjs --strict`.

## 2. Actors, Ownership & Boundaries

| Actor / System       | Permissions / Authority                             | Boundary Touched                                  |
| -------------------- | --------------------------------------------------- | ------------------------------------------------- |
| `architect-agent`    | Owns playbook graph contracts, schemas, and scripts | `playbooks/`, `schemas/`, `scripts/`              |
| `pm-agent`           | Owns discovery context and cross-layer alignment    | `docs/context/`, `docs/guide/`, `README.md`       |
| Host AI coding agent | Reads routed playbooks, principles, and skills      | `resolve-context.ts`, host `AGENTS.md`, `skills/` |
| CI / pre-commit hook | Blocks schema, link, budget, or copy-lint failures  | `scripts/validate.ts`, `scripts/check-staged.ts`  |

## 3. Scope & Non-Goals

- **In Scope:**
  - Add `playbooks/` to `FACTORY_LAYOUT`, `schemas/playbook.schema.json`, discovery, validators, `sync:indexes`, `resolve-context.ts`, `bootstrap-host.ts`, and `pnpm new playbook`.
  - Author 4 non-bloated starter playbooks linked to `principles/`, `skills/`, `rules/`, and owning `agents/`.
  - Update root `README.md`, `AGENTS.md`, hub READMEs, guides, unit tests, and deterministic evals.
  - Run `shut-up-shakespeare` mechanical lint (`lint-copy.mjs --strict`) and Pass 2 self-review on all authored playbooks and touched docs.
- **Non-Goals (Explicitly Excluded):**
  - Moving `skills/engineering/verify/references/verification-playbook.md` or `skills/productivity/ship/references/pr-workflow.md`: tool-specific checklists stay inside `skills/*/references/`.
  - Changing existing skill names or breaking exported host `.agents/skills/` layouts.
  - Adding runtime npm dependencies: stay zero-build Node/TS (`ADR-0003`).

## 4. Key Scenarios & Recovery

| Scenario              | Trigger                             | Expected Outcome                                                 | Failure / Recovery                                                  |
| --------------------- | ----------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------- |
| Author a new playbook | `pnpm new playbook <slug>`          | Scaffolds compliant playbook and updates `playbooks/README.md`   | Fails fast on invalid slug or existing path; deletes partial writes |
| Validate graph & copy | `pnpm validate:strict`              | Verifies schema, <= 80 lines / <= 450 words, links, copy         | Reports exact file, line, and field finding; exits `1`              |
| Resolve task context  | `resolve-context.ts --layers <csv>` | Outputs `RULES`, `PRINCIPLES`, `PLAYBOOKS`, `SPECIALISTS`        | Throws clear error on unknown layer; omits unmatched playbooks      |
| Bootstrap host repo   | `bootstrap-host.ts --targets codex` | Wires host `AGENTS.md` to `playbooks/`, `principles/`, `skills/` | Leaves custom host instructions untouched outside managed block     |

## 5. Evidence Inventory (Links Only)

| Source (`path:line`)                                    | State      | Fact & Consequence                                                        |
| ------------------------------------------------------- | ---------- | ------------------------------------------------------------------------- |
| `scripts/lib/config/layout.ts:2-45`                     | `verified` | Centralizes `FACTORY_LAYOUT.roots` and `releaseEntries`; add `playbooks`. |
| `scripts/lib/validators/skill-integrity.ts:13-220`      | `verified` | Enforces `<= 80` lines, `<= 450` words, sections, and plain-writing bans. |
| `scripts/lib/loaders/document-discovery.ts:12-186`      | `verified` | Lists required index READMEs and discovers document kinds for validation. |
| `scripts/lib/validators/document-validators.ts:103-208` | `verified` | Routes each `DocumentKind` to schema, integrity, and graph link checks.   |
| `scripts/lib/routing/context-resolver.ts:68-287`        | `verified` | Resolves rules, principles, and specialists; extend with `PLAYBOOKS`.     |
| `scripts/lib/scaffolding.ts:6-166`                      | `verified` | Scaffolds artifacts for `pnpm new`; extend with `playbook`.               |
| `scripts/lib/sync/host-bootstrap.ts:28-49`              | `verified` | Renders managed host `AGENTS.md` block; add concise `playbooks/` pointer. |

## 6. Linked Decisions & Supporting Docs

- **ADRs:**
  - [`ADR-0022`](../../../../adr/2026-12/2026-12-27/ADR-0022-playbooks-architecture-and-quality-gates.md): Top-level `playbooks/` root with schema, mechanical budgets, plain-writing lint, and routing (`accepted`).

## 7. Open Unknowns & Blockers

None. User confirmed top-level `playbooks/` with schema, validation, routing, 4 starter playbooks (`feature-delivery`, `bugfix-and-incident`, `schema-migration`, `refactor-and-hardening`), strict `<= 80` lines / `<= 450` words + plain-writing lint, and `ADR-0022` Option A on `2026-12-31`.

## 8. Ready Gate & `plan` Handoff

- [x] Success criteria, scope, and non-goals explicitly confirmed by user (`2026-12-31`)
- [x] `grill-with-docs` completed (`grill_status: completed`)
- [x] Every material architecture fork recorded via `adr`, approved by user (`status: accepted`), and linked above
- [x] Resolved Q&A pruned; brief is ready for `plan` handoff
