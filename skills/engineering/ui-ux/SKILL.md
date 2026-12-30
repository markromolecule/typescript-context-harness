---
name: ui-ux
description: "Audit mood boards, resolve canonical UI/UX sources, grill layout and chrome choices, and author repo-root DESIGN.md. Use before styling or building UI screens. Do not use for backend logic or copy-only edits."
compatibility: Requires templates/DESIGN.md and rules/typescript/ui/frontend.md
tags: [ui-ux, design-system, frontend, mobile, design-grill]
---

# UI/UX Design System & Source Routing

Create a mood-board-grounded, grill-verified repo-root `DESIGN.md` from canonical upstream design sources and audit screens against generic UI templates.

## Role & Scope

- **Owner:** [`ui-ux-agent`](../../../agents/ui-ux-agent/AGENT.md). **Rule:** [`rules/typescript/ui/frontend.md`](../../../rules/typescript/ui/frontend.md).
- **References (load on demand):**
  - [`references/external-sources.md`](./references/external-sources.md): Resolution order for `apple-design`, `ui-ux-pro-max`, live Apple HIG `.md` URLs, and offline floor.
  - [`references/design-grill-and-ux.md`](./references/design-grill-and-ux.md): Interactive `⏸` Design Grill, anti-card-soup and chrome/footer rules, motion/type checks, and audit table.
- **Use when:** Creating `DESIGN.md`, designing new screens, or reviewing UI layouts. **Do not use for:** Backend logic or text-only copy edits.

## Workflow

1. **Check mood board first (`⏸` if missing):** Look in `docs/design/moodboard/`, `design/moodboard/`, `docs/context/`, or user attachments/links. Extract concrete visual cues. If none exist, pause and ask unless the user explicitly confirms a written brief only.
2. **Resolve upstream sources:** Follow [`references/external-sources.md`](./references/external-sources.md): local `apple-design` / `ui-ux-pro-max` first, live Apple HIG `.md` topic URLs second, `ui-skills.com` or offline floor third.
3. **Run interactive Design Grill (`⏸` stop):** Ask 1 to 3 questions per turn per [`references/design-grill-and-ux.md`](./references/design-grill-and-ux.md). Cover archetype, layout, cards, chrome, Design Dials, and anti-goals. Skip only on explicit user opt-out (`grill_status: user-opted-out`).
4. **Author `DESIGN.md` and pause (`⏸`):** Scaffold repo-root `DESIGN.md` from [`templates/DESIGN.md`](../../../templates/DESIGN.md) with concrete tokens, layout rules, and anti-goals. Wait for explicit user approval (`status: approved`) before coding UI.
5. **Enforce read-first and audit:** Always read approved `DESIGN.md` before editing UI. If missing or unapproved, run Steps 1 to 4 first. Audit finished screens against `DESIGN.md` and `design-grill-and-ux.md`.

## Output & Guards

- **Outputs:** Approved repo-root `DESIGN.md`, or a `Surface | Before | After | Why` UI review table.
- **Guards:** Reject card soup, 4-column boilerplate footers, raw `#0000FF`/`blue-500`, purple-gradient heroes, emoji icons, missing focus rings, and `> 300ms`/`ease-in`/`scale(0)` motion.
