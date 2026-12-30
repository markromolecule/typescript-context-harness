---
title: Engineering Skills Index
type: index
tags: [skills, engineering, testing, review, verify, refactor, ui-ux]
---

# Engineering & Craft Skills (`skills/engineering/`)

Technical quality, interrogation, testing, code review, runtime verification, modularization, and UI/UX craft skills invoked either inside the delivery pipeline or standalone via `/` and `$`.

## Skills

<!-- factory-index:start -->

| Entry                                                  | Summary                                                                                                                                                                                                                                      |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`grill-with-docs/SKILL.md`](grill-with-docs/SKILL.md) | Interview the user on open unknowns in CONTEXT.md one branch at a time, record confirmed decisions, and route architectural forks to adr. Use when CONTEXT.md has blocking unknowns. Do not use when scope is already clear with zero forks. |
| [`refactor/SKILL.md`](refactor/SKILL.md)               | Split and modularize TypeScript files into focused single-responsibility modules without changing public contracts. Use for mixed-concern or oversized files. Do not use for behavior changes or speculative wrappers.                       |
| [`review/SKILL.md`](review/SKILL.md)                   | Audit branch diffs with check-rules.ts, TypeScript rules, principles, anti-patch checks, and DESIGN.md, fixing root causes before verify. Use after test or standalone on a diff. Do not use to push or open PRs.                            |
| [`test/SKILL.md`](test/SKILL.md)                       | Write and run targeted affected-module and adversarial end-to-end tests that verify real contracts and failure modes. Use after code changes or standalone. Do not use to weaken failing assertions or test unrelated modules.               |
| [`ui-ux/SKILL.md`](ui-ux/SKILL.md)                     | Audit mood boards, resolve canonical UI/UX sources, grill layout and chrome choices, and author repo-root DESIGN.md. Use before styling or building UI screens. Do not use for backend logic or copy-only edits.                             |
| [`verify/SKILL.md`](verify/SKILL.md)                   | Run pre-gated runtime verification after review: probe live APIs, run Playwright or Selenium flows when configured, and audit production readiness. Use after test and review pass. Do not run browser E2E on failing static checks.         |

<!-- factory-index:end -->

## Connected To

- **Parent Hub:** [`skills/README.md`](../README.md)
- **Sibling Category:** [`skills/productivity/`](../productivity/README.md) (`to-ship → context → adr → plan → execute → ship`)
- **Enforced Rules & Principles:** [`rules/typescript/`](../../rules/typescript/README.md) and [`principles/`](../../principles/README.md)
- **Agents & Evals:** [`agents/`](../../agents/README.md) and [`evals/`](../../evals/README.md)
- **Schema & Validator:** [`schemas/skill.schema.json`](../../schemas/skill.schema.json) and [`skill-integrity.ts`](../../scripts/lib/validators/skill-integrity.ts)
