# Task Branching Workflow

Isolate every task on a dedicated branch so `main` stays clean.

## Branch Naming

Use Conventional Commit prefixes matching [`rules/global/git-commit.md`](../../../../rules/global/git-commit.md):

```text
<type>/<task#>-<feature-slug>
```

Examples: `feat/001-user-auth`, `fix/002-token-refresh`, `refactor/003-order-controller`.

## Mode Selection

| Current `HEAD` State                                              | Action                                                                                                                                                                             |
| ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Base branch** (`main` / `master` / `develop`)                   | **New Branch Mode:** Capture `target_branch` and `base_commit`, resolve the next `<task#>` via `doc-path.ts task <slug>`, and run `git checkout -b <type>/<task#>-<feature-slug>`. |
| **Unmerged `task_branch`** matching `CONTEXT.md` in `CONTEXT-MAP` | **Amend / Re-plan Mode:** Stay on `task_branch`; keep `target_branch`, `base_commit`, `<task#>`, and `done` phases intact; update remaining phases.                                |
| **Unmerged feature branch** (separate new task)                   | **Stop and warn:** Never nest a new feature branch off an active branch. Confirm switching to fresh base first (or explicit stacked branch).                                       |
| **Already-merged / stale feature branch**                         | **Stop and warn:** Branch from fresh `origin/<target_branch>` (`git checkout -b <type>/<task#>-<slug> origin/main`).                                                               |

## Procedure (`plan`)

1. **Check working tree:** Run `git status --short`. If unrelated uncommitted changes exist, stop and ask the user whether to stash, commit, or abort.
2. **Check active branch:** Run `git symbolic-ref --quiet --short HEAD` (stop on detached HEAD) and apply the Mode Selection table.
3. **Create or reuse branch:**
   - **Amend Mode:** Verify `HEAD === task_branch` in `TASK.md`.
   - **New Branch Mode:** Capture `target_branch` and `base_commit` (`git rev-parse --short HEAD`), then run `git checkout -b <type>/<task#>-<feature-slug>`. Ask before reusing an existing branch name.
4. **Push only when authorized:** Run `git push -u origin <type>/<task#>-<feature-slug>` only with user authorization. Never force-push.
5. **Record metadata:** Write `target_branch`, `task_branch`, and `base_commit` in `TASK.md` and every phase file.

## Downstream Guard

Before `execute`, `test`, `review`, `verify`, or `refactor` edits any file, run `git symbolic-ref --quiet --short HEAD` and abort if it does not match `task_branch` in `TASK.md`.
