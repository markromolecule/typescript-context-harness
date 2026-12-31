---
title: Skills Index
type: index
tags: [skills, context-engineering]
---

# Skills (`skills/`)

Canonical agent skills (each `SKILL.md` <= 80 lines and <= 450 words per `ADR-0021`) exported with portable links via [`scripts/sync-skills.ts`](../scripts/sync-skills.ts).

## Categories & Skills

<!-- factory-index:start -->

| Entry                                                                          | Summary                                                                                                                                                                                                                                      |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`engineering`](engineering)                                                   | Technical quality, interrogation, testing, code review, runtime verification, modularization, and UI/UX craft skills invoked either inside the delivery pipeline or standalone via `/` and `$`.                                              |
| [`engineering/grill-with-docs/SKILL.md`](engineering/grill-with-docs/SKILL.md) | Interview the user on open unknowns in CONTEXT.md one branch at a time, record confirmed decisions, and route architectural forks to adr. Use when CONTEXT.md has blocking unknowns. Do not use when scope is already clear with zero forks. |
| [`engineering/refactor/SKILL.md`](engineering/refactor/SKILL.md)               | Split and modularize TypeScript files into focused single-responsibility modules without changing public contracts. Use for mixed-concern or oversized files. Do not use for behavior changes or speculative wrappers.                       |
| [`engineering/review/SKILL.md`](engineering/review/SKILL.md)                   | Audit branch diffs with check-rules.ts, TypeScript rules, principles, anti-patch checks, and DESIGN.md, fixing root causes before verify. Use after test or standalone on a diff. Do not use to push or open PRs.                            |
| [`engineering/test/SKILL.md`](engineering/test/SKILL.md)                       | Write and run targeted affected-module and adversarial end-to-end tests that verify real contracts and failure modes. Use after code changes or standalone. Do not use to weaken failing assertions or test unrelated modules.               |
| [`engineering/ui-ux/SKILL.md`](engineering/ui-ux/SKILL.md)                     | Audit mood boards, resolve canonical UI/UX sources, grill layout and chrome choices, and author repo-root DESIGN.md. Use before styling or building UI screens. Do not use for backend logic or copy-only edits.                             |
| [`engineering/verify/SKILL.md`](engineering/verify/SKILL.md)                   | Run pre-gated runtime verification after review: probe live APIs, run Playwright or Selenium flows when configured, and audit production readiness. Use after test and review pass. Do not run browser E2E on failing static checks.         |
| [`productivity`](productivity)                                                 | End-to-end delivery skills wrapped by `to-ship` for the 2-checkpoint loop (`to-ship -> context -> plan -> execute -> test -> review -> verify -> pre-ship -> ship`).                                                                         |
| [`productivity/adr/SKILL.md`](productivity/adr/SKILL.md)                       | Compare three viable options using the 1-3-1 rule and record a user-approved architecture decision under docs/adr/. Use for material, hard-to-reverse technical forks. Do not use for routine edits or settled rules.                        |
| [`productivity/context/SKILL.md`](productivity/context/SKILL.md)               | Ground a feature request in verified repo evidence, run adaptive grilling and ADRs when needed, and produce a plan-ready CONTEXT.md. Use as Stage 1 of to-ship or standalone discovery. Do not use to write code or phase plans.             |
| [`productivity/execute/SKILL.md`](productivity/execute/SKILL.md)               | Run an approved TASK.md from Phase 01 to N with one atomic commit per phase, then chain test, review, verify, and pre-ship before Checkpoint 2. Use after approve-task.ts stamps TASK.md. Do not run on main or unapproved plans.            |
| [`productivity/plan/SKILL.md`](productivity/plan/SKILL.md)                     | Turn a ready CONTEXT.md into an isolated task branch and hook-safe phased plan (TASK.md and 01..N-*.md) for Checkpoint 1 approval. Use after pre-plan passes. Do not write production code during planning.                                  |
| [`productivity/ship/SKILL.md`](productivity/ship/SKILL.md)                     | Ship a verified task branch using native git and gh CLI: update CHANGELOG.md, archive context, open a PR from templates/PR.md, watch CI to Merge-Ready, and handle opt-in release tags. Use after Checkpoint 2. Do not auto-merge.           |
| [`productivity/to-ship/SKILL.md`](productivity/to-ship/SKILL.md)               | Run the full 2-checkpoint delivery workflow by delegating through context, plan, execute, test, review, verify, and ship. Use for any feature or multi-file change. Do not use for read-only Q&A or explicit 1-line fixes.                   |

<!-- factory-index:end -->

## Connected To

- **Root Index:** [Repository Overview](../README.md)
- **Sequenced By Playbooks:** [`playbooks/`](../playbooks/README.md) (what/sequence invoking execution skills)
- **Owning Agents:** [`agents/`](../agents/README.md) (bidirectional `AGENT.md` ↔ `SKILL.md` links)
- **Templates & Rules:** [`templates/`](../templates/README.md), [`rules/`](../rules/README.md), and [`principles/`](../principles/README.md)
- **Validation & Sync:** [`schemas/skill.schema.json`](../schemas/skill.schema.json), [`skill-integrity.ts`](../scripts/lib/validators/skill-integrity.ts), and [`scripts/sync-skills.ts`](../scripts/sync-skills.ts)
- **Evaluation Suites:** [`evals/`](../evals/README.md)
