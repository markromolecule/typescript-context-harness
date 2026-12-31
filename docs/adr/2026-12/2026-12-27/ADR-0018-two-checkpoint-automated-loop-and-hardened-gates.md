---
id: ADR-0018
title: Two-Checkpoint Automated Loop, Hardened Gates & Host Pre-Ship Parity
date: 2026-12-30
status: accepted
owner: architect-agent
featureContext: ../../../context/2026-12/2026-12-27/harness-hardening-and-automated-loop/CONTEXT.md
---

# ADR-0018: Two-Checkpoint Automated Loop, Hardened Gates & Host Pre-Ship Parity

> **Token Budget:** Compact 1-3-1 record (target <= 80 lines). Capture the decision, tradeoffs, and verification; link to `CONTEXT.md` for feature background.

## 1. Context & Problem (Define)

- **Problem:** The current workflow pauses 5 to 6 times from `/context` to PR merge while docs disagree on post-plan pauses (`AGENTS.md:20` vs. `README.md:43`). Meanwhile, `pre-execute` passes on empty `TASK.md` files with `status: done` (`pre-execute-gate.ts:57`), agents self-write `status`, and host repos skip `pre-ship` (`ship/SKILL.md:50`).
- **Constraints:** Preserve zero-build native TypeScript (`scripts/`), `SKILL.md <= 120` lines, and strict release safety (never push `main`, force-push, auto-merge, or auto-tag). Acknowledge that local shell scripts cannot stop a rogue agent with full write access unless an external secret or client deny-rule exists.
- **Success Condition:** Align all docs on one 2-checkpoint loop. Harden gates with SHA-256 plan-hash receipts plus optional HMAC locks, and run `pre-ship` plus `archive-context.ts` in both host and factory repos.

## 2. Options Considered (Compare: 3 Viable Approaches)

| Option                                                              | How It Works                                                                                                                                                                                                                                                                                                                                                                                                              | Pros                                                                                                                                                                    | Cons / Risks                                                                                                                                 | Best When                                                           |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| **A. 2-Checkpoint Loop + Plan-Hash Receipt + Host Parity (Chosen)** | Adaptive grill (`auto-clear` if 0 unknowns/forks) -> Checkpoint 1 (combined Context + Plan approval) -> autonomous `execute -> test -> review -> pre-ship` -> Checkpoint 2 (Pre-PR Review Gate, skippable via opt-in). `pre-execute` validates `CONTEXT.md`, phases, and SHA-256 `plan_hash` (with optional `CONTEXT_FACTORY_APPROVAL_SECRET` HMAC). Host and factory repos both run `pre-ship` and `archive-context.ts`. | Cuts pre-plan pauses from 4 to 1-2; catches empty tasks and post-approval plan drift; works identically in host repos; optional out-of-band HMAC lock for strict teams. | Requires updating skills, docs, templates, and existing gate tests; default mode still relies on chat consent unless HMAC env secret is set. | Teams wanting low friction plus trustworthy mechanical verification |
| **B. 1-Checkpoint Full Autopilot + Mandatory Out-of-Band CLI Lock** | Single approval runs straight through PR creation, and `pre-execute` always fails without an external HMAC env token set by a human.                                                                                                                                                                                                                                                                                      | Strongest technical isolation against agent self-approval; zero pre-PR pause.                                                                                           | Adds manual shell setup friction to every task and removes local commit review before PR push.                                               | High-compliance teams with locked CI/shell runners                  |
| **C. Keep Existing Multi-Gate Flow + Structural Checks Only**       | Keep separate Ready Gate, Plan Approval, and Pre-PR gates; fix docs and empty-task validation without plan hashing or workflow changes.                                                                                                                                                                                                                                                                                   | Smallest change surface; lowest migration risk.                                                                                                                         | Keeps high user-agent friction and leaves post-approval plan drift unchecked.                                                                | Maintenance-only releases                                           |

## 3. Decision & Rationale (Recommend)

- **Chosen Option:** **Option A: 2-Checkpoint Automated Loop, Plan-Hash Approval Receipts, and Host Pre-Ship Parity** (refining `ADR-0002`, `ADR-0008`, `ADR-0014`, and `ADR-0017`).
- **Why:** Adaptive grilling plus a combined Context + Plan approval removes repetitive pauses when specs are clear while keeping human control over scope and PR push. Structural gate checks plus `scripts/approve-task.ts` SHA-256 receipts block empty tasks, `status: done` bypasses, and silent plan edits. Supporting optional HMAC verification documents the real local-shell security boundary honestly.
- **Governing Principles / Rules:** [`principles/kiss.md`](../../../../principles/kiss.md), [`principles/single-responsibility.md`](../../../../principles/single-responsibility.md), [`rules/global/git-commit.md`](../../../../rules/global/git-commit.md).

## 4. Consequences & Migration Impact

- **Positive:** One workflow diagram across `AGENTS.md`, `README.md`, guides, skills, agents, and `host-bootstrap.ts`. Host repos gain full `pre-ship` and context archival checks.
- **Tradeoffs / Follow-ups:** Add `grill_status: auto-clear` to `pre-plan-gate.ts` and docs. Add `scripts/approve-task.ts` and `scripts/lib/gates/approval-receipt.ts`. Keep `sync-indexes.ts` factory-only.

## 5. Verification Criteria

- Empty `TASK.md`, `status: done`, missing `context_brief`, missing/empty phase files, or modified phase files fail `check-gates.ts --gate pre-execute` with exit code `1`.
- `--require-hmac` (or set `CONTEXT_FACTORY_APPROVAL_SECRET`) rejects missing or forged HMAC signatures.
- `ship/SKILL.md`, `pr-agent/AGENT.md`, and `host-bootstrap.ts` enforce `check-gates.ts --gate pre-ship` and `archive-context.ts` for host repos, and `pre-ship` fails when any declared phase is not `done`.
- Every doc (`AGENTS.md`, `README.md`, `workflow-guide.md`, `handoff.md`, `host-bootstrap.ts`, skills, agents) matches the 2-checkpoint contract with zero contradictions.
