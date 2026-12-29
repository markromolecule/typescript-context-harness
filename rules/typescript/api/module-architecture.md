---
name: module-architecture
description: Organize backend capabilities as operation-first modules with explicit transport, policy, and persistence boundaries.
scope: Backend modules, DTOs, routes, controllers, services, data access, and their tests.
appliesTo: ["**/src/modules/**/*.ts", "**/src/features/**/*.ts"]
layers: ["controllers", "services", "data"]
principles:
  [
    "principles/single-responsibility.md",
    "principles/dependency-inversion.md",
    "principles/law-of-demeter-tell-dont-ask.md",
    "principles/kiss.md",
  ]
alwaysApply: false
---

# Backend Module Architecture

## Required shape

Organize each backend capability under `src/modules/<feature>/`. The default groups each use case in an operation folder. An established host may retain layer-based folders while preserving the same responsibility and public-contract boundaries.

### Default layout: operation-first

For a new capability, group the artifacts of each use case in an operation subfolder:

```text
src/modules/<feature>/
├── index.ts                          # Public contract for cross-module imports
├── <feature>.data.ts                 # Only mechanics shared by multiple operations
└── <operation>/                      # E.g., create-order/, get-order/
    ├── <operation>.schema.ts
    ├── <operation>.types.ts
    ├── <operation>.controller.ts     # E.g., create-<operation>.controller.ts
    ├── <operation>.service.ts        # E.g., create-<operation>.service.ts
    ├── <operation>.data.ts
    ├── <operation>.mapper.ts
    └── <operation>.test.ts
```

### Layer-based alternative

Layer-based folders remain allowed for an established host convention. Keep transport, policy, persistence, and DTO responsibilities explicit; do not add placeholder files or migrate a host solely to match this example:

```text
src/modules/<feature>/
├── index.ts                          # Public contract for cross-module imports
├── <feature>.routes.ts               # Route composition and middleware
├── controllers/                      # HTTP/transport input validation & response mapping
│   ├── create-<operation>.controller.ts
│   ├── update-<operation>.controller.ts
│   ├── get-<operation>.controller.ts
│   └── delete-<operation>.controller.ts
├── services/                         # Business policy, orchestration, transactions
│   ├── create-<operation>.service.ts
│   ├── update-<operation>.service.ts
│   └── get-<operation>.service.ts
├── data/                             # Persistence & database queries
│   ├── <feature>.data.ts             # Mechanics shared by multiple operations
│   ├── create-<operation>.data.ts
│   └── get-<operation>.data.ts
└── dto/                              # Schemas, types, and serialization mappers
    ├── create-<operation>.dto.ts
    ├── <operation>.schema.ts
    └── <operation>.types.ts
```

Add only files with a real responsibility; never create empty placeholders. Keep only shared concerns at the feature root. `src/features/<feature>/` follows the same shape when a host already uses it.

- Expose cross-module behavior through the feature `index.ts`; do not use deep imports or sideways operation imports.
- **Monorepo / Turborepo workspaces:** `src/` refers to each app or package source root (e.g., `apps/api/src/modules/`, `packages/db/src/`). Follow [`monorepo-turborepo.md`](../common/monorepo-turborepo.md) for shared `packages/*` contracts and one-way workspace DAG boundaries.

## Dependency direction

`routes → controllers → services → data`

- Routes compose middleware and map paths to controllers.
- Controllers validate transport input, invoke one use case, and map results or typed errors to HTTP.
- Services own business policy, orchestration, authorization-sensitive decisions, transactions, and side-effect ordering.
- Data functions own persistence or remote-source mechanics and return domain-oriented values.
- DTO schemas are the single input-validation source at the transport boundary. Do not use DTOs as database models.
- A lower layer must not import a higher layer, and one module must use another module through an explicit public contract rather than its internals.

Use `dto-and-serialization.md` for the operation's request-to-domain and response mapping contract. It complements this module boundary without duplicating runtime validation or controller response-safety rules.
Use `testing.md` for operation-boundary test ownership and `testing-data-access-layer.md` for database and network adapter test mechanics.

## Naming

- Give operation files a role suffix such as `.types.ts`, `.errors.ts`, `.mapper.ts`, `.schema.ts`, `.policy.ts`, `.events.ts`, `.controller.ts`, `.service.ts`, `.data.ts`, `.routes.ts`, or the host test suffix.
- Name a single-record operation with a singular feature: `delete-sample.service.ts`. Name a genuinely multi-record operation with a plural feature: `delete-samples.service.ts`.
- Use action-first filenames and exported symbols, such as `updateSampleService` and `deleteSamplesController`.
- Do not use generic filenames such as `handler.ts`, `helpers.ts`, or `manager.ts` inside a feature module.

## Verification

Unit-test services with fake data dependencies, test controllers for validation and response mapping, and test data functions at real boundaries. Add a route integration test for auth and middleware composition.

## Governing Principles

- [Single Responsibility Principle](../../../principles/single-responsibility.md): Partition routes, controllers, services, data access, and DTOs by boundary without empty placeholder layers.
- [Dependency Inversion Principle](../../../principles/dependency-inversion.md): Keep strict downward imports (`routes → controllers → services → data`) and isolate cross-module calls behind public contracts.
- [Law of Demeter and Tell, Don't Ask](../../../principles/law-of-demeter-tell-dont-ask.md): Consume other modules only through their public `index.ts` contract; ban deep or sideways imports.
- [Keep It Simple, Stupid (KISS)](../../../principles/kiss.md): Create only files with a real responsibility and keep established layer layouts instead of adding ceremony.
