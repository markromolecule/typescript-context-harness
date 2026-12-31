# Context Workflow & Handoff Contract

[`to-ship`](../../to-ship/SKILL.md) wraps the end-to-end delivery pipeline, and `context` owns Stage 1 discovery state:

```text
Pre-Plan (Checkpoint 1 ⏸):  to-ship -> context (adaptive grill + ADRs) -> plan (branch + phases) -> Approve (⏸)
Post-Plan (Checkpoint 2 ⏸): execute (Phase 01..N) -> test -> review (check-rules) -> verify (API/browser/prod) -> pre-ship -> Review Gate (⏸) -> ship (Merge-Ready)
```

`⏸` marks a mandatory stop-and-wait turn boundary. Approving Checkpoint 1 stamps `approved_plan_hash` via `approve-task.ts` and runs Phases `01..N`, `test`, `review`, `verify`, and `pre-ship` automatically before Checkpoint 2 (unless full auto-ship was opted in).

## Stage Transitions & Outputs

| Stage       | Skill & Owner                                                                          | Gate / Trigger                                                                | Reads (Pointers)                                                    | Output                                                                          |
| ----------- | -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| 1. Scaffold | [`context`](../SKILL.md) (`pm-agent`)                                                  | Feature or change request                                                     | Relevant `path:line`                                                | `CONTEXT-MAP.md`, `CONTEXT.md` (`draft`, `grill_status: pending`)               |
| 2. Sharpen  | [`grill-with-docs`](../../../engineering/grill-with-docs/SKILL.md) (`architect-agent`) | Adaptive (`ADR-0018`): `⏸` Q&A if unknowns/forks; `auto-clear` if clear       | `CONTEXT-MAP.md`, `CONTEXT.md`                                      | Updated `CONTEXT.md` (`completed` / `auto-clear`), optional `glossary.md`       |
| 3. Decide   | [`adr`](../../adr/SKILL.md) (`architect-agent`, `pm-agent`)                            | Material fork; `⏸` approval                                                   | `CONTEXT.md`, `docs/adr/README.md`, `1-3-1-rule.md`                 | `docs/adr/YYYY-MM/<sunday>/ADR-NNNN-<slug>.md` (`proposed` -> `accepted`)       |
| 4. Gate     | [`context`](../SKILL.md) (`pm-agent`)                                                  | `grill_status !== pending`, ADRs accepted, `pre-plan` passes                  | `CONTEXT.md`, [`discovery-readiness.md`](./discovery-readiness.md)  | Pruned `CONTEXT.md` (`ready`) handed to `plan`                                  |
| 5. Plan     | [`plan`](../../plan/SKILL.md) (`architect-agent`, `pm-agent`)                          | `pre-plan` passes; **Checkpoint 1 (`⏸`)** -> `approve-task.ts`                | `CONTEXT.md`, ADRs, `resolve-context.ts --checklist`, `doc-path.ts` | Task branch + `docs/tasks/YYYY-MM/<sunday>/<NNN>-<slug>/` (`TASK.md`, `01..N`)  |
| 6. Execute  | [`execute`](../../execute/SKILL.md) (`architect-agent`)                                | `pre-execute` passes; Phases `01..N` (`<= 3` retries)                         | `TASK.md`, `0k-*.md`, `--checklist`, ADRs                           | `docs(plan)` + 1 Conventional Commit per phase                                  |
| 7. Test     | [`test`](../../../engineering/test/SKILL.md) (`architect-agent`)                       | Auto-chained after Phase N                                                    | `git diff`, `CONTEXT.md`, `adversarial-testing.md`                  | Targeted + adversarial tests, mutation probes, `test(...)` commit               |
| 8. Review   | [`review`](../../../engineering/review/SKILL.md) (`architect-agent`)                   | Auto-chained after `test`; runs `check-rules.ts`                              | `git diff`, `check-rules.ts`, `review-checklist.md`, `DESIGN.md`    | Root-cause fixes + `fix(...)` commit if modified                                |
| 9. Verify   | [`verify`](../../../engineering/verify/SKILL.md) (`architect-agent`)                   | Pre-gated on `test` + `review`; runs `pre-ship`; **Checkpoint 2 (`⏸`)**       | `git diff`, `verification-playbook.md`, live endpoints/runner       | Runtime matrix, root-cause fixes, Phase Commit table                            |
| 10. Ship    | [`ship`](../../ship/SKILL.md) (`pr-agent`, `architect-agent`, `pm-agent`)              | Checkpoint 2 confirmed (or auto-ship); runs `pre-ship` + `archive-context.ts` | `git log`, `TASK.md`, `CONTEXT.md`, `templates/`                    | `CHANGELOG.md`, archived context, 1 grouped PR, CI loop (`<= 3`) -> Merge-Ready |

## Handoff Rules

1. **`context` owns discovery state:** Return `status` and `grill_status` to `CONTEXT.md` and `CONTEXT-MAP.md`.
2. **Never fabricate user decisions:** End your turn at every `⏸` boundary.
3. **Pass pointers, not prose:** Pass file paths only (`CONTEXT-MAP.md`, `CONTEXT.md`, accepted ADRs, optional `glossary.md`).
4. **Skip empty docs, never unknowns:** Skip `adr` when no fork exists and `glossary.md` when terms are clear. Never auto-clear unresolved unknowns.
5. **Prune resolved Q&A:** Delete interview transcripts from `CONTEXT.md` before `plan`.
6. **Amend Mode on active branch:** On an unmerged `<type>/<NNN>-<slug>` branch, update `CONTEXT.md` and `TASK.md` in place for the delta.

## Handoff Payload to `plan`

```markdown
- **Context Map:** `docs/context/CONTEXT-MAP.md`
- **Source of Truth:** `docs/context/YYYY-MM/<sunday>/<slug>/CONTEXT.md` (`status: ready`, `grill_status: completed | auto-clear | user-opted-out`)
- **Accepted ADRs:** `docs/adr/YYYY-MM/<sunday>/ADR-NNNN-<slug>.md` (or `none`)
- **Supporting Docs:** `docs/context/YYYY-MM/<sunday>/<slug>/docs/glossary.md` (only if created)
```

`plan` rejects any handoff with `status !== ready` or `grill_status === pending`, and outputs:

1. Task branch (`<type>/<task#>-<feature-slug>`), task folder, and links to `CONTEXT.md` and accepted ADRs.
2. Phase Table (`Phase | File | Goal | Depends On | Verification`) for Checkpoint 1 approval.
