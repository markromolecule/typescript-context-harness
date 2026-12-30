---
title: Skills Index
type: index
tags: [skills, context-engineering]
---

# Skills (`skills/`)

Canonical, token-efficient agent skills (each `SKILL.md` ≤ 120 lines) exported as flat skill folders with rewritten portable links into AI clients via [`scripts/sync-skills.ts`](../scripts/sync-skills.ts).

## Categories & Skills

<!-- factory-index:start -->

| Entry                                                                          | Summary                                                                                                                                                                                                                                                                            |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`engineering`](engineering)                                                   | Technical quality, interrogation, testing, code review, runtime verification, modularization, and UI/UX craft skills invoked either inside the delivery pipeline or standalone via `/` and `$`.                                                                                    |
| [`engineering/grill-with-docs/SKILL.md`](engineering/grill-with-docs/SKILL.md) | Interview the user on open unknowns in CONTEXT.md one branch at a time, record confirmed decisions, and route architectural forks to adr. Use when CONTEXT.md has blocking unknowns. Do not use when scope is already clear with zero forks.                                       |
| [`engineering/refactor/SKILL.md`](engineering/refactor/SKILL.md)               | Split and modularize TypeScript files into focused single-responsibility modules without changing public contracts. Use for mixed-concern or oversized files. Do not use for behavior changes or speculative wrappers.                                                             |
| [`engineering/review/SKILL.md`](engineering/review/SKILL.md)                   | Audit branch diffs with check-rules.ts, TypeScript rules, principles, anti-patch checks, and DESIGN.md, fixing root causes before verify. Use after test or standalone on a diff. Do not use to push or open PRs.                                                                  |
| [`engineering/test/SKILL.md`](engineering/test/SKILL.md)                       | Write and run targeted affected-module and adversarial end-to-end tests that verify real contracts and failure modes. Use after code changes or standalone. Do not use to weaken failing assertions or test unrelated modules.                                                     |
| [`engineering/ui-ux/SKILL.md`](engineering/ui-ux/SKILL.md)                     | Audit mood boards, resolve canonical UI/UX sources, grill layout and chrome choices, and author repo-root DESIGN.md. Use before styling or building UI screens. Do not use for backend logic or copy-only edits.                                                                   |
| [`engineering/verify/SKILL.md`](engineering/verify/SKILL.md)                   | Run pre-gated runtime verification after review: probe live APIs, run Playwright or Selenium flows when configured, and audit production readiness. Use after test and review pass. Do not run browser E2E on failing static checks.                                               |
| [`productivity`](productivity)                                                 | End-to-end delivery skills wrapped by `to-ship` for the 2-checkpoint loop (`to-ship → context → plan → execute → test → review → pre-ship → ship`).                                                                                                                                |
| [`productivity/adr/SKILL.md`](productivity/adr/SKILL.md)                       | Analyze and record a durable architecture decision under docs/adr/ using the 1-3-1 rule, repository evidence, explicit tradeoffs, and user approval before syncing a 1-line link back into CONTEXT.md and CONTEXT-MAP.md (/adr, [ADR]).                                            |
| [`productivity/context/SKILL.md`](productivity/context/SKILL.md)               | Turn an ambiguous feature or change request into lean, verified documentation (CONTEXT-MAP.md, CONTEXT.md, and linked ADRs) by enforcing mandatory grill-with-docs interrogation and user-approved adr decisions before plan handoff (/context, [CONTEXT]).                        |
| [`productivity/execute/SKILL.md`](productivity/execute/SKILL.md)               | Autonomously execute an approved phased TASK.md from Phase 01 through Phase N on task_branch: create one atomic Conventional Commit per verified phase, chain test and review, and pause at the Pre-PR Review Gate before ship unless auto-ship is opted in (/execute, [EXECUTE]). |
| [`productivity/plan/SKILL.md`](productivity/plan/SKILL.md)                     | Turn a ready, grilled CONTEXT.md handoff into an isolated Git task branch and a structured, phased implementation plan under docs/tasks/ using TASK.md and PHASE.md templates without writing production code (/plan, [PLAN]).                                                     |
| [`productivity/ship/SKILL.md`](productivity/ship/SKILL.md)                     | Run zero-script shipping via native git and gh CLI: update CHANGELOG.md ([Unreleased]) and host docs, verify checks and Conventional Commits, open a PR from templates/PR.md, watch CI and reviews (<= 3 cycles), and handle opt-in release tags (/ship, [SHIP]).                  |
| [`productivity/to-ship/SKILL.md`](productivity/to-ship/SKILL.md)               | Single entry wrapper triggering the end-to-end 2-checkpoint delivery workflow from discovery through verified PR shipping by delegating to context, plan, execute, test, review, and ship (/to-ship, [TO-SHIP]).                                                                   |

<!-- factory-index:end -->

## Connected To

- **Root Index:** [Repository Overview](../README.md)
- **Owning Agents:** [`agents/`](../agents/README.md) (bidirectional `AGENT.md` ↔ `SKILL.md` links)
- **Templates & Rules:** [`templates/`](../templates/README.md), [`rules/`](../rules/README.md), and [`principles/`](../principles/README.md)
- **Validation & Sync:** [`schemas/skill.schema.json`](../schemas/skill.schema.json), [`skill-integrity.ts`](../scripts/lib/validators/skill-integrity.ts), and [`scripts/sync-skills.ts`](../scripts/sync-skills.ts)
- **Evaluation Suites:** [`evals/`](../evals/README.md)
