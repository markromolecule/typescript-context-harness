---
feature: verify-skill-and-root-cause-rigor
date: 2026-12-30
status: shipped
grill_status: completed
owner: pm-agent
reviewers: [architect-agent]
contextMap: ../../../CONTEXT-MAP.md
---

# Context: `verify` Skill & Root-Cause Rigor Across `test -> review -> verify`

> **Token Budget:** High-signal brief only (target <= 120 lines). Link to `docs/adr/`, `./docs/`, and `path:line` evidence; never paste full files or Q&A logs.

## 1. Goal & Measurable Success

- **Problem:** The pipeline ends at `test -> review` without a dedicated runtime `verify` stage for Playwright/Selenium flows, live API endpoint contracts, and production-readiness checks. Agents can also patch symptoms instead of diagnosing root causes and system-wide impact before fixing code or running E2E suites.
- **User Value:** Maintainers and host teams get a senior-engineer verification pipeline (`test -> review -> verify -> pre-ship`) enforcing root-cause diagnosis before patching, pre-gated browser/API runtime checks, and static anti-patch rules.
- **Success Criteria:**
  - `skills/engineering/verify/SKILL.md` (`<= 120` lines), `agents/openai.yaml`, and `references/verification-playbook.md` pass `validate:strict` and export cleanly via `sync-skills.ts`.
  - Mandatory 4-line Root-Cause Brief (`Symptom | Root Cause | System Impact | Permanent Fix + Regression Test`) applies across `execute`, `test`, `review`, and `verify`.
  - Adaptive surface matrix runs Playwright/Selenium when configured. When UI lacks a browser runner, it runs build/API/SSR checks and reports the missing runner; backend diffs skip browser checks.
  - `scripts/lib/rules/ts-rule-checker.ts` catches `.only`/`.skip` tests, raw `err.stack` HTTP leaks, and `waitForTimeout`/sleep hacks with audited `// rule-allow`.
  - Pipeline docs, agents, `host-bootstrap.ts`, evals, and indexes align on `12` skills and pass all checks (`typecheck`, `test`, `validate:strict`, `eval`, `format:check`).

## 2. Actors, Ownership & Boundaries

| Actor / System    | Permissions / Authority                                            | Boundary Touched                                        |
| ----------------- | ------------------------------------------------------------------ | ------------------------------------------------------- |
| User / Maintainer | Approves `ADR-0020`, Checkpoint 1, Checkpoint 2, and PR merges     | `docs/context/`, `docs/adr/`, `docs/tasks/`, PR         |
| `architect-agent` | Primary owner of `test`, `review`, and `verify`                    | `skills/engineering/{test,review,verify}/`, `AGENT.md`  |
| Specialists       | Lazy-loaded in `verify`: `ui-ux-agent`, `db-agent`, `devops-agent` | UI/browser, DB/migrations, prod/env/observability       |
| `pr-agent`        | Receives verified branch at `pre-ship` / `/ship`                   | `skills/productivity/ship/`, `agents/pr-agent/AGENT.md` |

## 3. Scope & Non-Goals

- **In Scope (Confirmed 2026-12-30):**
  - **New `verify` Skill (`ADR-0020`):** Create `skills/engineering/verify/{SKILL.md,agents/openai.yaml,references/verification-playbook.md}` with a hard entry pre-gate (clean static/unit/review first). Include the adaptive surface matrix (Playwright/Selenium, live API probes, DB/prod readiness) and production audit.
  - **Root-Cause-First & Anti-Patch Protocol:** Require the 4-line Root-Cause Brief before patching any failure across `execute`, `test`, `review`, and `verify`. Ban symptom-masking patches (`?.` hacks, silent returns, empty `catch`, `waitForTimeout`, test weakening) and audit sibling callers.
  - **Mechanical Enforcement:** Extend `scripts/lib/rules/ts-rule-checker.ts` with `no-focused-or-skipped-test` (error), `no-error-stack-leak` (error), and `no-flaky-sleep` (warning, error under `--strict`); add deterministic `verify` scenario in `evals/autonomous-delivery/eval.json` and `deterministic-scenarios.ts`.
  - **Pipeline & Doc Alignment:** Update canonical flow (`to-ship -> context -> plan -> execute -> test -> review -> verify -> pre-ship -> Checkpoint 2 -> ship`) across skills, agents (`architect-agent`, `pm-agent`, `ui-ux-agent`, `db-agent`, `devops-agent`), `host-bootstrap.ts`, root docs, guides (`11` -> `12` skills), and indexes.
- **Non-Goals:**
  - Bundling Playwright or Selenium binaries into `.context-factory` (zero new dependencies).
  - Secretly installing browser frameworks into host repos.

## 4. Key Scenarios & Recovery

| Scenario                              | Trigger                                  | Expected Outcome                                              | Failure / Recovery                                             |
| ------------------------------------- | ---------------------------------------- | ------------------------------------------------------------- | -------------------------------------------------------------- |
| Failure in execute/test/review/verify | Failing test, bug, or runtime error      | Writes 4-line Root-Cause Brief + checks sibling callers first | Fixes root cause + adds regression test; halts after 3 retries |
| Pre-gated browser E2E                 | UI touched + Playwright/Selenium present | Runs browser flows only after unit/rules/review pass          | Blocks browser run on dirty static/unit checks                 |
| UI without browser runner             | UI touched + no Playwright/Selenium      | Runs build/API/SSR checks and reports missing browser runner  | Never fakes pass or secretly installs deps                     |
| Endpoint & prod-readiness audit       | API/DB/prod surface touched              | Verifies status, DTOs, auth, error leaks, env, rollback       | Flags prod defects before Checkpoint 2                         |

## 5. Evidence Inventory (Links Only)

| Source (`path:line`)                         | State      | Fact & Consequence                                                                         |
| -------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------ |
| `skills/engineering/test/SKILL.md:20-57`     | `verified` | Has adversarial tests + mutation probes, lacks universal Root-Cause Brief contract         |
| `skills/engineering/review/SKILL.md:24-49`   | `verified` | Has `check-rules.ts` + 5 lenses, lacks anti-patch audit & handoff to `verify`              |
| `skills/engineering/README.md:15-22`         | `verified` | Lists 5 engineering skills; no runtime/browser/prod `verify` skill exists                  |
| `agents/{ui-ux,db,devops}-agent/AGENT.md`    | `verified` | Lazy specialist `consultedSkills` wire cleanly with `verify`                               |
| `scripts/lib/rules/ts-rule-checker.ts:52-85` | `verified` | Checks 8 TS rules; ready for focused/skipped test, stack-leak, and flaky-sleep checks      |
| Git `HEAD` (`feat/020-...`)                  | `verified` | Already merged into `origin/main` (`d367b32`); `/plan` branches cleanly from `origin/main` |

## 6. Linked Decisions & Supporting Docs

- **ADRs:**
  - [`ADR-0020`](../../../../adr/2026-12/2026-12-27/ADR-0020-verify-stage-root-cause-protocol-and-prod-checks.md): Dedicated `verify` stage, adaptive surface matrix, universal Root-Cause Brief, and static anti-patch checks (`accepted`).
- **Supporting Docs:** None required.

## 7. Open Unknowns & Blockers

- None (all grill questions resolved on 2026-12-30; pending `ADR-0020` approval before jumping to `/plan`).

## 8. Ready Gate & `plan` Handoff

- [x] `ADR-0020` explicitly approved by user (`status: accepted`, `2026-12-30`)
- [x] `grill-with-docs` completed (`grill_status: completed`, `2026-12-30`) with zero blocking unknowns
- [x] Resolved Q&A pruned; ready for `/plan` and Checkpoint 1 confirmation once `ADR-0020` is accepted
