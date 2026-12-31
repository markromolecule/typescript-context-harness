---
name: adr
description: "Compare three viable options using the 1-3-1 rule and record a user-approved architecture decision under docs/adr/. Use for material, hard-to-reverse technical forks. Do not use for routine edits or settled rules."
compatibility: Requires templates/ADR.md and rules/global/1-3-1-rule.md
tags: [adr, architecture, decisions, tradeoffs, 1-3-1]
---

# Architecture Decision Record (ADR)

Evaluate a material technical fork with the [1-3-1 rule](../../../rules/global/1-3-1-rule.md) and record a user-approved decision under `docs/adr/`.

## Role & Scope

- **Owner:** [`architect-agent`](../../../agents/architect-agent/AGENT.md). **Collaborator:** [`pm-agent`](../../../agents/pm-agent/AGENT.md).
- **Consultants (only if touched):** [`db-agent`](../../../agents/db-agent/AGENT.md), [`devops-agent`](../../../agents/devops-agent/AGENT.md), [`ui-ux-agent`](../../../agents/ui-ux-agent/AGENT.md).
- **Use when:** Invoked directly (`/adr`) or by [`context`](../context/SKILL.md) / [`grill-with-docs`](../../engineering/grill-with-docs/SKILL.md) on a hard-to-reverse data, API, auth, state, or dependency fork.
- **Do not use for:** Routine refactors or rules already mandated under `rules/typescript/`.

## Workflow

1. **Check prior ADRs and path:** Run `node <factory>/scripts/doc-path.ts adr <slug>` to get the next sequential ID (`ADR-NNNN`) and `docs/adr/YYYY-MM/<sunday>/` path. Scan `docs/adr/README.md` and `docs/context/CONTEXT-MAP.md` for existing decisions, and ground constraints in repo `path:line` facts.
2. **Draft 1-3-1 comparison:** Follow [`rules/global/1-3-1-rule.md`](../../../rules/global/1-3-1-rule.md): define 1 problem and success condition, compare 3 viable options (zero strawmen), and justify 1 recommendation by KISS, cost, and reversibility.
3. **Write proposed ADR and stop (`⏸`):** Create `docs/adr/YYYY-MM/<sunday>/ADR-NNNN-<slug>.md` from [`templates/ADR.md`](../../../templates/ADR.md) (`<= 80` lines) with `status: proposed` and exact relative `featureContext` link. Present the 1-3-1 table and wait for explicit user approval before changing `status` to `accepted` (or marking a replaced ADR `superseded`).
4. **Sync 1-line link back:** Add one link row in `CONTEXT.md` (`## 6. Linked Decisions`) and `docs/context/CONTEXT-MAP.md` (`ADRs` column and active ADR table), then return control to [`context`](../context/SKILL.md) or [`grill-with-docs`](../../engineering/grill-with-docs/SKILL.md).

## Output & Guards

- **Outputs:** Accepted `docs/adr/YYYY-MM/<sunday>/ADR-NNNN-<slug>.md` (`<= 80` lines) with migration impact and verification criteria, plus 1-line links in `CONTEXT-MAP.md` and `CONTEXT.md`.
- **Guards:** Never auto-accept an ADR without explicit user confirmation, and never copy ADR prose into `CONTEXT.md`.
