# Runtime Verification & Root-Cause Playbook (`verify`)

Use this playbook during `verify` (and across `execute`, `test`, and `review` on any failure) to diagnose root causes and verify runtime and production behavior.

## 1. Mandatory 4-Line Root-Cause Brief (Before Any Fix)

Write this brief before editing code to fix any failure:

- **Symptom:** Exact failing test, HTTP status, DOM error, or stack trace.
- **Root Cause (`file:line`):** Broken invariant, data flow bug, contract mismatch, or race condition.
- **System Impact:** Sibling callers, shared types, endpoints, or UI views sharing the same assumption.
- **Permanent Fix + Regression Test:** Structural fix across affected callers plus the Vitest or Playwright test that locks it.

### Banned Band-Aid Patches

| Band-Aid Pattern                         | Production Failure Mode                          | Permanent Fix                                   |
| ---------------------------------------- | ------------------------------------------------ | ----------------------------------------------- |
| Blind `?.` or `if (!x) return`           | Hides corrupt state; fails silently downstream   | Validate at boundary or fix producer invariant  |
| Empty `catch {}` or silent swallow       | Drops real faults and hides data loss            | Handle typed error or rethrow with `{ cause }`  |
| `waitForTimeout(500)` / `driver.sleep()` | Flaky CI; masks broken async transitions         | Await deterministic locator, network, or state  |
| Retry loop around broken logic           | Amplifies load; duplicates non-idempotent writes | Fix idempotency, locking, or race condition     |
| `.skip`, `.only`, or weakened assertion  | Destroys regression signal to fake green CI      | Keep assertion strict; fix code or escalate gap |
| Single-caller patch                      | Leaves sibling endpoints or views broken         | Trace shared contract and fix all callers       |

## 2. Adaptive Surface Matrix

Select checks from `git diff <base_commit>...HEAD` and installed host tools (never install packages silently):

| Diff Surface      | Host Tooling                                                 | Required Checks                                                                                               |
| ----------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| **UI / Web**      | Playwright (`playwright.config.*`) or Selenium / WebdriverIO | Run affected specs against live server; verify DOM, network, reload persistence, console/page errors          |
| **UI / Web**      | No browser E2E runner installed                              | Run build, SSR/HTTP smoke checks, and API checks; report `Browser E2E: missing runner (recommend Playwright)` |
| **API / Backend** | Express, Fastify, Hono, Nest, Next API                       | Probe live or in-process endpoints for happy path, `400`/`401`/`403`/`404`/`409`, DTOs, error hygiene         |
| **Database**      | Prisma / Kysely / SQL migrations                             | Verify apply/rollback, constraints, pagination order, indexes, zero N+1 loops                                 |
| **CLI / Scripts** | Node/TS CLI or library exports                               | Execute real CLI commands with valid and invalid args/exit codes in isolated temp fixtures                    |

## 3. Endpoint, Browser & Production Checklists

- **API & Endpoints:** Assert exact status codes and strict DTO fields (no raw ORM rows). Verify unauthenticated (`401`), wrong role (`403`), and cross-tenant (`403`/`404`) fail closed. Trigger `400` and `500` paths to confirm zero `err.stack`, SQL, or secret leaks. Re-read mutated state and repeat idempotent calls.
- **Browser E2E (Playwright / Selenium):** Fail on unexpected `4xx`/`5xx` network responses and `pageerror`, not only `console.error`. Reload after mutations to prove backend persistence. Verify validation errors, double-submit guards, error + retry UI, and keyboard navigation using deterministic waits only.
- **Production Readiness:** Validate new env vars at startup (`.env.example` synced, zero hardcoded secrets). Keep `/healthz` and `/readyz` fast. Set explicit timeouts and `AbortSignal` on outbound I/O. Prevent N+1 queries, unbounded lists, and non-atomic multi-table writes. Ensure structured JSON logs redact PII/tokens and migrations roll back safely.

## 4. Required Output: Verification Verdict Matrix

| Surface                           | Check / Command                       | Status                     | Root Cause / Notes                  |
| --------------------------------- | ------------------------------------- | -------------------------- | ----------------------------------- |
| Pre-Gate (Static + Unit + Review) | `typecheck`, `test`, `check-rules.ts` | `pass`                     | Clean before runtime checks         |
| API / Endpoints                   | `<endpoint or CLI probe>`             | `pass` / `n/a`             | `<status codes, auth, persistence>` |
| Browser E2E (Playwright/Selenium) | `<command or missing runner>`         | `pass` / `missing` / `n/a` | `<flows, network, reload>`          |
| Production Readiness              | Env, error hygiene, DB, rollback      | `pass`                     | `<findings or clean>`               |
