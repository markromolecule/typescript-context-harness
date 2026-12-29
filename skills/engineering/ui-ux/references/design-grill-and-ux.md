# Design Grill Protocol & Anti-Generic UX Craft

Prevent generic AI templates (card soup, boilerplate navbars/footers, untouched defaults) by grilling layout, chrome, and craft before writing `DESIGN.md`. Enforce those concrete choices during implementation and review.

## 1. Mandatory Interactive Design Grill (`⏸` Stop & Wait)

Run this grill immediately after the Mood Board check and **before** drafting `DESIGN.md`. Ask 1-3 concise questions per turn with a concrete recommended default, and **stop to wait for the user's reply** (never fabricate preferences):

1. **Product Archetype & Core Job-to-be-Done:**
   - What surface archetype is this (workspace, editorial, analytics, commerce, marketing/docs, mobile utility)? What is the single primary action on each core view?
2. **Page Composition & Card Discipline:**
   - Which layout grammar fits each screen (full-bleed canvas, split-pane, inspector workbench, editorial column, table/list, bento) instead of defaulting to boxed cards?
3. **Navigation, Header & Footer Architecture:**
   - Which restrained chrome pattern defers to content on desktop and mobile (collapsible rail, `⌘K` bar, quiet top bar, bottom tab bar)? Does this product even need a footer (apps usually use none or a slim status bar; only marketing/docs need a compact footer)?
4. **Design Dials & Explicit Anti-Goals:**
   - Confirm the 4 Design Dials (`Variance`, `Motion`, `Density`, `Corners`) and list **3-5 Design Anti-Goals** (specific clichés this product must never resemble).

- **Explicit Opt-Out Fast Path:** Skip grilling only if the user explicitly opts out ("skip design grill") AND provides a mood board or reference. Record `grill_status: user-opted-out` and still pause for final `DESIGN.md` approval.

## 2. Anti-Generic UX Playbook (Alternatives to Slop)

### Killing "Card Soup" (Page Over Boxes)

- **Whitespace and alignment first:** Group related content with spacing rhythm, typography, and column alignment before adding borders or fills. Keep internal padding <= external separation between sibling groups.
- **Dividers and surface stepping over repetitive cards:** Use hairline translucent dividers (`rgba(0,0,0,0.08)` light / `rgba(255,255,255,0.09)` dark) and at most 3 surface tiers (`canvas` → `surface` → `elevated`) to separate regions cleanly.
- **Strict Card Discipline Rule:** Use cards **only** for discrete, heterogeneous, or clickable peer items (e.g., selectable project tiles, media previews, draggable items). Never wrap whole page sections, KPI metric rows (use a hairline stat strip or crisp table), forms, or prose articles in generic `rounded-lg shadow-md p-6` boxes.

### Killing Generic Headers, Footers & Heroes

- **Content-first deference:** Primary content must command the viewport immediately. Never push real work below oversized hero banners, welcome cards, or multi-row chrome.
- **Restrained navigation chrome:** Match navigation to product depth (quiet utility header, collapsible rail, command palette, or mobile bottom tabs). Never add a 6-link marketing navbar and neon CTA pill to an app workspace.
- **Intentional footer policy:** Workspaces and dashboards default to **no footer** (or a 1-line status/shortcut bar). Public marketing or docs pages use a compact footer, never a 4-column placeholder link farm.
- **One primary action per surface:** Never place two competing solid primary buttons side-by-side in a toolbar, dialog, or sheet.

## 3. Non-Negotiable Visual & Motion Craft Checks

- **Motion & Tactile Feel:**
  - Never animate high-frequency routine actions (typing, rapid checkbox toggling, keyboard list navigation).
  - Keep standard UI transitions `< 300ms` (`120-160ms` hover/press/tooltips, `180-240ms` popovers, `240-280ms` modals/sheets); default to strong custom `ease-out` (`cubic-bezier(0.22, 1, 0.36, 1)`) or interruptible physics springs with velocity handoff.
  - Never use `ease-in` or `scale(0)` on entrances. Enter overlays from `scale(0.95-0.97)` + `opacity: 0` at `transform-origin`, add `active:scale-[0.97-0.98]`, and honor `prefers-reduced-motion`.
- **Geometry, Depth & Typography:**
  - Enforce concentric radii (`outerRadius = innerRadius + padding`), optical glyph alignment (`±1–2px` on asymmetric icons), and hairline translucent borders + layered contact/ambient shadows instead of heavy raw `shadow-md`.
  - Apply tight display tracking (`-0.02em` to `-0.025em`) with `text-wrap: balance`, `60–75ch` body measure, `font-variant-numeric: tabular-nums` on every metric/price/table/timestamp, and explicit interactive states (`default`, `hover`, `active`, `focus-visible`, `disabled`, `loading`, `empty`, `error`).
- **Hard Rejections:** Untouched `#0000FF`/`blue-500` defaults, purple-to-cyan gradient heroes, neon CTA glows, decorative pill-badge spam on headings, and emojis used as UI icons.

## 4. Anti-Generic Review Format (`Before | After | Why`)

When auditing an existing screen or component, report concrete layout, chrome, token, and motion fixes in a compact table:

| Surface / Element       | Before (Generic / Slop)           | After (Intentional Fix + Token)            | Why (UX / Craft Principle)                        |
| ----------------------- | --------------------------------- | ------------------------------------------ | ------------------------------------------------- |
| `<screen or component>` | `<card soup / generic nav / ...>` | `<layout grammar / exact DESIGN.md token>` | `<hierarchy / deference / speed / accessibility>` |
