---
title: Context Map
type: context-map
updated: YYYY-MM-DD
---

# Context Map

> **Token Budget:** Active-only pointer index (target <= 60 lines). Move shipped contexts to [`ARCHIVE.md`](./ARCHIVE.md); accepted historical ADRs live in [`docs/adr/README.md`](../adr/README.md).

## Active Feature Contexts

| Feature     | Status  | Context Brief                                           | ADRs                                                              | Task Plan                                                                               | Task Branch           | Owner Agent |
| ----------- | ------- | ------------------------------------------------------- | ----------------------------------------------------------------- | --------------------------------------------------------------------------------------- | --------------------- | ----------- |
| `<feature>` | `draft` | [`CONTEXT.md`](./YYYY-MM/<sunday>/<feature>/CONTEXT.md) | [`ADR-0001`](../adr/YYYY-MM/<sunday>/ADR-0001-<slug>.md) (or `-`) | [`<task#>/TASK.md`](../tasks/YYYY-MM/<sunday>/<task#>-<feature>/TASK.md) (once planned) | `feat/<task#>-<slug>` | `pm-agent`  |

## Active & Pending ADRs

| ID         | Decision                 | Status     | ADR                                                                | Related Feature |
| ---------- | ------------------------ | ---------- | ------------------------------------------------------------------ | --------------- |
| `ADR-0001` | `<short decision title>` | `accepted` | [`ADR-0001-<slug>.md`](../adr/YYYY-MM/<sunday>/ADR-0001-<slug>.md) | `<feature>`     |

## Key Codebase Pointers

| Boundary / Module | Path                     | Why It Matters     |
| ----------------- | ------------------------ | ------------------ |
| `<module>`        | `src/modules/<feature>/` | `<1-line summary>` |
