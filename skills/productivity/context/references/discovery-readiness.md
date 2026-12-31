# Discovery Specification and Readiness

Use this checklist when writing or auditing `docs/context/YYYY-MM/<sunday>/<slug>/CONTEXT.md` (resolved via `node <factory>/scripts/doc-path.ts context <slug>` from [`templates/CONTEXT.md`](../../../../templates/CONTEXT.md)). Keep `CONTEXT.md` focused on goals, boundaries, and decisions; leave task breakdown to `plan`.

## Required `CONTEXT.md` Contents

- **Frontmatter:** `status` (`draft | grilling | ready | shipped | archived`) and `grill_status` (`pending | completed | auto-clear | user-opted-out`).
- **Goal & Actors:** Problem, user value, measurable success criteria, affected actors, and permissions.
- **Scenarios:** Primary flow plus applicable edge, failure, abuse, concurrency, and recovery outcomes.
- **Scope & Non-Goals:** Explicit deliverables and exclusions protecting downstream planning.
- **Evidence Table:** `path:line` or URL, state (`verified | assumption | unknown | conflict`), and 1-line consequence. Mark new files as proposed.
- **Linked ADRs:** 1-line rows linking `docs/adr/YYYY-MM/<sunday>/ADR-NNNN-*.md` (never duplicate ADR prose).
- **Open Unknowns:** Question, owner, `ready` blocker flag, and resolution (prune resolved rows before `ready`).

## Line Budgets

- `CONTEXT-MAP.md`: `<= 60` lines (active-only pointer index; shipped contexts move to `ARCHIVE.md`).
- `CONTEXT.md`: `<= 120` lines (no pasted files or raw Q&A transcripts).
- `docs/glossary.md`: Create only when domain terms risk ambiguity.

## Ready Gate (Required Before `plan`)

Set `status: ready` only when all four hold:

1. `grill_status` is `completed`, `auto-clear` (zero unknowns/forks), or `user-opted-out` (explicit opt-out with zero unknowns/forks).
2. Measurable success, scope, non-goals, actors, and failure recovery scenarios are explicit.
3. Every material architectural fork has an `accepted` ADR linked in both `CONTEXT.md` and `CONTEXT-MAP.md`.
4. `node <factory>/scripts/check-gates.ts --gate pre-plan --context <CONTEXT.md>` exits `0`.

If scope changes after grilling, reopen `grill-with-docs` (`status: grilling`) and re-verify linked ADRs before planning.
