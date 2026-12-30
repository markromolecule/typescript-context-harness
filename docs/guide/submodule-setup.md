# Git Submodule Setup Guide

Add `typescript-context-factory` as a **Git submodule** at your repo root so your team and AI agents share the same versioned rules, skills, and templates.

> **Navigation:** [Guides Hub (`README.md`)](./README.md) · [Workflow Guide](./workflow-guide.md) · [Architecture & Relationships](./architecture-and-relationships.md) · [Maintenance](./maintenance.md)

## Prerequisites

- **Git** (with submodule support)
- **Node.js `>= 22.18.0`** (runs TypeScript scripts directly with zero build step)
- **pnpm** (via `corepack enable` or standalone install)

---

## 1. Add the Submodule at Your Repo Root

From the **root of your application repository**, add the factory under `.context-factory/`:

```bash
git submodule add https://github.com/markromolecule/typescript-context-harness.git .context-factory
git submodule update --init --recursive
```

Commit `.gitmodules` and the pinned submodule pointer:

```bash
git add .gitmodules .context-factory
git commit -m "chore: add typescript-context-factory submodule"
```

> **Custom mount paths work too:** `.context-factory/` keeps the submodule outside `src/`, and [`scripts/lib/utils/paths.ts`](../../scripts/lib/utils/paths.ts) resolves custom top-level folder names automatically.

---

## 2. Install Submodule Dependencies

Install runtime dependencies inside the submodule (zero build step required):

```bash
pnpm --dir .context-factory install --frozen-lockfile
```

---

## 3. Bootstrap Your Host Repo (One Command, Recommended)

From your **host repository root**, run [`scripts/bootstrap-host.ts`](../../scripts/bootstrap-host.ts) (or let your AI agent run it once). It syncs all 12 skills with portable links and cleans stale copies. It also wires a marked `AGENTS.md` block and `CLAUDE.md` pointer without overwriting custom host instructions:

```bash
# Preview changes without writing to disk
node .context-factory/scripts/bootstrap-host.ts --targets codex,claude --dry-run

# Sync skills + wire AGENTS.md / CLAUDE.md pointers
node .context-factory/scripts/bootstrap-host.ts --targets codex,claude
```

To sync **only** skills (without touching `AGENTS.md`/`CLAUDE.md`), use [`scripts/sync-skills.ts`](../../scripts/sync-skills.ts):

### Option A: Project-Scoped Sync (Recommended for Teams)

Run from your **host repository root**:

```bash
# 1. Preview planned writes without modifying disk
node .context-factory/scripts/sync-skills.ts --targets codex,claude --dry-run

# 2. Sync for Codex / Antigravity (.agents/skills/) and Claude Code (.claude/skills/)
node .context-factory/scripts/sync-skills.ts --targets codex,claude --clean

# Or sync for every supported AI client at once
node .context-factory/scripts/sync-skills.ts --targets all
```

| Target        | Project Discovery Path | Global (`--global`) Path        |
| ------------- | ---------------------- | ------------------------------- |
| `codex`       | `.agents/skills/`      | `~/.agents/skills/`             |
| `claude`      | `.claude/skills/`      | `~/.claude/skills/`             |
| `cursor`      | `.cursor/skills/`      | `~/.cursor/skills/`             |
| `antigravity` | `.agents/skills/`      | `~/.gemini/antigravity/skills/` |
| `gemini`      | `.gemini/skills/`      | `~/.gemini/skills/`             |

### Option B: Global Sync (One-Time Across All Repos)

Run once from a local clone or submodule:

```bash
node .context-factory/scripts/sync-skills.ts --global --targets all
```

---

## 4. Wire Your Host Repository (Optional, Recommended)

### Add Convenience Scripts to Your Host `package.json`

```json
{
  "scripts": {
    "skills:sync": "pnpm --dir .context-factory install --frozen-lockfile && node .context-factory/scripts/sync-skills.ts --targets codex,claude",
    "skills:validate": "node .context-factory/scripts/validate.ts --strict"
  }
}
```

### Add a Lean Intent-Gating `AGENTS.md` + Thin `CLAUDE.md` Pointer

Keep instructions in root `AGENTS.md` and import them from `CLAUDE.md` (`@AGENTS.md`). This avoids rule drift and separates Q&A from `/context`-gated edits:

**Host `AGENTS.md`:**

```markdown
## Intent Classification Gate (Check Before Editing Any File)

1. **Q&A, Discussion, or Goal Alignment** (questions, tradeoffs, feedback) → **Strictly read-only.** Do not edit files or touch Git state; discuss options and ask whether to start `/to-ship` when ready.
2. **Features, Behavior, Architecture, or Multi-File Changes** → **Mandatory `/to-ship` 2-checkpoint loop.** Never edit `main` directly; start `/to-ship` (`to-ship → context (adaptive grill + ADRs if forks) → plan (Checkpoint 1 ⏸) → execute → test → review → verify → pre-ship → Pre-PR Review Gate (Checkpoint 2 ⏸ default) → ship`).
3. **Trivial Fix or Explicit Override** (typo, 1-line tweak, explicit bypass) → Allowed directly **only** when explicitly requested or confirmed by the user; escalate to `/to-ship` if scope expands.

## Engineering Context (`.context-factory/`)

- **Resolve & read inline rule checklists first:** Run `node .context-factory/scripts/resolve-context.ts --layers <ui,hooks,api,database> --checklist` (pre-file) or `--files <csv> --checklist` / `--diff main --checklist` before generating code
- **Stamp approval & run mechanical gates:** Run `node .context-factory/scripts/approve-task.ts --task <TASK.md>` after Checkpoint 1 and `node .context-factory/scripts/check-gates.ts --gate <pre-plan|pre-execute|pre-ship>` in-flow
- **Static TypeScript rule audit:** Run `node .context-factory/scripts/check-rules.ts --diff main` during `/review`, `/verify`, and `pre-ship`
- **Archive shipped contexts:** Run `node .context-factory/scripts/archive-context.ts --context <CONTEXT.md> --status shipped` at `/ship`
- Rules & principles: `.context-factory/rules/typescript/` and `.context-factory/principles/`
- UI craft: run `/ui-ux` to create and enforce repo-root `DESIGN.md`
- Refactoring: use `/refactor` for contract-preserving TypeScript modularization
```

**Host `CLAUDE.md`:**

```markdown
@AGENTS.md
```

---

## 5. Team Cloning & Updating the Submodule

### Cloning a Host Repo That Uses the Submodule

```bash
git clone --recurse-submodules <your-project-repo-url>
```

If someone already ran a standard `git clone`, initialize the submodule afterward:

```bash
git submodule update --init --recursive
```

### Pulling Upstream Factory Updates

```bash
git submodule update --remote --merge .context-factory
pnpm --dir .context-factory install --frozen-lockfile
node .context-factory/scripts/sync-skills.ts --targets codex,claude
git add .context-factory
git commit -m "chore(deps): update typescript-context-factory submodule"
```

---

## 6. Troubleshooting

- **`.context-factory/` is empty after cloning:** Run `git submodule update --init --recursive`.
- **Skills do not show up under `/` or `$`:** Re-run `node .context-factory/scripts/sync-skills.ts --targets <your-client>` and restart your IDE/CLI session so it re-indexes `SKILL.md` frontmatter.
- **Updated submodule skills are not reflected:** Re-run `sync-skills.ts` to refresh exported copies and rewritten portable links.
- **`/plan` refuses to create a task branch:** Commit or stash unrelated dirty changes first, or verify `CONTEXT.md` has `status: ready` and `grill_status !== pending`.
- **Check factory health anytime:** Run `node .context-factory/scripts/validate.ts --strict` and `node .context-factory/scripts/check-staleness.ts`.

---

**Next Step:** Learn how the agents and skills work together in the [Feature Workflow Guide](./workflow-guide.md).
