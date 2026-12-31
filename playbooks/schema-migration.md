---
name: schema-migration
title: "Schema Migration Playbook"
description: "Sequence safe Prisma and Kysely schema changes with additive migrations, index audits, isolated DB tests, and rollback steps."
owner: agents/db-agent/AGENT.md
layers: [database]
principles:
  - principles/single-responsibility.md
  - principles/dependency-inversion.md
  - principles/kiss.md
skills:
  - skills/productivity/context/SKILL.md
  - skills/productivity/adr/SKILL.md
  - skills/productivity/plan/SKILL.md
  - skills/productivity/execute/SKILL.md
  - skills/engineering/test/SKILL.md
  - skills/engineering/verify/SKILL.md
  - skills/productivity/ship/SKILL.md
rules:
  - rules/typescript/database/schema-db.md
  - rules/typescript/database/prisma-orm.md
  - rules/typescript/database/kysely-queries.md
  - rules/typescript/database/testing-data-access-layer.md
tags: [playbooks, database, migration, prisma, kysely]
---

# Schema Migration Playbook

Sequence database schema and data changes so production stays online and rollback paths remain valid.

## Trigger & Scope

- **Use when:** Adding tables, columns, constraints, indexes, or backfills across Prisma and Kysely layers.
- **Owner:** [`db-agent`](../agents/db-agent/AGENT.md).
- **Why / Judgement:** [`single-responsibility.md`](../principles/single-responsibility.md), [`dependency-inversion.md`](../principles/dependency-inversion.md), [`kiss.md`](../principles/kiss.md).
- **Rules:** [`schema-db.md`](../rules/typescript/database/schema-db.md), [`prisma-orm.md`](../rules/typescript/database/prisma-orm.md), [`kysely-queries.md`](../rules/typescript/database/kysely-queries.md), [`testing-data-access-layer.md`](../rules/typescript/database/testing-data-access-layer.md).

## Sequence

1. **Map affected queries and data volume:** Run [`context`](../skills/productivity/context/SKILL.md) to list touched models, indexes, and tenant predicates.
2. **Record irreversible forks:** Run [`adr`](../skills/productivity/adr/SKILL.md) if changing primary keys, sharding, or dropping live columns.
3. **Plan expand-and-contract phases:** Run [`plan`](../skills/productivity/plan/SKILL.md) to split additive schema changes, backfills, and destructive cleanup into separate safe phases.
4. **Apply schema and DAL updates:** Run [`execute`](../skills/productivity/execute/SKILL.md) to generate migrations, regenerate Prisma/Kysely types, and update repositories.
5. **Test against real DB:** Run [`test`](../skills/engineering/test/SKILL.md) on isolated database fixtures covering constraints, rollback, and tenant isolation.
6. **Verify and ship:** Run [`verify`](../skills/engineering/verify/SKILL.md) on affected API routes and [`ship`](../skills/productivity/ship/SKILL.md) once checks pass.

## Exit & Recovery

- **Done when:** Migrations apply cleanly on a fresh database, generated types match queries, and rollback steps are verified.
- **Recovery:** Never run destructive drops before readers stop using the old column. Revert to the prior migration tag if backfill verification fails.
