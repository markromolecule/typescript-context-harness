---
name: verify
description: "Run pre-gated runtime verification after review: probe live APIs, run Playwright or Selenium flows when configured, and audit production readiness. Use after test and review pass. Do not run browser E2E on failing static checks."
compatibility: Requires skills/engineering/verify/references/verification-playbook.md, skills/engineering/test/SKILL.md, and skills/engineering/review/SKILL.md
tags: [verify, e2e, playwright, selenium, production, root-cause]
---

# Runtime, Endpoint & Production Verification

Verify changed behavior end-to-end across live API endpoints, Playwright or Selenium browser flows (when configured), and production boundaries before `pre-ship` (`ADR-0020`).

## Role & Scope

- **Owner:** [`architect-agent`](../../../agents/architect-agent/AGENT.md).
- **Consultants (only if touched):** [`ui-ux-agent`](../../../agents/ui-ux-agent/AGENT.md), [`db-agent`](../../../agents/db-agent/AGENT.md), [`devops-agent`](../../../agents/devops-agent/AGENT.md).
- **Playbook & Gates:** [`references/verification-playbook.md`](./references/verification-playbook.md), [`test`](../test/SKILL.md), [`review`](../review/SKILL.md).
- **Use when:** Chained after `review` or standalone before shipping. **Do not use:** On failing `typecheck`, unit tests, or `check-rules.ts`.

## Workflow

1. **Pass Hard Entry Pre-Gate first:** Do not launch Playwright, Selenium, or live runtime probes until all four hold:
   - `typecheck` and targeted [`test`](../test/SKILL.md) suites exit `0`.
   - `node <factory>/scripts/check-rules.ts --diff <base_commit>` exits `0`.
   - [`review`](../review/SKILL.md) confirmed zero symptom-masking patches remain.
   - Any prior failure already has a documented **Root-Cause Brief**.
2. **Select active surfaces (adaptive matrix, zero installs):** Inspect `git diff <base_commit>...HEAD` and host config (`package.json`, `playwright.config.*`, Selenium config) per [`references/verification-playbook.md`](./references/verification-playbook.md). If UI changed with no browser runner installed, run build/SSR/API checks and report `Browser E2E: missing runner (recommend Playwright)`. Mark Browser E2E `n/a` on backend/CLI-only diffs.
3. **Probe endpoints, browser flows, and production readiness:** Execute the exact API contract, browser E2E (network `4xx`/`5xx`, `pageerror`, reload persistence), and production-readiness checklists in [`references/verification-playbook.md`](./references/verification-playbook.md).
4. **Diagnose root cause before fixing (`<= 3` cycles):** On any failure, write the 4-line **Root-Cause Brief** (`Symptom | Root Cause | System Impact | Permanent Fix + Regression Test`) first. Fix all affected callers, add a Vitest/Playwright regression test, re-run `test`, `check-rules.ts`, and `verify`, and commit `fix(<scope>): ...` / `test(<scope>): ...` if files changed.

## Output & Guards

- **Output:** Verification Matrix (`Surface | Check / Command | Status | Root Cause / Notes`) plus any Root-Cause Briefs.
- **Guards:** Never install browser packages silently, fake a browser pass, use `waitForTimeout`/`driver.sleep`, skip tests, or patch symptoms without tracing sibling callers.
