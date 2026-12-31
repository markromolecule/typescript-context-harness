---
name: feature-delivery
title: "Feature Delivery Playbook"
description: "Sequence end-to-end feature work from discovery through Checkpoint 1, atomic phases, verification, and Merge-Ready PR."
owner: agents/pm-agent/AGENT.md
layers: [common, api, ui, hooks, database]
principles:
  - principles/kiss.md
  - principles/single-responsibility.md
skills:
  - skills/productivity/to-ship/SKILL.md
  - skills/productivity/context/SKILL.md
  - skills/engineering/grill-with-docs/SKILL.md
  - skills/productivity/adr/SKILL.md
  - skills/productivity/plan/SKILL.md
  - skills/productivity/execute/SKILL.md
  - skills/engineering/test/SKILL.md
  - skills/engineering/review/SKILL.md
  - skills/engineering/verify/SKILL.md
  - skills/productivity/ship/SKILL.md
rules:
  - rules/global/git-commit.md
  - rules/global/1-3-1-rule.md
tags: [playbooks, feature, delivery, workflow]
---

# Feature Delivery Playbook

Order multi-file feature work from scope confirmation to a Merge-Ready pull request.

## Trigger & Scope

- **Use when:** Adding features, changing behavior, or editing multiple files. Skip for read-only Q&A or explicit 1-line fixes.
- **Owner:** [`pm-agent`](../agents/pm-agent/AGENT.md).
- **Why / Judgement:** [`kiss.md`](../principles/kiss.md), [`single-responsibility.md`](../principles/single-responsibility.md).
- **Rules:** [`git-commit.md`](../rules/global/git-commit.md), [`1-3-1-rule.md`](../rules/global/1-3-1-rule.md).

## Sequence

1. **Enter delivery loop:** Start with [`to-ship`](../skills/productivity/to-ship/SKILL.md).
2. **Ground requirements:** Run [`context`](../skills/productivity/context/SKILL.md) to write `CONTEXT.md` from verified file pointers.
3. **Resolve unknowns and forks:** Run [`grill-with-docs`](../skills/engineering/grill-with-docs/SKILL.md) for blocking unknowns and [`adr`](../skills/productivity/adr/SKILL.md) for material architectural forks. Pass `pre-plan`.
4. **Plan and pause (Checkpoint 1):** Run [`plan`](../skills/productivity/plan/SKILL.md) to allocate the task branch and hook-safe phases. Wait for approval, then run `approve-task.ts`.
5. **Implement by phase:** Run [`execute`](../skills/productivity/execute/SKILL.md) to build Phases `01..N` with one atomic commit each.
6. **Verify before PR:** Chain [`test`](../skills/engineering/test/SKILL.md), [`review`](../skills/engineering/review/SKILL.md), [`verify`](../skills/engineering/verify/SKILL.md), and `pre-ship`.
7. **Review gate (Checkpoint 2) and ship:** Pause with the Phase Commit table (unless auto-ship was opted in), then run [`ship`](../skills/productivity/ship/SKILL.md).

## Exit & Recovery

- **Done when:** One grouped PR reaches **Merge-Ready** with green CI, updated `CHANGELOG.md`, and archived `CONTEXT.md`.
- **Recovery:** Stop on failing gates, unresolved forks, or 3 consecutive check failures. Diagnose root cause before editing code.
