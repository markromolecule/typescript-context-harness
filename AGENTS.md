# Agent Instructions (`typescript-context-factory`)

Follow these guardrails on every turn in this repository.

## 1. Intent Classification Gate (Check Before Editing Any File)

Classify the user's message **before** modifying any file, switching branches, or creating commits:

| User Intent                                                                   | Required Agent Behavior                                                                                                                                                                                |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **1. Q&A, Discussion, or Goal Alignment** (questions, tradeoffs, feedback)    | **Strictly read-only.** Do not edit files or touch Git state. Answer concisely, align on options, and ask whether to start `/to-ship` when ready.                                                      |
| **2. Features, Behavior, Architecture, Skills, Rules, or Multi-File Edits**   | **Mandatory `/to-ship` entry.** Never edit `main` directly or skip documentation. If `/to-ship` (or `/context`) was not invoked, pause and start [`/to-ship`](./skills/productivity/to-ship/SKILL.md). |
| **3. Trivial Fix or Explicit Override** (typo, 1-line tweak, explicit bypass) | Allowed directly **only** when explicitly requested or confirmed by the user, never inferred from ambiguous remarks. Escalate to `/to-ship` if scope expands.                                          |

## 2. Delivery Workflow & Guardrails

```text
Pre-Plan (Checkpoint 1 ⏸):  /to-ship ──► /context (adaptive grill + ADRs if forks) ──► /plan (branch + phases) ──► Approve Context & Plan (⏸)
Post-Plan (Checkpoint 2 ⏸): /execute (Phase 01..N: rules checklist + atomic commit each) ──► /test ──► /review (check-rules) ──► /verify (API/browser/prod) ──► pre-ship gate ──► Pre-PR Review Gate (⏸ default) ──► /ship (pr-agent → Merge-Ready)
```

- **Pre-Plan (`⏸` stop-and-wait):** Never fabricate user decisions or skip grilling when blocking unknowns or forks exist. Do not write production code before Checkpoint 1 approval is stamped via `approve-task.ts` and `check-gates.ts --gate pre-execute` passes on `<type>/<NNN>-<slug>`.
- **Mechanical gates & auto-scripts (mandatory, run automatically by the agent):** Run `resolve-context.ts --checklist`, `doc-path.ts`, `approve-task.ts`, `check-gates.ts`, `check-rules.ts`, `sync-indexes.ts` after rule/doc edits, and `archive-context.ts` during `/ship`. Never push routine CLI maintenance onto the user.
- **Git & hygiene:** Follow [`rules/global/git-commit.md`](./rules/global/git-commit.md) for all commit subjects and PR titles. Never push to `main`/`master`, never force-push, never use `--no-verify`, and never commit secrets or `.env` files.

## 3. Repository Map & Verification

- **Overview & Guides:** [`README.md`](./README.md) · [`docs/guide/README.md`](./docs/guide/README.md) · [`docs/guide/workflow-guide.md`](./docs/guide/workflow-guide.md)
- **Live State:** [`docs/context/CONTEXT-MAP.md`](./docs/context/CONTEXT-MAP.md) · [`docs/tasks/README.md`](./docs/tasks/README.md)
- **Standards & Specs:** [`playbooks/README.md`](./playbooks/README.md) · [`principles/README.md`](./principles/README.md) · [`rules/README.md`](./rules/README.md) · [`agents/README.md`](./agents/README.md) · [`skills/README.md`](./skills/README.md)
- **Full Verification:** `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm eval -- --skip-static && pnpm format:check`
