---
feature: harness-hardening-and-automated-loop
date: 2026-12-30
status: shipped
grill_status: completed
owner: pm-agent
reviewers: [architect-agent]
contextMap: ../../../CONTEXT-MAP.md
---

# Context: Gate Hardening, Strict Rule Checks & Automated Loop

> **Token Budget:** High-signal brief only (target <= 120 lines). Link to `docs/adr/`, `./docs/`, and `path:line` evidence; never paste full files or Q&A logs.

## 1. Goal & Measurable Success

- **Problem:** `pre-execute` passes on empty `TASK.md` files with `status: done` and trusts agent-written status. Host repos skip `pre-ship`, docs conflict on post-plan pauses, evals have no runner, and no `LICENSE` exists. Users also hit high checkpoint friction from `/context` to ship and weak rule enforcement during coding.
- **User Value:** Maintainers and host-repo teams get tamper-evident mechanical gates, unified workflow docs, executable evals, MIT licensing, a low-friction 2-checkpoint loop, and 3-layer rule enforcement.
- **Success Criteria:**
  - Empty `TASK.md`, `status: done`, missing/unready `CONTEXT.md`, missing/empty phases, or plan drift fail `pre-execute`; optional HMAC lock prevents local self-attestation.
  - Host and factory repos both run `pre-ship` (failing on incomplete phases or rule violations) and `archive-context.ts`; only `sync-indexes.ts` stays factory-only.
  - All docs, skills, agents, and `host-bootstrap.ts` match the single 2-checkpoint loop (`ADR-0018`).
  - 3-layer rule enforcement (`resolve-context --checklist`, `pre-execute` phase-rule check, `check-rules.ts` diff auditor) runs in `/review` and `pre-ship`.
  - `pnpm eval` runs deterministic scenario checks in CI (`ci.yml`) and supports `--runner <cmd>` live CLI runs; root MIT `LICENSE` and `package.json` `"license": "MIT"` exist.

## 2. Actors, Ownership & Boundaries

| Actor / System        | Permissions / Authority                                                   | Boundary Touched                                 |
| --------------------- | ------------------------------------------------------------------------- | ------------------------------------------------ |
| Maintainer / User     | Approves ADRs, Checkpoint 1 (Context+Plan), Checkpoint 2 (Pre-PR), merges | `docs/context/`, `docs/adr/`, `docs/tasks/`, PR  |
| Coding Agent          | Grounds, plans, codes with rules, tests, reviews, opens PRs               | `skills/`, `agents/`, `scripts/`, host repos     |
| Host Repo Consumer    | Mounts `.context-factory/` and runs gates/routing/rules                   | `.context-factory/scripts/`, host `AGENTS.md`    |
| Factory CI (`ci.yml`) | Runs format, typecheck, validate:strict, test, eval                       | `.github/workflows/ci.yml`, `scripts/`, `evals/` |

## 3. Scope & Non-Goals

- **In Scope:**
  - **2-Checkpoint Automated Loop (`ADR-0018`):** Adaptive grill (`auto-clear` if 0 unknowns/forks) -> Checkpoint 1 (combined Context + Plan approval) -> autonomous `execute -> test -> review -> pre-ship` -> Checkpoint 2 (Pre-PR Review Gate, skippable via opt-in). Align all docs, skills, agents, and `host-bootstrap.ts`.
  - **Hardened Gates & Host Parity (`ADR-0018`):** Structural `pre-plan`/`pre-execute`/`pre-ship` checks, `scripts/approve-task.ts` SHA-256 `plan_hash` receipt + optional `CONTEXT_FACTORY_APPROVAL_SECRET` HMAC lock, and host + factory `pre-ship` + `archive-context.ts` execution.
  - **3-Layer Strict Rule Enforcement (`ADR-0019`):** `resolve-context.ts --checklist`, `pre-execute` phase-rule coverage check, and zero-dependency `scripts/check-rules.ts` (hard fail on high-signal TS rules with audited `// rule-allow:<id> <reason>`, warn on heuristics) wired into `/review` and `pre-ship`.
  - **Hybrid Eval Runner (`ADR-0019`):** `scripts/run-evals.ts` (`pnpm eval`) executing `evals/*/eval.json` deterministic checks in `ci.yml` plus optional `--runner <cmd>` live CLI mode writing reports to `evals/results/`.
  - **Licensing:** Add root MIT `LICENSE` (`Copyright (c) 2026 markromolecule`), set `"license": "MIT"` in `package.json`, and note license in `README.md`.
- **Non-Goals:**
  - Auto-merging PRs, pushing directly to `main`, or auto-tagging releases remain strictly forbidden.
  - Historical shipped tasks (`docs/tasks/001..018`) and prior accepted ADRs remain immutable (refined by new ADRs).
  - Adding external ESLint/AST runtime dependencies to `.context-factory`.

## 4. Key Scenarios & Recovery

| Scenario                   | Trigger                                      | Expected Outcome                                                 | Failure / Recovery                                                |
| -------------------------- | -------------------------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------- |
| Empty or self-marked task  | `check-gates.ts --gate pre-execute`          | Rejects missing context/phases, `status: done`, or hash mismatch | Exit `1` with actionable error codes                              |
| Out-of-band approval lock  | `CONTEXT_FACTORY_APPROVAL_SECRET` set        | Rejects missing or forged `approval_hmac`                        | User runs `approve-task.ts` outside agent                         |
| Host repo pre-ship         | `/ship` inside consumer host repo            | Runs `pre-ship` gate, `check-rules.ts`, `archive-context.ts`     | Halts push/PR on incomplete phase or violation                    |
| Code gen rule check        | Agent codes phase and runs `/review`         | `resolve-context --checklist` + `check-rules.ts` run             | Hard-fails high-signal violations; allows audited `// rule-allow` |
| Deterministic & live evals | `pnpm eval` (CI) or `pnpm eval --runner ...` | Grades all `evals/*/eval.json` scenarios + `staticChecks`        | Non-zero exit + report in `evals/results/`                        |

## 5. Evidence Inventory (Links Only)

| Source (`path:line`)                               | State      | Fact & Consequence                                                                                     |
| -------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------ |
| `scripts/lib/gates/pre-execute-gate.ts:56-105`     | `verified` | Accepts `status: done`; skips `context_brief`, phase files, body, and approval integrity               |
| `skills/productivity/ship/SKILL.md:43,50`          | `verified` | Restricts `pre-ship` and `archive-context.ts` to factory only, contradicting `host-bootstrap.ts:43-44` |
| `agents/pr-agent/AGENT.md:31`                      | `verified` | Marks `check-gates.ts` and `archive-context.ts` factory-only                                           |
| `AGENTS.md:20` & `docs/guide/workflow-guide.md:13` | `verified` | Omit Pre-PR Review Gate, contradicting `README.md:43`, `execute/SKILL.md:49`, `workflow-guide.md:17`   |
| `scripts/lib/sync/host-bootstrap.ts:37`            | `verified` | Host `AGENTS.md` block omits Pre-PR Review Gate and rule-check command                                 |
| `scripts/lib/routing/context-resolver.ts:72-212`   | `verified` | Outputs paths only; zero inline checklists or static TS compliance checks exist                        |
| `evals/README.md:27` & `evals/*/eval.json`         | `verified` | Schema + path checks exist in `context-loader.ts`, but no eval runner script exists                    |
| `package.json:1-35` & repo root                    | `verified` | Missing `LICENSE` file and `"license"` field                                                           |
| Git `HEAD` (`refactor/018-repo-copy-unslop`)       | `verified` | Already merged into `origin/main` (`afa6f0e`); `/plan` must branch cleanly from `origin/main`          |

## 6. Linked Decisions & Supporting Docs

- **ADRs:**
  - [`ADR-0018`](../../../../adr/2026-12/2026-12-27/ADR-0018-two-checkpoint-automated-loop-and-hardened-gates.md): 2-checkpoint automated loop, hardened plan-hash/HMAC gates, and host pre-ship parity (`accepted`).
  - [`ADR-0019`](../../../../adr/2026-12/2026-12-27/ADR-0019-strict-rule-enforcement-and-hybrid-eval-runner.md): 3-layer strict rule enforcement and hybrid executable eval runner (`accepted`).
- **Supporting Docs:** None required.

## 7. Open Unknowns & Blockers

- None (all blocking design branches resolved during grilling; pending ADR acceptance and Ready Gate confirmation).

## 8. Ready Gate & `plan` Handoff

- [x] `ADR-0018` and `ADR-0019` explicitly approved by user (`status: accepted`, `2026-12-30`)
- [x] Success criteria, scope, and non-goals explicitly confirmed by user (`2026-12-30`)
- [x] `grill-with-docs` completed (`grill_status: completed`) with zero blocking unknowns
- [x] Resolved Q&A pruned; brief ready for `plan` handoff
