# Canonical UI/UX Sources & Resolution Order

Resolve upstream design skills and live docs in strict order before writing `DESIGN.md` or auditing UI. Never rely on stale paraphrased clones.

## 1. Sources Registry

| Source                               | Canonical URL                                                      | Local Install Command                                                                          | Covers                                                                                          |
| ------------------------------------ | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `apple-design` (`emilkowalski`)      | `https://www.ui-skills.com/skills/emilkowalski/apple-design`       | `npx skills add https://github.com/emilkowalski/skills --skill apple-design`                   | Physical motion, springs, velocity handoff, spatial continuity, translucent depth, optical type |
| `ui-ux-pro-max` (`nextlevelbuilder`) | `https://www.ui-skills.com/skills/nextlevelbuilder/ui-ux-pro-max`  | `npx skills add https://github.com/nextlevelbuilder/ui-ux-pro-max-skill --skill ui-ux-pro-max` | Searchable palettes, font pairings, UI styles, icons, charts, stack rules, Design Dials         |
| **Apple HIG (Live Markdown)**        | `https://developer.apple.com/design/human-interface-guidelines.md` | Fetch specific `.md` topic URLs on demand                                                      | Hierarchy, deference, layout, navigation, materials, color, accessibility, mobile ergonomics    |

## 2. Resolution Order (Stop Once Verified)

1. **Check local installed skills first:** Search `.agents/skills/`, `.claude/skills/`, `.cursor/skills/`, `~/.agents/skills/`, and `~/.claude/skills/` for `apple-design/SKILL.md` and `ui-ux-pro-max/SKILL.md`. Run `ui-ux-pro-max`'s local search CLI when present.
2. **Fetch live upstream docs when online:**
   - Fetch only the needed Apple HIG `.md` topic page under `https://developer.apple.com/design/human-interface-guidelines/`: `design-principles.md`, `layout.md`, `navigation-and-search.md`, `patterns.md`, `color.md`, `accessibility.md`, `typography.md`, `materials.md`, `motion.md`, or `components.md`.
   - If `apple-design` or `ui-ux-pro-max` is missing locally, check its `ui-skills.com` page and print the `npx skills add` command.
3. **Offline floor (fallback only):** State which source was unavailable, print install commands, and enforce this minimum floor alongside [`design-grill-and-ux.md`](./design-grill-and-ux.md):
   - **Accessibility:** WCAG AA contrast (`>= 4.5:1` body, `>= 3:1` large/UI), semantic landmarks, visible `:focus-visible` rings, non-color status cues.
   - **Ergonomics:** Mobile-first base styles, zero horizontal overflow at `320-390px`, `>= 44x44pt` (iOS) / `>= 48x48dp` (Android) tap targets, safe-area insets, `>= 16px` mobile inputs.
   - **Stability:** Semantic `DESIGN.md` tokens only, one SVG icon family (no emojis), explicit media dimensions (`CLS < 0.1`).
   - **Motion:** GPU-composited (`transform`, `opacity`), `< 300ms` standard UI transitions, custom `ease-out` or springs (no `ease-in` or `scale(0)`), full `prefers-reduced-motion`.
