---
name: api-documentation
description: Document every HTTP/RPC endpoint in interactive OpenAPI 3.1 specs (Scalar or Swagger) derived from validation schemas and keep domain-grouped docs/api/ Markdown synchronized.
scope: API route declarations, controllers, OpenAPI registrations, Scalar/Swagger setup, and docs/api/ endpoint documentation.
appliesTo:
  [
    "**/*.routes.ts",
    "**/*.controller.ts",
    "**/*.schema.ts",
    "**/app/api/**/*.ts",
    "**/pages/api/**/*.ts",
    "**/docs/api/**/*.md",
  ]
layers: ["controllers", "documentation"]
principles:
  ["principles/single-responsibility.md", "principles/interface-segregation.md"]
alwaysApply: false
---

# API Documentation

## Interactive Contract (OpenAPI 3.1 via Scalar or Swagger)

- Register every public and internal HTTP endpoint in the project's **OpenAPI 3.1** specification exposed via **Scalar** (preferred) or **Swagger UI**.
- Derive request params, query, headers, body, and response schemas from the route handler's runtime validation schema (`runtime-validation.md`, `dto-and-serialization.md`). Never hand-maintain duplicate JSON schemas.
- Include accurate operation metadata: summary, domain tag, auth/security scheme, success status codes, and expected domain error responses (`400`, `401`, `403`, `404`, `409`, `429`).

## Scalable Markdown Layout (`docs/api/`)

- Keep human- and AI-agent-readable endpoint guides organized under `docs/api/` by domain folder so documentation scales cleanly across modules:
  ```text
  docs/api/
  ├── README.md                  # Domain index + link to live Scalar/Swagger UI & OpenAPI JSON
  └── <domain>/                  # e.g., auth/, users/, billing/
      └── <resource>.md          # Auth/RBAC, business rules, idempotency, error recovery & examples
  ```
- Let **OpenAPI / Scalar** own exact field schemas. Keep domain behavior, auth/RBAC rules, idempotency, rate limits, error recovery, and `curl`/TypeScript examples in `docs/api/<domain>/<resource>.md` (from `templates/FEATURE-DOC.md`).
- Update both OpenAPI metadata and the matching `docs/api/` files (including `docs/api/README.md` when adding a new domain/resource) in the **same commit/PR** as the endpoint change.

## Verification

- Confirm the OpenAPI document compiles/validates cleanly and renders in Scalar or Swagger UI without broken `$ref`s.
- Verify during `review` and `ship` that every added, modified, or removed endpoint is reflected in both OpenAPI registration and `docs/api/`.

## Governing Principles

- [Single Responsibility Principle](../../../principles/single-responsibility.md): Keep payload schemas in code-derived OpenAPI specs; keep domain workflows, auth policy, and examples in `docs/api/`.
- [Interface Segregation Principle](../../../principles/interface-segregation.md): Group `docs/api/` by domain and resource so consumers and agents load only the docs they need.
