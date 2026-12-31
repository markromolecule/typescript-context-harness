---
feature: to-ship-workflow-wrapper
date: 2026-12-30
status: shipped
grill_status: completed
owner: pm-agent
reviewers: [architect-agent]
contextMap: ../../../CONTEXT-MAP.md
---

# Context: `to-ship` Workflow Wrapper Skill

> **Token Budget:** High-signal brief only (target <= 120 lines). Link to `docs/adr/`, `./docs/`, and `path:line` evidence; never paste full files or Q&A logs.

## 1. Goal & Measurable Success

- **Problem:** Users currently invoke `/context` to launch the full delivery workflow, which reads like a discovery-only step rather than an end-to-end entry point.
- **User Value:** Users invoke one clear wrapper skill (`/to-ship` / `$to-ship`) to run the full `ADR-0018` 2-checkpoint loop from discovery to Merge-Ready PR while keeping every modular skill intact.
- **Success Criteria:**
  - `skills/productivity/to-ship/SKILL.md` (`<= 120` lines) and `agents/openai.yaml` wrap the `ADR-0018` / `ADR-0019` 2-checkpoint loop without duplicating stage prose.
  - `pm-agent` (primary owner), `architect-agent`, and `pr-agent` (collaborators) link bidirectionally with `to-ship/SKILL.md`.
  - `/to-ship` is promoted as the primary entry point across `AGENTS.md`, `README.md`, `docs/guide/*`, and `host-bootstrap.ts`, while `/context` stays callable standalone as Stage 1.
  - All skill counts (`10` -> `11`), indexes, evals, `sync-skills`, `validate:strict`, tests, and copy lint pass with zero errors.

## 2. Actors, Ownership & Boundaries

| Actor / System    | Permissions / Authority                                      | Boundary Touched                                        |
| ----------------- | ------------------------------------------------------------ | ------------------------------------------------------- |
| User / Maintainer | Invokes `/to-ship` and approves Checkpoint 1 & Checkpoint 2  | AI client skills, `docs/context/`, `docs/tasks/`, PR    |
| `pm-agent`        | Primary owner of `/to-ship`; delegates Stage 1 to `/context` | `skills/productivity/to-ship/SKILL.md`, `AGENT.md`      |
| `architect-agent` | Collaborator for grill, ADR, plan, execute, test, review     | `agents/architect-agent/AGENT.md`, skills               |
| `pr-agent`        | Collaborator for `/ship` PR and CI loop                      | `agents/pr-agent/AGENT.md`, `skills/productivity/ship/` |

## 3. Scope & Non-Goals

- **In Scope (Confirmed 2026-12-30):**
  - Add `skills/productivity/to-ship/SKILL.md` (`<= 120` lines) and `skills/productivity/to-ship/agents/openai.yaml` wrapping the current `ADR-0018` 2-checkpoint loop (`context (adaptive grill + ADRs if forks) -> plan (Checkpoint 1) -> execute -> test -> review (check-rules) -> pre-ship -> Checkpoint 2 Pre-PR Review -> ship`).
  - Wire `skills/productivity/to-ship/SKILL.md` in `agents/{pm-agent,architect-agent,pr-agent}/AGENT.md` (`pm-agent` owner; `architect-agent` and `pr-agent` collaborators) and reference `/to-ship` in `skills/productivity/context/{SKILL.md,references/handoff.md}`.
  - Promote `/to-ship` as the primary entry point in `AGENTS.md`, `README.md`, `docs/guide/{workflow-guide,submodule-setup,architecture-and-relationships}.md`, and `scripts/lib/sync/host-bootstrap.ts` (keeping `/context` callable standalone as Stage 1).
  - Update skill counts (`10` -> `11`), `evals/context-to-plan/eval.json`, deterministic eval checks, `host-bootstrap.test.ts`, and auto-synced README indexes (`sync-indexes.ts`).
- **Non-Goals:**
  - Removing or merging standalone skills (`/context`, `/plan`, `/execute`, `/test`, `/review`, `/ship`, `/grill-with-docs`, `/adr`).
  - Bypassing Checkpoint 1, Checkpoint 2, mechanical gates (`check-gates.ts`), or release-safety guards (no auto-merge, no pushing `main`, no auto-tagging).

## 4. Key Scenarios & Recovery

| Scenario                 | Trigger                                | Expected Outcome                                                     | Failure / Recovery                                             |
| ------------------------ | -------------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------- |
| Primary workflow trigger | User runs `/to-ship <request>`         | Delegates to `/context` and chains `ADR-0018` 2-checkpoint loop      | Pauses at Checkpoints 1 & 2 or circuit-breaker                 |
| Host repo bootstrap      | `bootstrap-host.ts` / `sync-skills.ts` | Syncs all 11 skills including `to-ship` and updates host `AGENTS.md` | `--clean` prunes stale files; `validate:strict` verifies links |
| Standalone stage call    | User runs `/context`, `/plan`, `/ship` | Individual skills still work directly with zero regressions          | Existing mechanical gates remain enforced                      |

## 5. Evidence Inventory (Links Only)

| Source (`path:line`)                                  | State      | Fact & Consequence                                                                         |
| ----------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------ |
| `skills/productivity/context/SKILL.md:1-68`           | `verified` | Current primary workflow entry driving `ADR-0018` 2-checkpoint loop                        |
| `scripts/lib/validators/skill-integrity.ts:13,51-210` | `verified` | Enforces `<= 120` lines, valid `compatibility` paths, relative links, and `openai.yaml`    |
| `scripts/lib/validators/agent-skill-links.ts:8-101`   | `verified` | Enforces strict bidirectional `AGENT.md` `skills`/`consultedSkills` <-> `SKILL.md` links   |
| `scripts/lib/sync/host-bootstrap.ts:29-48`            | `verified` | Renders managed host `AGENTS.md` block referencing `/context` entry                        |
| `AGENTS.md:12`, `README.md:35`, `docs/guide/*`        | `verified` | Reference `10 skills` count and `/context` as start trigger                                |
| Git `HEAD` (`feat/019-...`)                           | `verified` | Already merged into `origin/main` (`a635868`); `/plan` branches cleanly from `origin/main` |

## 6. Linked Decisions & Supporting Docs

- **ADRs:** [`ADR-0018`](../../../../adr/2026-12/2026-12-27/ADR-0018-two-checkpoint-automated-loop-and-hardened-gates.md) (2-checkpoint loop & hardened gates), [`ADR-0019`](../../../../adr/2026-12/2026-12-27/ADR-0019-strict-rule-enforcement-and-hybrid-eval-runner.md) (3-layer rule checks & hybrid eval runner). No new ADR needed.
- **Supporting Docs:** None required.

## 7. Open Unknowns & Blockers

- None (all grill questions resolved on 2026-12-30; ready for combined Checkpoint 1 Context + Plan approval).

## 8. Ready Gate & `plan` Handoff

- [x] `grill-with-docs` completed (`grill_status: completed`, `2026-12-30`) with zero blocking unknowns
- [x] Zero new architectural forks; existing `ADR-0018` and `ADR-0019` are `accepted` and linked above
- [x] Resolved Q&A pruned; proceeding to `plan` for combined Checkpoint 1 confirmation
