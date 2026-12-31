---
name: bugfix-and-incident
title: "Bugfix and Incident Playbook"
description: "Sequence bug reproduction, root-cause diagnosis, sibling caller fixes, regression tests, runtime verification, and safe PR shipping."
owner: agents/architect-agent/AGENT.md
layers: [common, api, ui, hooks, database]
principles:
  - principles/kiss.md
  - principles/single-responsibility.md
  - principles/law-of-demeter-tell-dont-ask.md
skills:
  - skills/productivity/context/SKILL.md
  - skills/productivity/plan/SKILL.md
  - skills/engineering/test/SKILL.md
  - skills/engineering/review/SKILL.md
  - skills/engineering/verify/SKILL.md
  - skills/productivity/ship/SKILL.md
rules:
  - rules/typescript/common/error-handling.md
  - rules/typescript/common/type-safety.md
tags: [playbooks, bugfix, incident, root-cause]
---

# Bugfix and Incident Playbook

Reproduce defects, trace root causes across callers, and ship a verified fix without band-aid patches.

## Trigger & Scope

- **Use when:** Fixing production defects, failing CI checks, runtime regressions, or incident hotfixes.
- **Owner:** [`architect-agent`](../agents/architect-agent/AGENT.md).
- **Why / Judgement:** [`kiss.md`](../principles/kiss.md), [`single-responsibility.md`](../principles/single-responsibility.md), [`law-of-demeter-tell-dont-ask.md`](../principles/law-of-demeter-tell-dont-ask.md).
- **Rules:** [`error-handling.md`](../rules/typescript/common/error-handling.md), [`type-safety.md`](../rules/typescript/common/type-safety.md).

## Sequence

1. **Capture evidence:** Run [`context`](../skills/productivity/context/SKILL.md) with failing stack traces, logs, and exact `path:line` pointers.
2. **Isolate branch and scope:** Run [`plan`](../skills/productivity/plan/SKILL.md) for a `fix/<NNN>-<slug>` branch and minimal fix phases.
3. **Write failing test first:** Run [`test`](../skills/engineering/test/SKILL.md) to prove the bug reproduces before changing production code.
4. **Trace root cause and fix all callers:** Write the 4-line Root-Cause Brief, fix the root cause and sibling callers, and avoid `?.` or empty `catch` hacks.
5. **Audit diff and runtime:** Run [`review`](../skills/engineering/review/SKILL.md) (`check-rules.ts`) and [`verify`](../skills/engineering/verify/SKILL.md) against live endpoints or flows.
6. **Ship verified fix:** Run [`ship`](../skills/productivity/ship/SKILL.md) after `pre-ship` passes and watch CI to Merge-Ready.

## Exit & Recovery

- **Done when:** Regression test fails without the fix and passes with it, all callers are clean, and CI is green.
- **Recovery:** If a fix fails 3 cycles or exposes a breaking contract change, stop and escalate for user decision before merging.
