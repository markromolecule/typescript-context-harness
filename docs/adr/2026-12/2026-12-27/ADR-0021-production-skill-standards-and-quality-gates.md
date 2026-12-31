---
id: ADR-0021
title: Production Skill Authoring Standard and Mechanical Quality Gates
date: 2026-12-30
status: accepted
owner: architect-agent
featureContext: ../../../context/2026-12/2026-12-27/production-skill-standards-and-unslop/CONTEXT.md
---

# ADR-0021: Production Skill Authoring Standard and Mechanical Quality Gates

> **Token Budget:** Compact 1-3-1 record (target <= 80 lines). Capture the decision, tradeoffs, and verification; link to `CONTEXT.md` for feature background.

## 1. Context & Problem (Define)

- **Problem:** `scripts/lib/validators/skill-integrity.ts:13` only checks `MAX_SKILL_LINES = 120` (newline count). Skills packed up to `1,094` words and `596`-char lines under that cap, duplicated `references/*.md`, and omitted `tags` on 5/12 skills. They also drifted across 7 heading layouts and kept Pass 2 AI fluff.
- **Constraints:** `pnpm validate:strict` must remain zero-build and self-contained in CI and host submodules without depending on external host skill paths. Bidirectional `AGENT.md` <-> `SKILL.md` links, `references/*.md` coverage, and deterministic eval contracts must remain intact.
- **Success Condition:** Every `SKILL.md` stays crisp, scannable, trigger-clear, and non-duplicative (`<= 80` lines, `<= 450` words), and `validate:strict` mechanically blocks regressions in CI and pre-commit hooks.

## 2. Options Considered (Compare: 3 Viable Approaches)

| Option                                     | How It Works                                                                                                                                                                                                         | Pros                                                                                    | Cons / Risks                                                | Best When                                                      |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ----------------------------------------------------------- | -------------------------------------------------------------- |
| **A. Native Schema + Validator + Anatomy** | Require `tags` and `20..260`-char `description` in `skill.schema.json`; enforce `<= 80` lines, `<= 450` words, canonical `##` sections, `openai.yaml` caps, and built-in plain-writing lint in `skill-integrity.ts`. | 100% self-contained in CI and host repos; prevents bloat, drift, and fluff permanently. | Requires rewriting all 12 skills before tightening checks.  | Multi-repo skill factories needing strict, repeatable quality. |
| **B. Line and Word Caps Only**             | Lower `MAX_SKILL_LINES = 80` and add `MAX_SKILL_WORDS = 450` only; keep anatomy, `tags`, `openai.yaml`, and plain-writing manual.                                                                                    | Minimal validator diff.                                                                 | Future PRs can reintroduce fluff, missing tags, and drift.  | Small repos without automated CI enforcement.                  |
| **C. External Copy-Linter Subprocess**     | Shell out to `~/.agents/skills/shut-up-shakespeare/scripts/lint-copy.mjs` from `validate.ts`.                                                                                                                        | Reuses one external linter script.                                                      | Breaks CI and teammate machines lacking that external file. | Local-only author machines, not portable shared repos.         |

## 3. Decision & Rationale (Recommend)

- **Chosen Option:** **A. Native Schema + Validator + Anatomy**
- **Why:** Option A keeps `pnpm validate:strict` portable with zero new npm dependencies and stops newline-cap gaming via word and `openai.yaml` limits. It enforces one anatomy (`## Role & Scope`, `## Workflow`, `## Output & Guards`) and checks `rules/global/plain-writing.md` inside `skill-integrity.ts`. Rewriting all 12 skills in Phases 01 and 02 before tightening validators in Phase 03 keeps every phase commit green.
- **Governing Principles / Rules:** [`kiss.md`](../../../../principles/kiss.md), [`single-responsibility.md`](../../../../principles/single-responsibility.md), [`plain-writing.md`](../../../../rules/global/plain-writing.md), [`type-safety.md`](../../../../rules/typescript/common/type-safety.md), [`pragmatic-design.md`](../../../../rules/typescript/common/pragmatic-design.md)

## 4. Consequences & Migration Impact

- **Positive:** Cuts total prose across `skills/` sharply, clarifies `"Use when / Do not use"` trigger routing, removes `SKILL.md` <-> `references/` duplication, and ensures `pnpm new skill` scaffolds compliant skills out of the box.
- **Tradeoffs / Follow-ups:** All future skills must keep `SKILL.md <= 80` lines and `<= 450` words, declare non-empty `tags`, use the three canonical `##` sections, and place deep checklists or CLI recipes in `references/*.md`.

## 5. Verification Criteria

- Unit tests in `scripts/tests/skill-integrity.test.ts` prove `validateSkillIntegrity` rejects `> 80` lines, `> 450` words, missing canonical sections, oversized `openai.yaml` prompts, em-dashes, and banned filler words while accepting valid skills.
- All 12 skills pass `pnpm validate:strict`, `pnpm test`, `pnpm eval`, and `lint-copy.mjs --strict` with zero findings.
