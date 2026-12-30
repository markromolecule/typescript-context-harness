# Design Grill & Anti-Generic UX Reference

Grill layout, chrome, and visual craft before authoring `DESIGN.md`, then enforce those exact choices during implementation and review.

## 1. Interactive Design Grill (`⏸` Stop & Wait)

Run right after the Mood Board check and before drafting `DESIGN.md`. Ask 1 to 3 concise questions per turn with a default, then wait for replies:

1. **Archetype & Primary Action:** Workspace, editorial, analytics, commerce, marketing/docs, or mobile utility? What is the single primary action per view?
2. **Page Composition & Card Discipline:** Which layout fits each screen (full-bleed canvas, split-pane, inspector workbench, editorial column, table/list, bento) instead of boxed cards?
3. **Navigation, Header & Footer:** Which restrained chrome fits desktop and mobile (collapsible rail, `⌘K` bar, quiet top bar, bottom tabs)? Does the product need a footer (apps default to none or a 1-line status bar)?
4. **Design Dials & Anti-Goals:** Confirm the 4 Design Dials (`Variance`, `Motion`, `Density`, `Corners`) and list 3 to 5 explicit Design Anti-Goals.

Skip only if the user explicitly opts out ("skip design grill") and provides a mood board or reference (`grill_status: user-opted-out`). Still pause for `DESIGN.md` approval.

## 2. Anti-Generic Layout & Chrome Rules

- **Whitespace before boxes:** Group elements with spacing, type hierarchy, and alignment before borders or fills. Keep internal padding `<=` outer group separation.
- **Dividers and stepped surfaces:** Use hairline dividers (`rgba(0,0,0,0.08)` light / `rgba(255,255,255,0.09)` dark) and at most 3 surface tiers (`canvas -> surface -> elevated`).
- **Card Discipline:** Use cards only for discrete, clickable, or heterogeneous peer items (selectable tiles, media previews). Never wrap full sections, KPI rows, forms, or articles in `rounded-lg shadow-md p-6` boxes.
- **Content-first chrome:** Primary content commands the viewport without oversized hero banners or 6-link marketing navbars inside workspaces. Keep one solid primary button per toolbar or dialog.
- **Intentional footers:** Apps and dashboards use no footer or a 1-line shortcut/status bar. Marketing or docs pages use a compact footer, never a 4-column placeholder link farm.

## 3. Visual & Motion Craft Checks

- **Motion:** Do not animate high-frequency actions (typing, rapid toggles, keyboard list navigation). Keep transitions `< 300ms` (`120-160ms` hover/press, `180-240ms` popovers, `240-280ms` modals/sheets). Use custom `ease-out` (`cubic-bezier(0.22, 1, 0.36, 1)`) or interruptible springs. Ban `ease-in` and `scale(0)` entrances; enter overlays from `scale(0.95-0.97)` + `opacity: 0`, add `active:scale-[0.97-0.98]`, and honor `prefers-reduced-motion`.
- **Geometry & Type:** Use concentric radii (`outerRadius = innerRadius + padding`), `±1-2px` optical icon alignment, and hairline borders with layered shadows. Set tight display tracking (`-0.02em` to `-0.025em`) with `text-wrap: balance`, `60-75ch` body measure, `tabular-nums`, and all interactive states (`default`, `hover`, `active`, `focus-visible`, `disabled`, `loading`, `empty`, `error`).
- **Hard Rejections:** Default `#0000FF`/`blue-500`, purple-to-cyan gradient heroes, neon glows, decorative badge spam, and emojis as UI icons.

## 4. UI Audit Table

| Surface / Element       | Before (Generic Default)    | After (Fix + `DESIGN.md` Token)  | Why (UX / Craft Rule)                 |
| ----------------------- | --------------------------- | -------------------------------- | ------------------------------------- |
| `<screen or component>` | `<card soup / generic nav>` | `<layout grammar / exact token>` | `<hierarchy / speed / accessibility>` |
