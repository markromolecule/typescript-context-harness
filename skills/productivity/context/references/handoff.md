# Context Workflow & Handoff Contract

[`to-ship`](../../to-ship/SKILL.md) is the single top-level entry wrapper, and `context` owns Stage 1 discovery state for the end-to-end delivery workflow:

```text
Pre-Plan (Checkpoint 1 ⏸):  to-ship ──► context (adaptive grill + ADRs if forks) ──► plan (branch + phases) ──► Approve Context & Plan (⏸)
Post-Plan (Checkpoint 2 ⏸): execute (Phase 01..N: rules checklist + atomic commit each) ──► test ──► review (check-rules) ──► verify (API/browser/prod) ──► pre-ship gate ──► Pre-PR Review Gate (⏸ default) ──► ship (pr-agent → Merge-Ready)
```

> **`⏸` = Mandatory Stop-and-Wait Turn Boundary.** Pause during `grill-with-docs` / `adr` only when blocking unknowns or forks exist. Present Context and `TASK.md` together at **Checkpoint 1 (`⏸`)**. Approving stamps `approved_plan_hash` via `approve-task.ts` and runs Phases `01 → N`, `test`, `review` (`check-rules.ts`), `verify` (API/browser/prod), and `pre-ship`. Execution then pauses at **Checkpoint 2 (`⏸` Pre-PR Review Gate)** unless full auto-ship was opted in.

## Stage Transitions & Documentation Outputs

| Stage       | Skill & Owner                                                                          | Trigger & Stop Gate                                                                                                                           | Reads (Pointers Only)                                                                      | Documentation Output                                                                                                                                  |
| ----------- | -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Scaffold | [`context`](../SKILL.md) (`pm-agent`)                                                  | User requests a feature or change                                                                                                             | Relevant repo `path:line`                                                                  | `docs/context/CONTEXT-MAP.md`, `docs/context/<feature>-<date>/CONTEXT.md` (`status: draft`, `grill_status: pending`)                                  |
| 2. Sharpen  | [`grill-with-docs`](../../../engineering/grill-with-docs/SKILL.md) (`architect-agent`) | **Adaptive (`ADR-0018`):** runs **`⏸` stop & ask** when blocking unknowns or forks exist; `auto-clear` when unambiguous with 0 forks          | `CONTEXT-MAP.md`, `CONTEXT.md`                                                             | Sharpened `CONTEXT.md` (`grill_status: completed` or `auto-clear`), optional `docs/glossary.md`                                                       |
| 3. Decide   | [`adr`](../../adr/SKILL.md) (`architect-agent`, collab: `pm-agent`)                    | Material architectural fork in stage 1 or 2; **`⏸` stop for user approval**                                                                   | `CONTEXT.md`, `docs/adr/`, `rules/global/1-3-1-rule.md`                                    | `docs/adr/ADR-NNNN-<slug>.md` (`proposed` → `accepted`) + 1-line link synced to `CONTEXT.md` & `CONTEXT-MAP.md`                                       |
| 4. Gate     | [`context`](../SKILL.md) (`pm-agent`)                                                  | `grill_status` is `completed`, `auto-clear`, or `user-opted-out` and ADRs accepted; runs `pre-plan` gate                                      | `CONTEXT.md`, [`discovery-readiness.md`](./discovery-readiness.md)                         | Pruned `CONTEXT.md` (`status: ready`) handed directly to `plan` for combined Checkpoint 1 approval                                                    |
| 5. Plan     | [`plan`](../../plan/SKILL.md) (`architect-agent`, collab: `pm-agent`)                  | `pre-plan` gate passes; **Checkpoint 1 (`⏸` combined Context + Plan approval)** -> stamps `approve-task.ts` receipt                           | `CONTEXT-MAP.md`, `CONTEXT.md`, linked ADRs, `resolve-context.ts --checklist`              | Isolated task branch + `docs/tasks/<task#>-<feature>-<date>/` (`TASK.md` with `approved_plan_hash`, `01-*.md`, ...)                                   |
| 6. Execute  | [`execute`](../../execute/SKILL.md) (`architect-agent`)                                | `pre-execute` gate passes; **autonomous Phase 01 → N** with inline rule checklist + 1 atomic commit/phase (3-attempt circuit-breaker)         | `TASK.md`, current `0k-*.md`, `resolve-context.ts --checklist`, linked ADRs                | Optional `docs(plan)` commit + 1 verified Conventional Commit per phase (`01..N`) on `task_branch`                                                    |
| 7. Test     | [`test`](../../../engineering/test/SKILL.md) (`architect-agent`)                       | Auto-chained after Phase N (or standalone `/test`)                                                                                            | `git diff`, `CONTEXT.md` scenarios, `adversarial-testing.md`                               | Targeted affected-module & adversarial E2E tests + atomic `test(...)` commit if modified                                                              |
| 8. Review   | [`review`](../../../engineering/review/SKILL.md) (`architect-agent`)                   | Auto-chained after `test`; runs `check-rules.ts`, anti-patch audit, and sibling-caller check; hands off to `verify`                           | `git diff <base>...HEAD`, `check-rules.ts`, `review-checklist.md`, `DESIGN.md`             | Root-cause fixes for rule/principle defects + atomic `fix(...)` commit if modified                                                                    |
| 9. Verify   | [`verify`](../../../engineering/verify/SKILL.md) (`architect-agent`)                   | Pre-gated on `test` + `review`; probes live APIs, Playwright/Selenium flows, and prod readiness; runs `pre-ship` gate; **Checkpoint 2 (`⏸`)** | `git diff <base>...HEAD`, `verification-playbook.md`, live endpoints, browser runner       | Runtime verification matrix + root-cause fixes + atomic `fix(...)` commit if modified + Phase Commit review table                                     |
| 10. Ship    | [`ship`](../../ship/SKILL.md) (`pr-agent`, collab: `architect-agent`, `pm-agent`)      | After Checkpoint 2 confirmation (or explicit auto-ship opt-in at Checkpoint 1); runs `pre-ship` gate + `archive-context.ts` in all repos      | `git log <base>..HEAD`, `TASK.md`, `CONTEXT.md`, `templates/{PR,CHANGELOG,FEATURE-DOC}.md` | `CHANGELOG.md` (`[Unreleased]`) + host docs commit + 1 grouped PR (`Phase Commits` + `Runtime Verify`) + zero-script `gh` CI loop (≤ 3) → Merge-Ready |

## Adaptive Grill vs. Full Grill Path

- **Adaptive path (`ADR-0018`, default):** `context (draft) → grill-with-docs (⏸ Q&A only if unknowns/forks) → adr (if fork, ⏸ approval) → context (ready) → plan (Checkpoint 1 ⏸ combined Context + Plan approval)`.
- **Auto-clear / opt-out fast path:** When zero blocking unknowns or forks exist, record `grill_status: auto-clear` (or `user-opted-out` on opt-out) and skip `grill-with-docs`, `adr`, and `glossary.md`. Always stop at **Checkpoint 1 (`⏸`)** to confirm Context and `TASK.md` together; refuse auto-clear if any unknown or fork exists.

## Handoff Rules (Preventing Drift, Silent Skips & Context Bloat)

1. **`context` owns state:** Every jump returns state to `CONTEXT.md` (`status`, `grill_status`) and `CONTEXT-MAP.md` so downstream skills never chase scattered chat history.
2. **Never fabricate user decisions:** Every `⏸` boundary ends the turn until the user explicitly answers or confirms.
3. **Pass pointers, not prose:** Pass only file paths (`CONTEXT-MAP.md`, `CONTEXT.md`, linked `ADR-NNNN` paths, optional `glossary.md`) between skills.
4. **Skip empty supporting docs, not grilling:** Skip `adr` when no fork exists and skip `glossary.md` when no term is ambiguous. Never silently skip `grill-with-docs`.
5. **Never leak raw Q&A:** Prune resolved grill discussions from `CONTEXT.md` before jumping to `plan`.
6. **Re-sync in place on change (Amend Mode):** When on an unmerged `<type>/<NNN>-<slug>` branch (or when scope changes mid-feature), `/context` defaults to **Amend Mode**. Update `CONTEXT.md` in place, grill the delta, re-confirm `ready`, and re-plan in place on the same `TASK.md` and `task_branch`.

## Handoff Payload to `plan`

Pass this minimal handoff block when jumping from `context` (`status: ready`, `grill_status: completed | user-opted-out`) to `plan`:

```markdown
- **Context Map:** `docs/context/CONTEXT-MAP.md`
- **Source of Truth:** `docs/context/<feature>-<date>/CONTEXT.md` (`status: ready`, `grill_status: completed | auto-clear | user-opted-out`)
- **Accepted ADRs:** `docs/adr/ADR-NNNN-<slug>.md` (or `none`)
- **Supporting Docs:** `docs/context/<feature>-<date>/docs/glossary.md` (only if created)
```

`plan` must read `CONTEXT.md` first, reject the handoff if `status !== ready` or `grill_status === pending`, and open linked ADRs/glossary **only** when planning an affected unit.

## Required `plan` Output (Structured Phases for the User)

The workflow concludes when [`plan`](../../plan/SKILL.md) creates the task branch, writes `docs/tasks/<task#>-<feature>-<date>/` (`TASK.md` + `01-<desc>.md`, `02-<desc>.md`, ...), and presents a clear structured summary to the user:

1. **Branch & Traceability:** Task branch name (`<type>/<task#>-<feature-slug>`), task folder path, and links to `CONTEXT.md` and accepted `ADR-NNNN`s (no copied spec text).
2. **Structured Phase Table:**

   | Phase | File           | Goal              | Depends On | Verification                 |
   | ----- | -------------- | ----------------- | ---------- | ---------------------------- |
   | `01`  | `01-<desc>.md` | `<phase outcome>` | `-`        | `<exact test/check command>` |

3. **Per-Phase Execution Contract (in each `01-<desc>.md`, `02-<desc>.md`, ...):**
   - **Objective & Prerequisites:** Single clear outcome, prerequisite phase, and `task_branch` guard.
   - **Scope & Files:** Explicit `In Scope` / `Out of Scope` file paths and applicable `rules/typescript/` + `principles/` links.
   - **Tasks & Verification:** Concrete checklist items, test cases, and runnable CLI verification commands ready for `test` / `execute`.
4. **Approval Gate (`⏸`):** Stop and ask the user to approve or adjust the phased plan. Approving `TASK.md` launches [`execute`](../../execute/SKILL.md) to run Phases `01 → N` (one atomic commit per phase), chain `test` and `review`, and pause at the Pre-PR Review Gate before [`ship`](../../ship/SKILL.md). Full auto-ship runs only when opted in at approval (never `main`, never force-push, never auto-merge, never auto-tag).
