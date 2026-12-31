---
id: ADR-0020
title: Runtime Verify Stage, Root-Cause Protocol & Anti-Patch Static Checks
date: 2026-12-30
status: accepted
owner: architect-agent
featureContext: ../../../context/2026-12/2026-12-27/verify-skill-and-root-cause-rigor/CONTEXT.md
---

# ADR-0020: Runtime Verify Stage, Root-Cause Protocol & Anti-Patch Static Checks

> **Token Budget:** Compact 1-3-1 record (target <= 80 lines). Capture the decision, tradeoffs, and verification; link to `CONTEXT.md` for feature background.

## 1. Context & Problem (Define)

- **Problem:** Post-plan delivery stops at `test -> review` without a dedicated runtime `verify` stage for Playwright/Selenium browser flows, live API endpoint contracts, or production-readiness checks. Agents can also patch symptoms instead of diagnosing root causes and sibling-caller impact before fixing code or running E2E suites.
- **Constraints:** Preserve zero-build native TypeScript (`scripts/`), zero new runtime dependencies (never bundle Playwright/Selenium into `.context-factory`), `SKILL.md <= 120` lines, and `ADR-0018`'s 2-checkpoint loop.
- **Success Condition:** Add `skills/engineering/verify/` after `review` with an adaptive surface matrix. Mandate a Root-Cause Brief across `execute`/`test`/`review`/`verify` and add static anti-patch checks to `check-rules.ts` and `evals/`.

## 2. Options Considered (Compare: 3 Viable Approaches)

| Option                                                                                        | How It Works                                                                                                                                                                                                                                                                                                                                                  | Pros                                                                                                                                                                                                | Cons / Risks                                                                                                          | Best When                                                                          |
| --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| **A. Dedicated `verify` Skill + Adaptive Matrix + Root-Cause Brief + Static Checks (Chosen)** | Insert `verify` after `review` (`test -> review -> verify -> pre-ship`). Gate Playwright/Selenium runs on clean static/unit/review results; probe endpoints, DOM/network, and prod readiness adaptively; mandate a 4-line Root-Cause Brief before any fix; add `no-focused-or-skipped-test`, `no-error-stack-leak`, and `no-flaky-sleep` to `check-rules.ts`. | Clear separation between unit tests, static review, and live runtime/prod checks; zero extra deps; catches test skips, stack leaks, and timing hacks mechanically; works on UI, API, and CLI repos. | Adds a 12th skill and updates pipeline docs, agents, `host-bootstrap.ts`, and evals.                                  | Teams wanting senior-engineer runtime verification across diverse TypeScript repos |
| **B. Merge Browser & Prod Checks Into Existing `test` Skill**                                 | Expand `skills/engineering/test/SKILL.md` with browser, endpoint, and production-readiness rules without adding `verify`.                                                                                                                                                                                                                                     | Keeps skill count at 11; fewer doc updates.                                                                                                                                                         | Bloats `test/SKILL.md` past its 120-line budget and blurs unit testing with post-review runtime/prod verification.    | Tiny repos with no UI or production surface                                        |
| **C. Strict Browser-Required Gate + Auto-Install Playwright**                                 | Require Playwright in every UI repo and auto-install it inside `/verify` when missing.                                                                                                                                                                                                                                                                        | Guarantees browser coverage on every UI repo.                                                                                                                                                       | Violates zero-surprise host footprint (`ADR-0014`) and fails offline or non-Playwright (Selenium/Cypress) host repos. | Single-stack monorepos standardized strictly on Playwright                         |

## 3. Decision & Rationale (Recommend)

- **Chosen Option:** **Option A: Dedicated `verify` Skill, Adaptive Surface Matrix, Root-Cause Protocol, and Static Anti-Patch Checks** (extending `ADR-0018` and `ADR-0019`).
- **Why:** Placing `verify` after `review` enforces the right gating order. Agents diagnose root causes and pass static review plus unit tests first, then run Playwright/Selenium, endpoint, and production checks. An adaptive surface matrix respects host toolchains while reporting missing browser runners instead of faking a pass.
- **Governing Principles / Rules:** [`principles/single-responsibility.md`](../../../../principles/single-responsibility.md), [`principles/kiss.md`](../../../../principles/kiss.md), [`rules/typescript/common/error-handling.md`](../../../../rules/typescript/common/error-handling.md).

## 4. Consequences & Migration Impact

- **Positive:** Senior-engineer runtime verification across UI, API, DB, and production boundaries; mechanical catches for `.only`/`.skip`, `err.stack` leaks, and `waitForTimeout` hacks; explicit root-cause proof before patching.
- **Tradeoffs / Follow-ups:** Add `skills/engineering/verify/{SKILL.md,agents/openai.yaml,references/verification-playbook.md}`, wire `architect-agent` + lazy specialists (`ui-ux-agent`, `db-agent`, `devops-agent`), extend `ts-rule-checker.ts`, update `evals/autonomous-delivery/eval.json`, and update skill counts (`11` -> `12`).

## 5. Verification Criteria

- `skills/engineering/verify/SKILL.md` stays `<= 120` lines, links `references/verification-playbook.md`, passes `validate:strict`, and exports cleanly via `sync-skills.ts`.
- `check-rules.ts` rejects `.only`/`.skip` in tests and raw `err.stack` HTTP responses, warns on `waitForTimeout`/sleep hacks (failing under `--strict`), and honors audited `// rule-allow:<id> <reason>`.
- `test`, `review`, `execute`, and `verify` all enforce the Root-Cause Brief before patching, and `pnpm eval` executes a deterministic `verify` scenario cleanly.
