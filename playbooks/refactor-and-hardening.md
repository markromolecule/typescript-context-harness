---
name: refactor-and-hardening
title: "Refactor and Hardening Playbook"
description: "Sequence contract-preserving modularization, static TypeScript rule audits, and regression verification without changing external behavior."
owner: agents/architect-agent/AGENT.md
layers: [common, api, ui, hooks]
principles:
  - principles/single-responsibility.md
  - principles/composition-over-inheritance.md
  - principles/interface-segregation.md
  - principles/kiss.md
skills:
  - skills/engineering/refactor/SKILL.md
  - skills/engineering/test/SKILL.md
  - skills/engineering/review/SKILL.md
  - skills/engineering/verify/SKILL.md
rules:
  - rules/typescript/common/pragmatic-design.md
  - rules/typescript/common/module-and-imports.md
  - rules/typescript/common/type-safety.md
tags: [playbooks, refactor, modularity, hardening]
---

# Refactor and Hardening Playbook

Split oversized or mixed-concern modules while keeping public contracts and runtime behavior unchanged.

## Trigger & Scope

- **Use when:** Splitting god files, removing circular imports, or tightening types without changing user-facing behavior.
- **Owner:** [`architect-agent`](../agents/architect-agent/AGENT.md).
- **Why / Judgement:** [`single-responsibility.md`](../principles/single-responsibility.md), [`composition-over-inheritance.md`](../principles/composition-over-inheritance.md), [`interface-segregation.md`](../principles/interface-segregation.md), [`kiss.md`](../principles/kiss.md).
- **Rules:** [`pragmatic-design.md`](../rules/typescript/common/pragmatic-design.md), [`module-and-imports.md`](../rules/typescript/common/module-and-imports.md), [`type-safety.md`](../rules/typescript/common/type-safety.md).

## Sequence

1. **Lock baseline behavior:** Run [`test`](../skills/engineering/test/SKILL.md) first so existing contract tests pass before moving code.
2. **Extract focused modules:** Run [`refactor`](../skills/engineering/refactor/SKILL.md) to separate cohesive responsibilities without speculative wrappers or behavior changes.
3. **Audit rules and cycles:** Run [`review`](../skills/engineering/review/SKILL.md) with `check-rules.ts` to verify strict types, clean module imports, and zero circular dependencies.
4. **Confirm runtime parity:** Run [`verify`](../skills/engineering/verify/SKILL.md) across touched endpoints or UI surfaces to prove external contracts did not drift.

## Exit & Recovery

- **Done when:** All baseline tests, typecheck, and `check-rules.ts` pass with unchanged public signatures and smaller, single-purpose modules.
- **Recovery:** If a refactor requires changing public behavior, stop and switch to [`feature-delivery.md`](./feature-delivery.md).
