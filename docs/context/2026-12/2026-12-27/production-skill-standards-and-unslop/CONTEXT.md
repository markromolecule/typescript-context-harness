---
feature: production-skill-standards-and-unslop
date: 2026-12-30
status: shipped
grill_status: completed
owner: pm-agent
reviewers: [architect-agent]
contextMap: ../../../CONTEXT-MAP.md
---

# Context: Production Skill Standards and Unslop Sweep

> **Token Budget:** High-signal brief only (target <= 120 lines). Link to `docs/adr/`, `./docs/`, and `path:line` evidence; never paste raw transcripts or rules.

## 1. Goal & Measurable Success

- **Problem:** The 12 skills under `skills/` total ~14,800 words (135 KB) and hide 300 to 700-char lines under the 120-line cap. They duplicate `references/*.md`, omit `tags` on 5/12 skills, vary across 7 heading layouts, and keep Pass 2 AI fluff.
- **User Value:** AI agents load crisp, unambiguous, low-token skill runbooks that trigger accurately and produce reliable engineering output without wasting context window.
- **Success Criteria:**
  1. Every `SKILL.md` (12/12) conforms to `<= 80` lines, `<= 450` words, required `tags`, `20..260`-char trigger-clear `description`, canonical sections (`## Role & Scope`, `## Workflow`, `## Output & Guards`), and concise `openai.yaml` prompts.
  2. All 9 `references/*.md` files eliminate duplication with `SKILL.md` and pass `shut-up-shakespeare` Pass 1 (`lint-copy.mjs --strict`) and Pass 2 while preserving 100% of executable commands, gates, and eval contracts.
  3. `schemas/skill.schema.json`, `scripts/lib/validators/skill-integrity.ts`, and `scripts/lib/scaffolding.ts` enforce the standard mechanically with zero new runtime dependencies.

## 2. Actors, Ownership & Boundaries

| Actor / System       | Permissions / Authority                             | Boundary Touched                                      |
| -------------------- | --------------------------------------------------- | ----------------------------------------------------- |
| Maintainer           | Approves ADR-0021, Checkpoint 1, Checkpoint 2, PR   | `docs/adr/`, `docs/tasks/`, GitHub PR                 |
| AI Agent (in host)   | Loads flat exported skills via `sync-skills.ts`     | `.agents/skills/`, `.claude/skills/`, `skills/`       |
| Factory Validator/CI | Enforces schema, budgets, anatomy, and copy hygiene | `schemas/skill.schema.json`, `skill-integrity.ts`, CI |

## 3. Scope & Non-Goals

- **In Scope:**
  - All 6 engineering skills (`grill-with-docs`, `refactor`, `review`, `test`, `ui-ux`, `verify`), their `references/*.md`, `agents/openai.yaml`, and `skills/engineering/README.md`.
  - All 6 productivity skills (`to-ship`, `context`, `adr`, `plan`, `execute`, `ship`), their `references/*.md`, `agents/openai.yaml`, `skills/productivity/README.md`, and `skills/README.md`.
  - `schemas/skill.schema.json`, `scripts/lib/validators/skill-integrity.ts`, `scripts/lib/scaffolding.ts`, unit tests (`skill-integrity.test.ts`, `scaffolding.test.ts`), and active docs/guides mentioning the old 120-line skill cap.
- **Non-Goals (Explicitly Excluded):**
  - Changing workflow gate semantics (`pre-plan`, `pre-execute`, `pre-ship`, 2-checkpoint loop, or `ADR-0018`..`ADR-0020` invariants).
  - Editing historical `docs/adr/ADR-0001..0020` or shipped `docs/tasks/001..021`.
  - Adding external npm dependencies or invoking external `~/.agents/skills/` scripts from CI.

## 4. Key Scenarios & Recovery

| Scenario                | Trigger                                       | Expected Outcome                                                              | Failure / Recovery                                                |
| ----------------------- | --------------------------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Skill export & routing  | `bootstrap-host.ts` / `sync-skills.ts`        | All 12 skills + references export with valid portable links and crisp prompts | `host-bootstrap.test.ts` and `markdown-links.test.ts` catch drift |
| Bloated or fluffy skill | `SKILL.md` > 80 lines, > 450 words, or filler | `pnpm validate:strict` fails with exact line/word/copy finding                | Author trims prose or moves deep checklists into `references/`    |
| New skill scaffolding   | `pnpm new skill <slug>`                       | Creates compliant `SKILL.md` (with canonical sections + tags) & `openai.yaml` | `scaffolding.test.ts` catches template drift                      |

## 5. Evidence Inventory (Links Only)

| Source (`path:line`)                           | State    | Fact & Consequence                                                                                           |
| ---------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------ |
| `scripts/lib/validators/skill-integrity.ts:13` | verified | `MAX_SKILL_LINES = 120` checks newlines only; allowed 1,094-word `ship/SKILL.md` and 596-char lines.         |
| `schemas/skill.schema.json:6-31`               | verified | Requires only `name` and `description`; `tags` optional and `description` has no max length.                 |
| `skills/productivity/ship/SKILL.md:1-89`       | verified | 1,094 words (9 KB) duplicating `references/pr-workflow.md` (1,381 words).                                    |
| `skills/engineering/refactor/SKILL.md:22-27`   | verified | Hardcodes 24 rule/principle links on 596-char lines instead of running `resolve-context.ts`.                 |
| `skills/productivity/README.md:9,29`           | verified | Omits `verify` from workflow summary and sibling skill list; `to-ship`/`execute` descriptions do too.        |
| `scripts/lib/evals/deterministic-scenarios.ts` | verified | Asserts exact tokens in `branching.md`, `pr-workflow.md`, `verify/SKILL.md`, and `verification-playbook.md`. |

## 6. Linked Decisions & Supporting Docs

- **ADRs:**
  - [`ADR-0021`](../../../../adr/2026-12/2026-12-27/ADR-0021-production-skill-standards-and-quality-gates.md): Require `tags`, `20..260`-char `description`, `<= 80` lines, `<= 450` words, canonical sections, `openai.yaml` caps, and built-in plain-writing lint.

## 7. Open Unknowns & Blockers

None. User confirmed branch base (`origin/main` after PR #26), full scope (skills, references, `openai.yaml`, schema/validator), strict budget (`<= 80` lines, `<= 450` words), and `ADR-0021` Option A on 2026-12-30.

## 8. Ready Gate & `plan` Handoff

- [x] Success criteria, scope, and non-goals explicitly confirmed by user (`2026-12-30`)
- [x] `grill-with-docs` completed (`grill_status: completed`) with zero unresolved unknowns
- [x] Material architecture fork recorded in [`ADR-0021`](../../../../adr/2026-12/2026-12-27/ADR-0021-production-skill-standards-and-quality-gates.md), approved (`status: accepted`), and linked above
- [x] Resolved Q&A pruned; brief is ready for `plan` handoff
