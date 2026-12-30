---
name: grill-with-docs
description: Relentlessly interview the user on a feature's CONTEXT.md with mandatory stop-and-wait Q&A turns to resolve ambiguities, sharpen boundaries, create minimal supporting docs (glossary), and trigger adr for architectural forks (/grill-with-docs, [GRILL]).
compatibility: Requires templates/GLOSSARY.md
---

# Grill with Docs

Sharpen a feature's `CONTEXT.md` through a focused, interactive design interview, updating durable docs as decisions land and routing material architectural choices to [`adr`](../../productivity/adr/SKILL.md).

## Agent Role Ownership

- **Primary Owner:** [`architect-agent`](../../../agents/architect-agent/AGENT.md) (design interrogation, edge cases, boundaries, rules/principles alignment).
- **Collaborator:** [`pm-agent`](../../../agents/pm-agent/AGENT.md) (scope, non-goals, and user-value arbitration).
- **Specialist Consultants (lazy-loaded only if touched):** [`ui-ux-agent`](../../../agents/ui-ux-agent/AGENT.md) (UI/UX & design systems), [`db-agent`](../../../agents/db-agent/AGENT.md) (schema/Prisma/Kysely/indexes), [`devops-agent`](../../../agents/devops-agent/AGENT.md) (CI/CD, deploys, observability).

## Inputs & Outputs

- **Reads:** `docs/context/CONTEXT-MAP.md` and `docs/context/<feature>-<date>/CONTEXT.md` (if missing, invoke [`context`](../../productivity/context/SKILL.md) first to scaffold them).
- **Updates:** `docs/context/<feature>-<date>/CONTEXT.md` (`status: grilling`, sharpened decisions, scenarios, evidence, pruned unknowns, and `grill_status: completed` once resolved).
- **Creates (only when needed):**
  - `docs/context/<feature>-<date>/docs/glossary.md`: Only when domain terms are ambiguous or overloaded.
  - `docs/adr/ADR-NNNN-<slug>.md`: Delegated to [`adr`](../../productivity/adr/SKILL.md) for material architectural forks.

## Adaptive Trigger & Stop-and-Wait Rule

- **When to run (`ADR-0018`):** Run whenever blocking unknowns, ambiguous boundaries, or architectural forks exist. If the prompt is already unambiguous with zero unknowns or forks, return `grill_status: auto-clear` so `context` and `plan` combine confirmation at Checkpoint 1.
- **Never answer your own questions or fabricate user choices.** Ask 1 to 3 questions for one branch, then **STOP and wait for the user's reply**. Never move to the next branch or accept an ADR early.

## Procedure

### 1. Ground Before Asking

- Read `CONTEXT-MAP.md` and `CONTEXT.md`; set `status: grilling`.
- Check the codebase for any open unknown that can be verified directly. Never ask questions the repo already answers.
- Rank remaining decision branches by blast radius (scope/actors → data/contracts → failure/recovery → edge cases).

### 2. Interview One Branch at a Time (`⏸` Stop & Wait)

- Walk down each unresolved branch relentlessly until every shared assumption is explicit.
- Ask 1 to 3 concise questions with a recommended default when one exists. End your turn and wait for user answers.
- Stress-test against governing [`principles/`](../../../principles/) and [`rules/typescript/`](../../../rules/typescript/) boundaries (ownership, dependency direction, KISS, error handling).

### 3. Trigger `adr` on Architectural Forks (`⏸` Stop for Approval)

- When a branch reveals a hard-to-reverse technical choice (storage, API contract, auth boundary, state ownership, library choice), invoke [`adr`](../../productivity/adr/SKILL.md). Run a 1-3-1 comparison, write `docs/adr/ADR-NNNN-<slug>.md` (`status: proposed`), and pause for approval.

### 4. Write Sharpened Docs as Decisions Land

- Immediately record each user-confirmed decision into `CONTEXT.md` (Scope, Actors, Scenarios, Evidence, or Linked ADRs).
- Add a term to `docs/context/<feature>-<date>/docs/glossary.md` (from [`templates/GLOSSARY.md`](../../../templates/GLOSSARY.md)) only when a domain concept could be misread by `plan` or engineers.

### 5. Prune, Mark `grill_status: completed` & Hand Back to `context`

- Remove resolved rows from `Open Unknowns`; **never** dump raw interview Q&A logs into `CONTEXT.md`.
- Once zero blocking unknowns or conflicts remain, set `grill_status: completed` in `CONTEXT.md` and hand back to [`context`](../../productivity/context/SKILL.md) to run the Ready Gate confirmation before `plan`.

## Anti-Bloat Rules

- Keep every entry to crisp bullets or table rows without narrative transcripts.
- Do not create `docs/glossary.md` or extra files inside `docs/` unless they eliminate real ambiguity.
- Do not duplicate ADR content inside `CONTEXT.md`; link the ADR in 1 line.
