---
name: runtime-validation
description: Mandate runtime validation at all I/O boundaries, infer TypeScript types directly from schemas, and handle parsing errors safely.
scope: Request inputs, route handlers, API client responses, environment variables, webhooks, and local storage.
appliesTo: ["**/*.ts", "**/*.tsx"]
layers: ["controllers", "services", "io", "adapters"]
principles:
  [
    "principles/kiss.md",
    "principles/law-of-demeter-tell-dont-ask.md",
    "principles/single-responsibility.md",
  ]
alwaysApply: true
---

# Runtime Validation and Boundaries

## Zero-trust at system boundaries

- Treat all external data as untrusted: HTTP bodies, route params, query strings, headers, env vars, raw DB outputs, webhooks, and browser storage.
- Parse boundary data using a schema validation library (e.g. Zod, Valibot, or ArkType) before passing the payload into domain services or business logic.

## Single source of truth

- Derive TypeScript types directly from runtime schemas (`export type CreateUserDto = z.infer<typeof CreateUserSchema>`) instead of maintaining duplicate interfaces that drift.

## Safe parsing and structured issues

- Default to safe parsing (`schema.safeParse(data)`) to prevent unhandled runtime exceptions during input validation.
- Convert schema parsing errors into structured, user-actionable problem responses (e.g. RFC 7807 problem details or standard validation error payloads) indicating the invalid field path and rule violation.
- Do not expose sensitive internal error stacks or internal database schema details in client-facing validation errors.

## Transformations and sanitization

- Normalize input at the boundary with schema transforms (`.transform()`, `.trim()`, `.toLowerCase()`, coercion) before domain code reads it.
- Parse query/header values with explicit accepted representations and bounds. Do not use generic Boolean coercion for textual flags: the string "false" is truthy. Test false, zero, empty, missing, repeated, and malformed input where applicable.

## Governing Principles

- [Keep It Simple, Stupid (KISS)](../../../principles/kiss.md): Derive TypeScript types from declarative runtime schemas instead of parallel interfaces or custom validators.
- [Law of Demeter and Tell, Don't Ask](../../../principles/law-of-demeter-tell-dont-ask.md): Use the input-validation exception to parse nested boundary payloads before passing normalized data to domain code.
- [Single Responsibility Principle](../../../principles/single-responsibility.md): Keep parsing, sanitization, and error formatting at the I/O boundary so domain code uses typed models.
