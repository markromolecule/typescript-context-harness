# Runtime Verification & Root-Cause Playbook (`verify`)

Use this playbook during `verify` (and across `execute`, `test`, and `review` whenever a defect appears) to stop surface patching and verify production behavior end-to-end.

## 1. Mandatory 4-Line Root-Cause Brief (Before Any Fix)

Never edit code to silence an error until you trace the real cause and check the bigger picture. Write this compact brief first:

- **Symptom:** Exact failing test, HTTP status, DOM error, or stack trace.
- **Root Cause (`file:line`):** The broken invariant, bad data flow, contract mismatch, or race condition causing the symptom.
- **System Impact (Bigger Picture):** Sibling callers, shared types, endpoints, or UI screens sharing the same assumption.
- **Permanent Fix + Regression Test:** Structural fix addressing the root cause across affected callers plus the Vitest or Playwright test that locks it.

### Banned Band-Aid Patches (Reject Immediately)

| Band-Aid Pattern                            | Why It Fails in Production                           | Proper Senior Fix                                               |
| ------------------------------------------- | ---------------------------------------------------- | --------------------------------------------------------------- |
| Blind `?.` or `if (!x) return`              | Hides null/corrupt state; breaks silently downstream | Validate at the boundary or fix the producer invariant          |
| Empty `catch {}` or generic `catch` swallow | Drops real faults and hides data loss                | Handle typed error explicitly or rethrow with `{ cause }`       |
| `waitForTimeout(500)` / `driver.sleep()`    | Flaky CI and masks slow or broken state transitions  | Await deterministic DOM, network response, or state assertion   |
| Retry loop around broken logic              | Amplifies load and corrupts non-idempotent writes    | Fix idempotency, locking, or root race condition                |
| `.skip`, `.only`, or weakened assertion     | Destroys regression signal to force green CI         | Keep assertion strict; fix production code or escalate spec gap |
| Patching one caller only                    | Leaves sibling endpoints or components broken        | Trace shared contract/service and fix every affected caller     |

## 2. Adaptive Surface Matrix

Choose active checks from `git diff <base_commit>...HEAD` and installed host tooling (never install new packages silently):

| Diff Surface                | Host Tooling Detected                                        | Required Verification Actions                                                                                                  |
| --------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| **UI / Web**                | Playwright (`playwright.config.*`) or Selenium / WebdriverIO | Run affected specs against live dev/preview server; check DOM, network, reload persistence, console/page errors                |
| **UI / Web**                | No browser E2E runner configured                             | Run production build, SSR/HTTP route smoke checks, and API checks; report `Browser E2E: missing runner (recommend Playwright)` |
| **API / Backend**           | Express, Fastify, Hono, Nest, Next API routes                | Exercise live or in-process endpoints for happy path, `400`/`401`/`403`/`404`/`409`, DTO contracts, and error hygiene          |
| **Database / Migrations**   | Prisma / Kysely / SQL migrations                             | Verify migration apply/rollback, constraints, pagination ordering, indexes, and zero N+1 query loops                           |
| **CLI / Library / Scripts** | Node/TS CLI or package exports                               | Execute real CLI commands with valid and invalid args/exit codes against isolated temp fixtures                                |

## 3. Endpoint & Browser Verification Checklists

### Live API & Endpoint Checks (Beyond `200 OK`)

- **Exact status & schema:** Assert exact status codes and strict response DTO fields (zero raw ORM rows or internal fields).
- **Auth & tenant isolation:** Verify unauthenticated (`401`), unauthorized role (`403`), and cross-tenant ID (`403`/`404`) requests fail closed.
- **Error payload safety:** Trigger a real `400` and `500` path and confirm zero `err.stack`, SQL statements, file paths, or secrets appear in HTTP responses.
- **Idempotency & persistence:** Re-read created or mutated state after the request (and repeat idempotent calls) to prove real persistence.

### Browser E2E Checks (Playwright / Selenium, Beyond Console Errors)

- **Network integrity:** Fail on unexpected `4xx`/`5xx` XHR/fetch responses and uncaught `pageerror` exceptions, not only `console.error`.
- **State survival:** Reload the page after mutations to prove backend persistence rather than client-only state.
- **Negative & interactive flows:** Test validation errors, double-submit disabled states, error + retry UI, and keyboard navigation.
- **Deterministic waits:** Use locator/network assertions (`expect(locator).toBeVisible()`, response predicates); ban `waitForTimeout` and `driver.sleep`.

## 4. Senior-Engineer Production-Readiness Checklist

- **Config & startup:** New env vars validated at startup (`runtime-validation.md`) and documented in `.env.example` with zero hardcoded secrets.
- **Health & resilience:** `/healthz` and `/readyz` stay fast; outbound HTTP/DB calls have explicit timeouts and `AbortSignal` support.
- **Data & concurrency:** No N+1 queries, unbounded list queries, or non-atomic multi-table writes; migrations are backward-compatible.
- **Observability:** Structured JSON logs carry correlation IDs and redact tokens, passwords, and PII.
- **Rollback safety:** Every schema, config, or public API change has a clear revert path without breaking live traffic.

## 5. Required Output: Verification Verdict Matrix

| Surface                           | Check / Command                       | Status                     | Root Cause / Notes                  |
| --------------------------------- | ------------------------------------- | -------------------------- | ----------------------------------- |
| Pre-Gate (Static + Unit + Review) | `typecheck`, `test`, `check-rules.ts` | `pass`                     | Clean before runtime checks         |
| API / Endpoints                   | `<endpoint or CLI probe>`             | `pass` / `n/a`             | `<status codes, auth, persistence>` |
| Browser E2E (Playwright/Selenium) | `<command or missing runner>`         | `pass` / `missing` / `n/a` | `<flows, network, reload>`          |
| Production Readiness              | Env, error hygiene, DB, rollback      | `pass`                     | `<findings or clean>`               |
