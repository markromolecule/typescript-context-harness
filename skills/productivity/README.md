---
title: Productivity Skills Index
type: index
tags: [skills, productivity, workflow, context, plan, execute, ship]
---

# Productivity Workflow Skills (`skills/productivity/`)

End-to-end delivery skills wrapped by `to-ship` for the 2-checkpoint loop (`to-ship -> context -> plan -> execute -> test -> review -> verify -> pre-ship -> ship`).

## Skills

<!-- factory-index:start -->

| Entry                                  | Summary                                                                                                                                                                                                                            |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`adr/SKILL.md`](adr/SKILL.md)         | Compare three viable options using the 1-3-1 rule and record a user-approved architecture decision under docs/adr/. Use for material, hard-to-reverse technical forks. Do not use for routine edits or settled rules.              |
| [`context/SKILL.md`](context/SKILL.md) | Ground a feature request in verified repo evidence, run adaptive grilling and ADRs when needed, and produce a plan-ready CONTEXT.md. Use as Stage 1 of to-ship or standalone discovery. Do not use to write code or phase plans.   |
| [`execute/SKILL.md`](execute/SKILL.md) | Run an approved TASK.md from Phase 01 to N with one atomic commit per phase, then chain test, review, verify, and pre-ship before Checkpoint 2. Use after approve-task.ts stamps TASK.md. Do not run on main or unapproved plans.  |
| [`plan/SKILL.md`](plan/SKILL.md)       | Turn a ready CONTEXT.md into an isolated task branch and hook-safe phased plan (TASK.md and 01..N-*.md) for Checkpoint 1 approval. Use after pre-plan passes. Do not write production code during planning.                        |
| [`ship/SKILL.md`](ship/SKILL.md)       | Ship a verified task branch using native git and gh CLI: update CHANGELOG.md, archive context, open a PR from templates/PR.md, watch CI to Merge-Ready, and handle opt-in release tags. Use after Checkpoint 2. Do not auto-merge. |
| [`to-ship/SKILL.md`](to-ship/SKILL.md) | Run the full 2-checkpoint delivery workflow by delegating through context, plan, execute, test, review, verify, and ship. Use for any feature or multi-file change. Do not use for read-only Q&A or explicit 1-line fixes.         |

<!-- factory-index:end -->

## Connected To

- **Parent Hub:** [`skills/README.md`](../README.md)
- **Sibling Category:** [`skills/engineering/`](../engineering/README.md) (`grill-with-docs`, `test`, `review`, `verify`, `refactor`, `ui-ux`)
- **Starter Templates:** [`templates/`](../../templates/README.md) (`CONTEXT-MAP.md`, `CONTEXT.md`, `ADR.md`, `TASK.md`, `PHASE.md`, `FEATURE-DOC.md`)
- **Workflow Contract:** [`context/references/handoff.md`](./context/references/handoff.md) and [`plan/references/branching.md`](./plan/references/branching.md)
- **Global Rules & Evals:** [`rules/global/`](../../rules/global/README.md) and [`evals/`](../../evals/README.md)
