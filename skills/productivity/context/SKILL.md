---
name: context
description: Turn an ambiguous feature or change request into lean, verified documentation (CONTEXT-MAP.md, CONTEXT.md, and linked ADRs) by enforcing mandatory grill-with-docs interrogation and user-approved adr decisions before plan handoff (/context, [CONTEXT]).
compatibility: Requires templates/CONTEXT-MAP.md and templates/CONTEXT.md
---

# Context Before Planning

Establish a single, token-efficient source of truth for a feature and drive the 2-checkpoint loop (`context (adaptive grill + ADRs if forks) -> plan -> Checkpoint 1 approval -> execute -> test -> review -> pre-ship -> Checkpoint 2 Pre-PR Review -> ship`) defined in [`references/handoff.md`](./references/handoff.md).

## Agent Role Ownership

- **Primary Owner:** [`pm-agent`](../../../agents/pm-agent/AGENT.md) (requirements, actors, scope, non-goals, ready gate).
- **Collaborator:** [`architect-agent`](../../../agents/architect-agent/AGENT.md) (invoked via `grill-with-docs` and `adr` for technical boundaries and tradeoffs).
- **Specialist Consultants (lazy-loaded only if touched):** [`ui-ux-agent`](../../../agents/ui-ux-agent/AGENT.md) (UI/UX & design systems), [`db-agent`](../../../agents/db-agent/AGENT.md) (schema/Prisma/Kysely queries), [`devops-agent`](../../../agents/devops-agent/AGENT.md) (CI/CD, env/secrets, deploys).

## Output Layout

```text
docs/
├── context/
│   ├── CONTEXT-MAP.md                 # Global pointer index (≤ 60 lines)
│   └── <feature>-<date>/
│       ├── CONTEXT.md                 # Lean feature brief for plan (≤ 120 lines)
│       └── docs/                      # Optional (e.g., glossary.md: create only if needed)
└── adr/
    └── ADR-NNNN-<slug>.md             # Created by adr skill for material tradeoffs
```

## Adaptive Grill & Checkpoint 1 Gate

- **Adaptive grill (`ADR-0018`):** Run [`grill-with-docs`](../../engineering/grill-with-docs/SKILL.md) whenever blocking unknowns, scope ambiguity, or architectural forks exist. Never self-answer open unknowns or assume user tradeoffs.
- **Auto-clear fast path:** When the request is unambiguous with zero blocking unknowns and zero architectural forks, record `grill_status: auto-clear` (or `user-opted-out` on explicit opt-out). Set `status: ready` and proceed directly into `plan` so the user confirms context and phases together at **Checkpoint 1 (`⏸`)**.

## Procedure

### 1. Detect Mode (New vs. Amend) & Ground (`status: draft`, `grill_status: pending`)

- Check `git symbolic-ref --quiet --short HEAD` and `docs/context/CONTEXT-MAP.md`:
  - **Amend Mode (default on active unmerged task branch):** When `HEAD` matches an unmerged `<type>/<NNN>-<slug>` branch in `CONTEXT-MAP.md`, announce `Amending active context on <branch>`. Update the existing `CONTEXT.md` in place (`status: grilling`, `grill_status: pending`) for the delta only, unless the user asks for a _"new feature"_.
  - **New Mode:** When on a base branch (`main`/`master`/`develop`), or on explicit user override, create a new `docs/context/<feature>-<date>/CONTEXT.md` from [`templates/CONTEXT.md`](../../../templates/CONTEXT.md) and register it in `docs/context/CONTEXT-MAP.md` ([`templates/CONTEXT-MAP.md`](../../../templates/CONTEXT-MAP.md)). If `HEAD` is an already-merged feature branch, note that `plan` must branch from fresh `origin/main` rather than nesting.
- Inspect only codebase files relevant to the request; record facts as `path:line` pointers (never paste file contents). Include initial goal, actors, scope, non-goals, evidence links, open unknowns, and `grill_status: pending`.

### 2. Run Adaptive `grill-with-docs` (`status: grilling`)

- If blocking unknowns or forks remain after grounding, hand off `CONTEXT.md` and `CONTEXT-MAP.md` to [`grill-with-docs`](../../engineering/grill-with-docs/SKILL.md) to ask 1-3 questions per branch (`⏸`).
- If zero blocking unknowns or forks exist, record `grill_status: auto-clear` and proceed to Step 4 to combine confirmation with `plan` at Checkpoint 1.

### 3. Trigger `adr` for Architectural Forks (`status: proposed` → User Approval)

- Whenever grounding or grilling uncovers a material architectural fork (data model, API contract, state architecture, external dependency, or hard-to-reverse boundary), invoke [`adr`](../adr/SKILL.md) to write `docs/adr/ADR-NNNN-<slug>.md` (`status: proposed`).
- **Stop and wait** for explicit user approval to move each ADR to `status: accepted` before proceeding to Step 5.

### 4. Sync & Prune (Anti-Bloat Pass)

- Ensure every accepted ADR is linked via a **1-line row** in both `CONTEXT.md` and `CONTEXT-MAP.md`. Never copy ADR rationale into `CONTEXT.md`.
- Delete resolved Q&A transcripts and superseded notes from `CONTEXT.md`; keep only final decisions, constraints, and links.

### 5. Ready Gate & Jump to `plan` (`status: ready`)

- Audit `CONTEXT.md` against [`references/discovery-readiness.md`](./references/discovery-readiness.md) and verify `grill_status` is `completed`, `auto-clear`, or `user-opted-out` with zero unapproved ADRs.
- If ADRs were proposed, stop for ADR approval first. Otherwise set `status: ready`, run `node <factory>/scripts/check-gates.ts --gate pre-plan --context <CONTEXT.md>`, and jump to [`plan`](../plan/SKILL.md) so the user confirms context and phases together at **Checkpoint 1 (`⏸`)** via [`references/handoff.md`](./references/handoff.md).

## Anti-Bloat & Token-Efficiency Rules

- **Link, never duplicate:** Reference `path:line`, `rules/`, `principles/`, and `docs/adr/` by link without copying files, manuals, or ADR bodies.
- **Hard budgets:** `CONTEXT-MAP.md` ≤ 60 lines; `CONTEXT.md` ≤ 120 lines; create `docs/` files only when genuinely needed.
- **No implementation plans:** Keep `CONTEXT.md` focused on _what_, _why_, and _boundaries_; leave task breakdown and file-by-file execution steps to `plan`.
