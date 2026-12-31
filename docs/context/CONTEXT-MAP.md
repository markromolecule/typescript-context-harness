---
title: Context Map
type: context-map
updated: 2026-12-31
---

# Context Map

> **Token Budget:** Active-only pointer map (target <= 60 lines). Shipped contexts live in [`ARCHIVE.md`](./ARCHIVE.md); accepted historical ADRs live in [`docs/adr/README.md`](../adr/README.md).

## Active Feature Contexts

| Feature             | Status  | Context Brief                                                     | ADRs                                                                                  | Task Plan                                                                  | Task Branch                  | Owner Agent |
| ------------------- | ------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ---------------------------- | ----------- |
| `time-grouped-docs` | `ready` | [`CONTEXT.md`](./2026-12/2026-12-27/time-grouped-docs/CONTEXT.md) | [`ADR-0023`](../adr/2026-12/2026-12-27/ADR-0023-time-grouped-docs-and-synced-maps.md) | [`024/TASK.md`](../tasks/2026-12/2026-12-27/024-time-grouped-docs/TASK.md) | `feat/024-time-grouped-docs` | `pm-agent`  |

## Active & Pending ADRs

| ID         | Decision                                                        | Status     | ADR                                                                                                                        | Related Feature     |
| ---------- | --------------------------------------------------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| `ADR-0023` | Time-Grouped Docs Hierarchy (Month/Sunday-Week) and Synced Maps | `accepted` | [`ADR-0023-time-grouped-docs-and-synced-maps.md`](../adr/2026-12/2026-12-27/ADR-0023-time-grouped-docs-and-synced-maps.md) | `time-grouped-docs` |

## Key Codebase Pointers

| Boundary / Module  | Path                                                                | Why It Matters                                                             |
| ------------------ | ------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Playbooks          | `playbooks/`                                                        | Scenario runbooks (`what/sequence`, `<= 80` lines, `ADR-0022`).            |
| Rules & Principles | `rules/typescript/`, `principles/`                                  | Unified TS rules + canonical principles synced by `sync-indexes.ts`.       |
| Agents & Skills    | `agents/*/AGENT.md`, `skills/`                                      | Single-source agents and `<= 80`-line / `<= 450`-word skills (`ADR-0021`). |
| Routing & Gates    | `scripts/lib/routing/`, `scripts/lib/gates/`, `scripts/doc-path.ts` | Deterministic context routing, Sunday-week doc paths, and workflow gates.  |
| Validators & Sync  | `scripts/lib/validators/`, `scripts/lib/sync/`, `schemas/`          | Strict JSON Schema, 1-to-1 doc traceability, archival, and host bootstrap. |
