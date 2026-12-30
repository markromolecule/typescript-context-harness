# Adversarial Testing Reference

Use this reference during `test` to keep suites scoped to touched modules, exercise real boundaries, and prove tests catch real regressions.

## 1. Scoping & Hygiene

- **Scope to changed files:** Inspect `git diff` or `TASK.md` to target modified modules and direct callers only.
- **Match host conventions:** Use the repo's runner, directories, filenames (`*.test.ts` / `*.spec.ts`), and fixture helpers.
- **Zero production hacks:** Never add `NODE_ENV === "test"` branches or test-only exports. Test public contracts and observable side effects.
- **Clean teardown:** Reset temp files, DB rows, timers, and fakes in `afterEach` / `afterAll`.

## 2. Banned Weak Test Patterns

Rewrite any test using these patterns:

- **Mock-echo tests:** Stubbing a dependency to return `X` and asserting `result === X` or only `toHaveBeenCalled()` without checking real behavior.
- **Copied production math:** Calling the production helper under test to compute expected outputs instead of independent concrete fixtures.
- **Boundary-bypassing mocks:** Mocking validation, auth/tenant checks, serializers, or internal services when a real-boundary test with external I/O fakes is practical.
- **Loose assertions:** Checking `toBeDefined()`, `toBeTruthy()`, or `status < 500` instead of exact status codes, DTO fields, persisted rows, or error codes.
- **Happy-path-only coverage:** Testing valid inputs with zero negative, auth, concurrency, or failure probes.

## 3. Adversarial Edge-Case Matrix

| Category                    | What to Probe                                                                                                      | Expected Safe Result                                                              |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| **Input Boundaries**        | Missing/null fields, wrong types, extra properties, empty strings, huge payloads, `0`/`-1`/overflow, bad dates/IDs | Rejected at schema boundary with typed `400`; unknown fields stripped or rejected |
| **Auth & Tenant Isolation** | Missing token, expired/bad token, wrong role, cross-tenant ID (IDOR)                                               | Deterministic `401`/`403`/`404` with zero data leak                               |
| **State & Idempotency**     | Duplicate requests, rapid retries, invalid transitions, unique constraint races                                    | Idempotent result or `409`; no duplicate writes or corrupt state                  |
| **Failure & Rollback**      | Downstream timeout/5xx, DB error mid-transaction, malformed upstream response                                      | Atomic rollback or explicit recovery; safe error with no stack trace or SQL       |
| **UI Flows (If Touched)**   | Loading, empty, error + retry, double-submit disabled state, keyboard navigation, validation preserving input      | Accessible states, no stuck spinners, no lost input                               |

## 4. Failure-Sensitivity Proof (Critical Invariants)

Prove the 1 to 2 highest-risk invariants fail when broken:

1. **TDD red-green:** If the test failed before the fix and passed after, record `TDD red-green`.
2. **Targeted Mutation Probe:**
   - Temporarily break one invariant (invert an auth check, drop a schema rule, skip a rollback, or break a routing rule).
   - Run the targeted test file and confirm it **fails**.
   - Revert the break immediately, re-run the test to confirm green, and check `git diff` is clean.
3. **If still green:** The test is weak. Tighten the boundary and assertions until the probe fails.

## 5. Required Output: Invariant & Probe Matrix

| Invariant / Adversarial Case | Test File | Real Boundary Exercised | Failure-Sensitivity Verified                   |
| ---------------------------- | --------- | ----------------------- | ---------------------------------------------- |
| `<contract or failure mode>` | `<path>`  | `<route/CLI/DB/fn>`     | `TDD red-green` \| `mutation probe (reverted)` |
