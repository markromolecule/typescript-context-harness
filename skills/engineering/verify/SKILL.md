---
name: verify
description: "Run pre-gated runtime verification after review: probe live API endpoints, execute Playwright or Selenium browser flows when configured, audit production readiness, and enforce root-cause diagnosis before any fix (/verify, [VERIFY])."
compatibility: Requires skills/engineering/verify/references/verification-playbook.md, skills/engineering/test/SKILL.md, and skills/engineering/review/SKILL.md
tags: [verify, e2e, playwright, selenium, production, endpoints, root-cause]
---

# Runtime, Endpoint & Production Verification

Verify changed behavior end-to-end across live API endpoints, real browser flows (Playwright or Selenium when configured), and production-readiness boundaries before `pre-ship` (`ADR-0020`).

## Agent Role Ownership

- **Primary Owner:** [`architect-agent`](../../../agents/architect-agent/AGENT.md) (entry pre-gate, root-cause diagnosis, endpoint probes, browser verification, and production audit).
- **Specialist Consultants (lazy-loaded only if touched):** [`ui-ux-agent`](../../../agents/ui-ux-agent/AGENT.md) (UI/browser states and `DESIGN.md`), [`db-agent`](../../../agents/db-agent/AGENT.md) (migrations, query plans, transaction rollback), [`devops-agent`](../../../agents/devops-agent/AGENT.md) (env schemas, healthchecks, logs, deploy/rollback safety).
- **Playbook:** [`references/verification-playbook.md`](./references/verification-playbook.md) (pre-gate rules, adaptive surface matrix, endpoint/browser/prod checklists, and Root-Cause Brief contract).

## Hard Entry Pre-Gate (Never Run Browser E2E on Broken Code)

Do **not** launch Playwright, Selenium, or live runtime verification until all four conditions pass:

1. `typecheck` and targeted unit/integration suites from [`test`](../test/SKILL.md) exit `0`.
2. `node <factory>/scripts/check-rules.ts --diff <base_commit>` exits `0` (zero `any`, `.only`/`.skip`, `err.stack` leaks, or forbidden layer imports).
3. [`review`](../review/SKILL.md) confirmed zero symptom-masking patches remain in the diff.
4. Any prior failure already has a documented **Root-Cause Brief** explaining the underlying defect and sibling callers.

## Procedure

### 1. Select Active Surfaces (Adaptive Matrix, Zero Surprise Installs)

Inspect `git diff <base_commit>...HEAD` and host config (`package.json`, `playwright.config.*`, Selenium/WebdriverIO config) per [`references/verification-playbook.md`](./references/verification-playbook.md):

- **UI touched + Playwright/Selenium installed:** Run affected browser flows against the real app (DOM assertions, network status checks, reload persistence, zero page/console errors).
- **UI touched + no browser runner installed:** Run build, SSR/HTTP smoke checks, and API checks. Report `Browser E2E: missing runner (recommend Playwright)` instead of faking a pass or installing new packages silently.
- **Backend / API / DB / CLI only:** Run live or in-process endpoint/CLI contract probes and production checks; mark Browser E2E `n/a`.

### 2. Probe Endpoints, Browser Flows & Production Readiness

Think like a senior engineer beyond console errors:

1. **API & Endpoint Contracts:** Check HTTP status codes, DTO schemas, auth/tenant isolation (`401`/`403`/`404`), idempotency, and persistence after reload. Ensure error responses never leak stack traces or SQL.
2. **Browser Flows (If UI Touched):** Verify happy paths, validation errors, failed network recovery, double-submit guards, keyboard access, and reload persistence. Use deterministic assertions only (zero `waitForTimeout` or `driver.sleep`).
3. **Production Readiness:** Audit startup env validation, `/healthz` & `/readyz` readiness, N+1/unbounded queries, timeouts/cancellation, PII/secret redaction in logs, backward-compatible migrations, and rollback safety.

### 3. Diagnose Root Cause Before Fixing (`<= 3` Cycles)

If any check fails, **stop patching immediately** and write the 4-line **Root-Cause Brief** from [`references/verification-playbook.md`](./references/verification-playbook.md) (`Symptom | Root Cause (file:line) | System Impact (callers/siblings) | Permanent Fix + Regression Test`). Fix the root cause across all affected callers, add a permanent Vitest/Playwright regression test, and re-run `test`, `check-rules.ts`, and `verify`. Commit focused `fix(<scope>): ...` / `test(<scope>): ...` changes if files changed, or escalate after 3 failed cycles.

## Quality Gates

- Entry pre-gate passed before running Playwright/Selenium or live endpoint probes.
- Every touched surface verified and reported in the Verification Matrix (`Surface | Method | Status | Evidence`).
- Every fix backed by a Root-Cause Brief and regression test; zero band-aid patches or skipped tests.
- **No-Echo discipline:** Report only the Verification Matrix and any Root-Cause Briefs without restating playbook prose.
