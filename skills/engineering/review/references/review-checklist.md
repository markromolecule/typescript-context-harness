# Code Review Checklist

Load only the layer sections touched by `git diff <base_commit>...HEAD`. Report findings as `Severity | File:Line | Rule/Principle | Fix`.

## 1. Cross-Cutting Checks (Always Run)

- **Correctness:** Off-by-one errors, null handling, unhandled promises, race conditions, resource leaks, partial-failure cleanup.
- **Type Safety ([`type-safety.md`](../../../../rules/typescript/common/type-safety.md)):** No `any`, no unsafe casts hiding unvalidated data, exhaustive switches, strict `import type` / `export type`.
- **Runtime Validation ([`runtime-validation.md`](../../../../rules/typescript/common/runtime-validation.md)):** Validate all external inputs (HTTP params, body, query, webhooks, env vars, external API payloads) at the boundary.
- **Errors & Async ([`error-handling.md`](../../../../rules/typescript/common/error-handling.md), [`async-discipline.md`](../../../../rules/typescript/common/async-discipline.md)):** Map typed domain errors at boundaries; ban empty `catch`, leaked stack traces or SQL, and unbounded concurrency.
- **Modularity ([`pragmatic-design.md`](../../../../rules/typescript/common/pragmatic-design.md), [`module-and-imports.md`](../../../../rules/typescript/common/module-and-imports.md), [`monorepo-turborepo.md`](../../../../rules/typescript/common/monorepo-turborepo.md)):** Enforce [SRP](../../../../principles/single-responsibility.md), [KISS](../../../../principles/kiss.md), import direction (`apps/* -> packages/*`), zero cycles, no god-files (> ~200 lines), and no pass-through wrappers.
- **Security & Logs ([`security-and-auth.md`](../../../../rules/typescript/common/security-and-auth.md), [`observability-and-logging.md`](../../../../rules/typescript/common/observability-and-logging.md)):** Server-side auth and tenant isolation, constant-time webhook checks, zero secrets/XSS/SQLi, structured JSON logs with PII redaction, clean shutdown.
- **Root-Cause Integrity ([`verification-playbook.md`](../../verify/references/verification-playbook.md)):** Reject band-aid patches (`?.` hacks, silent `if (!x) return`, empty `catch`, `waitForTimeout`, single-caller fixes ignoring siblings) before handing off to [`verify`](../../verify/SKILL.md).
- **Test Rigor ([`adversarial-testing.md`](../../test/references/adversarial-testing.md)):** Reject `.only`/`.skip`, mock-echo tests, copied production math, boundary-bypassing mocks, weak `toBeDefined()` checks, and missing failure probes.
- **READMEs & Links:** Keep affected `README.md` indexes and relative links valid with zero broken paths.

## 2. Layer Checks (Load Only If Touched)

- **API:** [`controllers-and-routes.md`](../../../../rules/typescript/api/controllers-and-routes.md), [`service-layer.md`](../../../../rules/typescript/api/service-layer.md), [`dto-and-serialization.md`](../../../../rules/typescript/api/dto-and-serialization.md), [`module-architecture.md`](../../../../rules/typescript/api/module-architecture.md), [`api-documentation.md`](../../../../rules/typescript/api/api-documentation.md). Keep controllers thin, isolate policy in services, whitelist DTOs, enforce `routes -> controllers -> services -> data`, and sync OpenAPI + `docs/api/`.
- **Database:** [`schema-db.md`](../../../../rules/typescript/database/schema-db.md), [`prisma-orm.md`](../../../../rules/typescript/database/prisma-orm.md), [`kysely-queries.md`](../../../../rules/typescript/database/kysely-queries.md), [`data-access-via-db.md`](../../../../rules/typescript/database/data-access-via-db.md), [`query-optimization-and-pagination.md`](../../../../rules/typescript/database/query-optimization-and-pagination.md). Use Prisma for CRUD (explicit `select`) and Kysely for complex queries (no `selectAll()`), single-engine transactions, ESR indexes, cursor pagination, and backward-compatible migrations.
- **Hooks & State:** [`custom-hooks.md`](../../../../rules/typescript/hooks/custom-hooks.md), [`query-hooks.md`](../../../../rules/typescript/hooks/query-hooks.md), [`mutation-hooks.md`](../../../../rules/typescript/hooks/mutation-hooks.md), [`zustand-store.md`](../../../../rules/typescript/hooks/zustand-store.md). Keep hooks focused, invalidate/roll back cache cleanly, and never mirror server state in client stores.
- **UI:** [`frontend.md`](../../../../rules/typescript/ui/frontend.md), [`code-organization.md`](../../../../rules/typescript/ui/code-organization.md), [`forms-and-validation.md`](../../../../rules/typescript/ui/forms-and-validation.md), [`dialogs-and-overlays.md`](../../../../rules/typescript/ui/dialogs-and-overlays.md), [`interaction-feedback.md`](../../../../rules/typescript/ui/interaction-feedback.md), [`testing-ui.md`](../../../../rules/typescript/ui/testing-ui.md). Enforce `DESIGN.md` tokens, focus rings, accessible states, and behavior-first tests.

## 3. Auto-Fix vs. Escalate

- **Auto-fix (`<= 3` cycles):** Fix bugs, validation gaps, type issues, dead code, naming, and local `refactor` splits, then re-run `test`, `typecheck`, and `format:check`.
- **Escalate (`⏸`):** Pause for `adr` / `context` when a fix requires a new library, breaking DB migration, or public contract change.
