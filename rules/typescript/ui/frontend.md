---
name: frontend
description: Enforce typography, color, spacing, layout, responsive, and motion rules to avoid generic LLM styling.
scope: All frontend UI styling, typography, colors, layouts, and animations.
appliesTo:
  [
    "**/src/**/components/**/*.tsx",
    "**/src/**/styles/**/*.css",
    "**/app/**/*.tsx",
    "**/app/**/*.css",
  ]
layers: ["ui", "components"]
principles: ["principles/open-closed.md", "principles/kiss.md"]
alwaysApply: false
---

# Frontend Styling and Craftsmanship

Replace generic LLM styling with strict typographic scales, semantic tokens, and purposeful motion across web and mobile surfaces.

## Mandatory `DESIGN.md` Read-First Contract

- **Read repo-root `DESIGN.md` first:** Any task that creates or edits UI screens, layouts, components, or styles MUST read an approved `DESIGN.md` (`status: approved`, `grill_status: completed | user-opted-out`). Enforce its UX Architecture (layout model, card rules, navigation/footer policy, anti-goals) and semantic tokens.
- **No ad-hoc token invention:** Never hardcode raw hex values, arbitrary spacing, or unapproved font stacks when `DESIGN.md` defines semantic tokens. Propose missing tokens in `DESIGN.md` first.
- **Missing or ungrilled `DESIGN.md` fallback:** If no approved `DESIGN.md` exists, pause and ask the user to run `ui-ux` (`templates/DESIGN.md`) before inventing a visual system.
- **Canonical source discipline:** Ground layout, motion, and accessibility in `ui-ux` sources (`emilkowalski/apple-design`, `nextlevelbuilder/ui-ux-pro-max`, live Apple HIG Markdown). Prioritize content-first deference, whitespace and hairline dividers, concentric radii, interruptible `<300ms` transitions, `tabular-nums`, WCAG AA contrast, SVG icons, and `CLS < 0.1`.

## Anti-Patterns to Avoid

- **Card soup and boxed layouts:** Never wrap every section, KPI row, or form in `bg-white rounded-lg shadow-md p-6` cards. Use whitespace, alignment, hairline dividers, and at most 3 surface tiers first; reserve cards for discrete clickable peer items.
- **Generic headers, footers, and heroes:** Never slap a 6-link marketing navbar, oversized welcome banner, or 4-column link-farm footer onto an app workspace. Keep chrome quiet with at most one primary action per surface.
- **Oversaturated blues and AI clichés:** Ban untouched default blue (`#0000ff`, raw `blue-500`), purple-gradient heroes, badge spam above headings, and emoji icons. Use picked palette tokens and one SVG icon family.
- **Neon button glows:** Ban bright drop-shadows or glow effects on interactive elements.
- **Decorative or slow animation:** Ban looping, bouncing, or attention-seeking motion and routine-action animations. Never use `ease-in` or `scale(0)` on entrances; keep UI transitions under `300ms`.
- **Missing focus rings:** Never remove focus indicators (`outline: none`) without a high-contrast `:focus-visible` replacement.

## Typography

### Scale & Hierarchy

- Use a strict typographic scale based on a major third (1.25) or minor third (1.20) for font sizes.
- Limit headings to standard levels; distinguish them clearly through size, weight, and tracking.

### Line Length & Line Height

- Body copy: 60 to 75 characters per line (30 to 45ch for multi-column layouts).
- Line height: Headings `1.1` to `1.25`. Body `1.5` to `1.65`. Small text and buttons `1.25` to `1.4`.

### Letter Spacing (Tracking)

- Large headlines (>= 24px): tighten slightly, e.g. `-0.02em`. Small uppercase text (<= 12px): widen slightly, e.g. `0.05em` to `0.1em`.

### Font Stack

| Role                   | Default Font Stack                                       | Weights  | Tracking / Leading | Constraints                                      |
| :--------------------- | :------------------------------------------------------- | :------- | :----------------- | :----------------------------------------------- |
| **Display / Headings** | System Sans, Inter, system-ui                            | 600, 700 | `-0.02em` / `1.2`  | Never use thin/light weights for large headings. |
| **Body**               | System Sans, -apple-system, BlinkMacSystemFont, Segoe UI | 400, 500 | `normal` / `1.6`   | Keep line length readable (60-75ch).             |
| **Code / Monospace**   | SFMono-Regular, Consolas, Liberation Mono, Menlo         | 400      | `normal` / `1.4`   | Use for code blocks, logs, numeric data.         |
| **Interactive / UI**   | System Sans, Inter, system-ui                            | 500, 600 | `0.02em` / `1.25`  | Keep text concise; capitalize consistently.      |

## Color

### Palette

- Define a picked palette: one dominant neutral, one primary brand accent, and selective semantic colors (success, warning, error, info).
- Avoid raw CSS colors (e.g. `blue`, `#0000ff`).

### Token Layers

- **Primitive:** Base colors mapped to raw color values.
- **Semantic:** Purpose-driven tokens (`color-bg-base`, `color-text-body`, `color-border-subtle`).
- **Component:** Component-specific overrides referencing semantic tokens.

### Contrast & Dark Mode

- Minimum contrast (WCAG AA): 4.5:1 for normal body text, 3:1 for large text (>= 18pt / 24px).
- Dark mode must use CSS variables. Prefer deep dark grays or slates over pure black (`#000`) to cut glare while keeping contrast.

### Status Indicators

- Never rely on color alone for status. Pair color with text labels, icons, or patterns.

## Layout & Spacing

### Grid System

- Align all layouts to an 8px grid (4px sub-grid for tight spacing). Margins, paddings, gaps, and sizes must be multiples of 4px or 8px.

### Responsive Breakpoints

- **Mobile (`< 640px`):** Single column, full-width elements, tap targets >= 44x44px.
- **Tablet (`640-1024px`):** Multi-column where appropriate, adjusted margins.
- **Desktop (`>= 1024px`):** Constrained max container width (typically 1200 to 1400px).

### Layout Method

- Design mobile-first: base styles for mobile, `min-width` media queries for larger screens. Use CSS Grid for 2D page layouts and Flexbox for 1D alignment.

## Motion

### Purpose

- Use transitions only to guide attention, show spatial relationships, or confirm user actions. Avoid decorative or looping motion.

### Durations

- Hover and active states: `150-200ms` (ease-in-out or cubic-bezier). Dialogs, drawers, and screen transitions: `200-290ms` (ease-out or spring, staying under `300ms`).

### Properties

- Animate only GPU-friendly properties (`transform`, `opacity`). Avoid animating layout properties (`height`, `width`, `margin`, `top`) because they trigger reflows.

### Reduced Motion

- Wrap all animations in `@media (prefers-reduced-motion: reduce)` to disable or simplify motion when requested.

## Governing Principles

- [Open/Closed Principle](../../../principles/open-closed.md): Layer colors across primitive, semantic, and component tokens so dark mode and brand themes extend without rewriting components.
- [Keep It Simple, Stupid (KISS)](../../../principles/kiss.md): Use strict typographic scales, 4px/8px grids, and short purposeful transitions over ad-hoc styles or decorative motion.
