# Zero-Script PR, CI & Release Playbook (`pr-agent`)

Run PR authoring, CI watching, review triage, base sync, and opt-in release tagging using native `git` and `gh` CLI only. Add zero custom wrapper scripts to host repos.

## 1. Preflight, `CHANGELOG.md` & PR Creation (Iteration 0)

1. **`CHANGELOG.md` (`[Unreleased]` only):** Add user-readable bullets under `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, or `Security` (scaffold from [`templates/CHANGELOG.md`](../../../../templates/CHANGELOG.md) if missing). Skip only for typo or formatting-only chores. Never create or push a version tag during PR shipping.
2. **Gates & archival (all repos):** Run `node <factory>/scripts/archive-context.ts --context <CONTEXT.md> --status shipped`, commit ship docs (`docs(ship): ...`), audit commit subjects via `git log --reverse --format="%h %s" <base_commit>..HEAD` against [`rules/global/git-commit.md`](../../../../rules/global/git-commit.md), and run `node <factory>/scripts/check-gates.ts --gate pre-ship --task <TASK.md>` plus repo CI checks from `package.json` and `.github/workflows/*.yml`.
3. **Push & open 1 grouped PR:** Push via `git push -u origin <task_branch>` (no force-push, no `--no-verify`). Verify `gh auth status` and check for an existing PR (`gh pr view --json number,url,title`). Use a Conventional Commit `--title` (`<= 72` chars, no trailing period) and filled [`templates/PR.md`](../../../../templates/PR.md) (including `Phase Commits` and `Runtime Verify`) via `--body-file -`:
   ```bash
   gh pr create --base <target_branch> --title "<type>(<scope>): <subject>" --body-file - <<'EOF'
   <filled templates/PR.md>
   EOF
   # Update existing PR:
   gh pr edit --title "<type>(<scope>): <subject>" --body-file - <<'EOF'
   <updated templates/PR.md>
   EOF
   ```
   If `gh` is unavailable or unauthenticated, stop after pushing and print the Conventional Commit title, filled PR body, and copy-ready `gh pr create` command.

## 2. Native `gh` Watch & Inspection Commands

```bash
gh pr checks --watch
gh pr view --json number,url,state,mergeStateStatus,reviewDecision,statusCheckRollup,reviews,comments
gh run list --branch <task_branch> --limit 5
gh run view <run-id> --log-failed
gh api repos/{owner}/{repo}/pulls/<number>/comments --jq '.[] | {id, path, line, user: .user.login, body}'
```

## 3. Triage & Remediation Matrix (`<= 3` Fix Cycles)

| Signal                                    | Action                                                                                                         | Budget / Guard                               |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| **CI code, test, lint, or build failure** | Read `--log-failed`, reproduce locally, write Root-Cause Brief, fix root cause, commit `fix(...)`, push.       | `+1` fix cycle (max `3` total).              |
| **PR title / metadata failure**           | Fix via `gh pr edit --title` or `--body-file -` and re-watch.                                                  | No commit; does not burn fix budget.         |
| **Transient CI / infra flake**            | Confirm zero code/test defects in logs, then run `gh run rerun <run-id> --failed`.                             | Max `1` rerun; treat repeat as real failure. |
| **Actionable review comment**             | Concrete bug, lint, or rule issue in scope: fix locally, add regression test, push `fix(...)`, reply with SHA. | Shares `<= 3` fix-cycle budget.              |
| **Design / product review comment**       | Preserve thread and escalate to user with recommendation.                                                      | Immediate stop (`⏸`).                        |
| **Base branch drift (`BEHIND`, clean)**   | Run `git fetch origin <base> && git merge --no-edit origin/<base>`, re-verify, push.                           | Never rebase or force-push.                  |
| **Merge conflict (`DIRTY`)**              | Run `git merge --abort` immediately and escalate to user.                                                      | Immediate stop (`⏸`).                        |

Consult [`architect-agent`](../../../../agents/architect-agent/AGENT.md) for complex code fixes and [`devops-agent`](../../../../agents/devops-agent/AGENT.md) if CI workflows, secrets, or deploy configs fail.

## 4. Circuit-Breaker & Merge-Ready Handoff

- **Escalate immediately** after `3` failed fix cycles, `2` identical consecutive failures, merge conflicts, or unapproved scope/architecture changes. Report: `PR URL`, `Iteration Count`, `Failing Check`, `Log Excerpt`, `Attempted SHAs`, and `Root-Cause Hypothesis`.
- **Merge-Ready stop:** Once checks are green, drift is clean, and actionable comments are resolved, refresh the PR Verification Matrix via `gh pr edit --body-file -`. Print the Merge-Ready summary and **stop** (never run `gh pr merge` or auto-tag).

## 5. Opt-In Release Tagging (`/ship release vX.Y.Z`)

Run **only** on explicit user request:

1. Verify SemVer format (`vX.Y.Z`), tag does not exist (`git tag -l` and `git ls-remote --tags origin`), clean synced branch, and non-empty `## [Unreleased]` in `CHANGELOG.md`.
2. Promote `## [Unreleased]` to `## [X.Y.Z] - YYYY-MM-DD` (leave fresh empty `## [Unreleased]` above), sync `package.json` `"version"`, run local checks, and commit `chore(release): prepare vX.Y.Z`.
3. Create annotated tag (`git tag -a "vX.Y.Z" -m "Release vX.Y.Z"`), inspect via `git show --no-patch "vX.Y.Z"`, and **stop (`⏸`) for explicit user confirmation** before running `git push origin "vX.Y.Z"`.
