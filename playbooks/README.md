---
title: Playbooks Index
type: index
tags: [playbooks, sequence, workflow, context-engineering]
---

# Playbooks (`playbooks/`)

Scenario runbooks defining **what to do and in what sequence** (`ADR-0022`). Each playbook stays at or under 80 lines and 450 words, passes built-in plain-writing checks, and links governing [`principles/`](../principles/README.md) (why/judgement) and [`skills/`](../skills/README.md) (how/execution).

## Playbook Catalog

<!-- factory-index:start -->

| Entry                                                    | Summary                                                                                                                                     |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| [`bugfix-and-incident.md`](bugfix-and-incident.md)       | Sequence bug reproduction, root-cause diagnosis, sibling caller fixes, regression tests, runtime verification, and safe PR shipping.        |
| [`feature-delivery.md`](feature-delivery.md)             | Sequence end-to-end feature work from discovery through Checkpoint 1, atomic phases, verification, and Merge-Ready PR.                      |
| [`refactor-and-hardening.md`](refactor-and-hardening.md) | Sequence contract-preserving modularization, static TypeScript rule audits, and regression verification without changing external behavior. |
| [`schema-migration.md`](schema-migration.md)             | Sequence safe Prisma and Kysely schema changes with additive migrations, index audits, isolated DB tests, and rollback steps.               |

<!-- factory-index:end -->

## Connected To

- **Root Index:** [Repository Overview](../README.md)
- **Why / Judgement:** [`principles/`](../principles/README.md)
- **How / Execution:** [`skills/`](../skills/README.md) and [`agents/`](../agents/README.md)
- **Schema & Validation:** [`schemas/playbook.schema.json`](../schemas/playbook.schema.json) and [`playbook-integrity.ts`](../scripts/lib/validators/playbook-integrity.ts)
