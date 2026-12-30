---
name: ship
description: "Ship a verified task branch using native git and gh CLI: update CHANGELOG.md, archive context, open a PR from templates/PR.md, watch CI to Merge-Ready, and handle opt-in release tags. Use after Checkpoint 2. Do not auto-merge."
compatibility: Requires templates/PR.md, templates/CHANGELOG.md, templates/FEATURE-DOC.md, rules/global/git-commit.md, skills/productivity/plan/references/branching.md, and skills/productivity/ship/references/pr-workflow.md
tags: [ship, pr, ci-cd, changelog, release]
---

# Document, Ship & Verify PR to Merge-Ready

Ship verified task branches using native `git` and `gh` CLI only (zero custom wrapper scripts), stopping at **Merge-Ready** (`ADR-0014`, `ADR-0016`, `ADR-0018`).

## Role & Scope

- **Owner:** [`pr-agent`](../../../agents/pr-agent/AGENT.md). **Collaborators:** [`architect-agent`](../../../agents/architect-agent/AGENT.md), [`pm-agent`](../../../agents/pm-agent/AGENT.md).
- **Consultant (if CI/release touched):** [`devops-agent`](../../../agents/devops-agent/AGENT.md).
- **Playbook & Templates:** [`references/pr-workflow.md`](./references/pr-workflow.md) (exact `git`/`gh` commands, triage matrix, opt-in release tags), [`templates/PR.md`](../../../templates/PR.md), [`templates/CHANGELOG.md`](../../../templates/CHANGELOG.md), [`templates/FEATURE-DOC.md`](../../../templates/FEATURE-DOC.md), [`rules/global/git-commit.md`](../../../rules/global/git-commit.md), [`api-documentation.md`](../../../rules/typescript/api/api-documentation.md), [`branching.md`](../plan/references/branching.md).
- **Use when:** Checkpoint 2 is confirmed, auto-ship was opted in, or `/ship release vX.Y.Z` is explicitly requested. **Do not use:** To push to `main`, auto-merge PRs, or auto-tag releases.

## Workflow

1. **Update docs and archive context:** Update `CHANGELOG.md` under `## [Unreleased]` (scaffold from `templates/CHANGELOG.md` if absent; never cut a version tag here). Sync OpenAPI and host feature/API docs (`templates/FEATURE-DOC.md`). Run `node <factory>/scripts/archive-context.ts --context <CONTEXT.md> --status shipped` (all repos) and `node scripts/sync-indexes.ts` (factory repo only).
2. **Run local preflight & `pre-ship`:** Verify `HEAD === task_branch !== main` and zero secrets/stray files. Mark `TASK.md` `status: done`, commit remaining ship docs as `docs(ship): ...`, audit all branch commit subjects, and run `node <factory>/scripts/check-gates.ts --gate pre-ship --task <TASK.md>` plus host CI checks.
3. **Push and open 1 grouped PR:** Run `git push -u origin <task_branch>` (zero force-push or `--no-verify`) and open or update one PR using a Conventional Commit `--title` (`<= 72` chars) and filled `templates/PR.md` via `--body-file -` per [`references/pr-workflow.md`](./references/pr-workflow.md).
4. **Watch CI and triage (`<= 3` cycles):** Run `gh pr checks --watch` and `gh pr view`. Fix code/test/lint failures and actionable reviews locally (`fix(...)`), rerun infra flakes at most once, merge clean `BEHIND` bases (`git merge --abort` on conflicts), and escalate on circuit-breakers.
5. **Stop at Merge-Ready (or opt-in release):** Refresh the PR Verification Matrix via `gh pr edit --body-file -`, report the Merge-Ready summary, and **stop** for maintainer merge approval. Run `/ship release vX.Y.Z` (Section 5 of `pr-workflow.md`) only on explicit request, pausing (`⏸`) before pushing the tag.

## Output & Guards

- **Output:** PR URL (or copy-ready `gh pr create` fallback), commit SHAs, updated docs/`CHANGELOG.md`, CI check count, and iteration count.
- **Guards:** Zero custom host scripts, zero force-pushes, zero `--no-verify`, zero auto-merges, and zero automatic release tags.
