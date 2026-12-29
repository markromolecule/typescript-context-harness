---
name: kysely-queries
description: Use Kysely with generated prisma-kysely types for complex SQL queries, dynamic filters, CTEs, aggregations, high-volume pagination, and bulk mutations.
scope: Complex SQL query builders, reporting/analytics queries, dynamic filter pipelines, CTEs, aggregations, and bulk Kysely mutations.
appliesTo:
  [
    "**/src/**/db/**/*.ts",
    "**/packages/db/**/*.ts",
    "**/db/**/*.ts",
    "**/src/**/repositories/**/*.ts",
    "**/*.repository.ts",
    "**/*.query.ts",
  ]
layers: ["database", "data"]
principles:
  [
    "principles/single-responsibility.md",
    "principles/interface-segregation.md",
    "principles/dependency-inversion.md",
    "principles/law-of-demeter-tell-dont-ask.md",
  ]
alwaysApply: false
---

# Kysely Complex Queries

## When to Use Kysely

- Use **Kysely** for multi-table joins, dynamic filters, CTEs, window functions, facet aggregations, high-volume keyset pagination, and bulk writes.
- Stay on [`prisma-orm.md`](./prisma-orm.md) for single-entity CRUD, unique lookups, and routine writes. Skip Kysely boilerplate when Prisma is simpler.

## Type Safety & Query Construction

- Use the shared `DB` type generated from `schema.prisma` via `prisma-kysely` (see `schema-db.md`); never hand-edit generated types or bypass them with `any`.
- Accept an injected `Kysely<DB>` or `Transaction<DB>` handle explicitly so complex queries compose cleanly inside transactions and isolated tests.
- Select explicit columns (`select(['users.id', 'users.email'])`); strictly prohibit `selectAll()` across tables or joins.
- Keep every dynamic filter parameterized through Kysely's query builder (`$if`, `eb`); never interpolate raw user strings into `sql.raw`.

## Pagination, Indexing & Transactions

- Follow [`query-optimization-and-pagination.md`](./query-optimization-and-pagination.md) for `limit + 1` cursor/keyset pagination, bounded limits, ESR composite indexes, and decoupled facet counts.
- Keep atomic complex or bulk writes inside one `db.transaction().execute(...)` handle. Never split one atomic invariant across Kysely and Prisma connections.
- Inspect `EXPLAIN ANALYZE` on multi-join, reporting, and paginated queries to confirm index seeks over sequential scans.

## Governing Principles

- [Single Responsibility Principle](../../../principles/single-responsibility.md): Use Kysely for complex SQL, reporting, and bulk writes while keeping standard CRUD in Prisma.
- [Interface Segregation Principle](../../../principles/interface-segregation.md): Select explicit columns with `select([...])` and ban `selectAll()` so callers never couple to unused fields.
- [Dependency Inversion Principle](../../../principles/dependency-inversion.md): Accept `Kysely<DB>` or `Transaction<DB>` handles explicitly instead of hidden globals.
- [Law of Demeter and Tell, Don't Ask](../../../principles/law-of-demeter-tell-dont-ask.md): Use Kysely fluent query chains (fluent-pipeline exception) while returning domain shapes instead of raw internals.
