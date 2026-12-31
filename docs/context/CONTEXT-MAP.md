---
title: Context Map
type: context-map
updated: 2026-12-31
---

# Context Map

> **Token Budget:** Pointer index only (target ≤ 60 lines). Completed/archived contexts live in [`ARCHIVE.md`](./ARCHIVE.md).

## Active Feature Contexts

| Feature             | Status  | Context Brief                                             | Task Plan                                                      | Task Branch                  | Owner Agent       |
| ------------------- | ------- | --------------------------------------------------------- | -------------------------------------------------------------- | ---------------------------- | ----------------- |
| `time-grouped-docs` | `ready` | [`CONTEXT.md`](./time-grouped-docs-2026-12-31/CONTEXT.md) | [`TASK.md`](../tasks/024-time-grouped-docs-2026-12-31/TASK.md) | `feat/024-time-grouped-docs` | `architect-agent` |

## Architecture Decision Records (`docs/adr/`)

| ID         | Decision                                                                                   | Status       | ADR                                                                                                                                     | Related Feature                             |
| ---------- | ------------------------------------------------------------------------------------------ | ------------ | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `ADR-0001` | Modular UI/UX Skill Architecture & `DESIGN.md` Enforcement                                 | `superseded` | [`ADR-0001-ui-ux-design-system-architecture.md`](../adr/ADR-0001-ui-ux-design-system-architecture.md)                                   | `ui-ux-agent-design-system`                 |
| `ADR-0002` | Mandatory Grill Stop-Gates, Context State Tracking & Core Agent Alignment                  | `accepted`   | [`ADR-0002-workflow-grill-gates-and-agent-alignment.md`](../adr/ADR-0002-workflow-grill-gates-and-agent-alignment.md)                   | `grill-context-agent-alignment`             |
| `ADR-0003` | Remove `app/` CLI Package for Zero-Build Native-TS `scripts/` & Daily CI                   | `accepted`   | [`ADR-0003-scripts-automation-and-cli-removal.md`](../adr/ADR-0003-scripts-automation-and-cli-removal.md)                               | `cli-cleanup-and-script-automation`         |
| `ADR-0004` | Autonomous Post-Plan Delivery Pipeline (`execute -> test -> review -> ship`)               | `accepted`   | [`ADR-0004-autonomous-post-plan-delivery-pipeline.md`](../adr/ADR-0004-autonomous-post-plan-delivery-pipeline.md)                       | `autonomous-delivery-pipeline`              |
| `ADR-0005` | Hybrid Prisma ORM & Kysely Runtime Boundary with Dedicated Rules                           | `accepted`   | [`ADR-0005-hybrid-prisma-kysely-database-rules.md`](../adr/ADR-0005-hybrid-prisma-kysely-database-rules.md)                             | `db-devops-agents-and-api-docs`             |
| `ADR-0006` | Dual-Surface API Documentation Standard (OpenAPI/Scalar + `docs/api/`)                     | `accepted`   | [`ADR-0006-dual-surface-api-documentation-standard.md`](../adr/ADR-0006-dual-surface-api-documentation-standard.md)                     | `db-devops-agents-and-api-docs`             |
| `ADR-0007` | Dynamic README Index Discovery, Link Validation & Completeness Enforcement                 | `accepted`   | [`ADR-0007-readme-index-graph-and-completeness-validation.md`](../adr/ADR-0007-readme-index-graph-and-completeness-validation.md)       | `readme-cross-links-and-submodule-guides`   |
| `ADR-0008` | Deterministic On-Demand Context Routing, Split Agent Consultation & Mechanical Gate Checks | `accepted`   | [`ADR-0008-deterministic-context-routing-and-graph-contracts.md`](../adr/ADR-0008-deterministic-context-routing-and-graph-contracts.md) | `deterministic-routing-and-graph-hardening` |
| `ADR-0009` | Active-Branch Context Reuse, Turborepo `@packages` Rule & Failure-Sensitivity Test Rigor   | `accepted`   | [`ADR-0009-branch-reuse-turborepo-packages-and-test-rigor.md`](../adr/ADR-0009-branch-reuse-turborepo-packages-and-test-rigor.md)       | `context-reuse-turborepo-and-test-rigor`    |
| `ADR-0010` | Visible Agent Sources and Generated Skill Targets                                          | `accepted`   | [`ADR-0010-visible-agent-sources-and-generated-skill-targets.md`](../adr/ADR-0010-visible-agent-sources-and-generated-skill-targets.md) | `visible-content-layout-and-automation`     |
| `ADR-0011` | Typed Layout Manifest and Release Packaging                                                | `accepted`   | [`ADR-0011-typed-layout-manifest-and-release-packaging.md`](../adr/ADR-0011-typed-layout-manifest-and-release-packaging.md)             | `visible-content-layout-and-automation`     |
| `ADR-0012` | Single-Source Agents, Deduplicated Indexes, and Automated Graph Sync                       | `accepted`   | [`ADR-0012-single-source-agents-and-graph-sync.md`](../adr/ADR-0012-single-source-agents-and-graph-sync.md)                             | `factory-hardening-and-ts-standards`        |
| `ADR-0013` | Context Map Archival Lifecycle, Unified TS Rules, and Precision Routing                    | `accepted`   | [`ADR-0013-context-map-archival-and-scoped-routing.md`](../adr/ADR-0013-context-map-archival-and-scoped-routing.md)                     | `factory-hardening-and-ts-standards`        |
| `ADR-0014` | Dedicated `pr-agent` and Zero-Script Automated PR/CI Verification Loop in `ship`           | `accepted`   | [`ADR-0014-pr-agent-and-zero-script-ship-ci-loop.md`](../adr/ADR-0014-pr-agent-and-zero-script-ship-ci-loop.md)                         | `agent-driven-ship-workflow`                |
| `ADR-0015` | Hybrid External UI/UX Source Routing & Mandatory `DESIGN.md` Grill Contract                | `accepted`   | [`ADR-0015-ui-ux-external-source-routing-and-design-grill.md`](../adr/ADR-0015-ui-ux-external-source-routing-and-design-grill.md)       | `ui-ux-skill-and-design-template`           |
| `ADR-0016` | Two-Mode `/ship` Changelog & Opt-In Release Tagging + `.github/AUTOMATION.md` Index        | `accepted`   | [`ADR-0016-ship-changelog-release-tagging-and-github-index.md`](../adr/ADR-0016-ship-changelog-release-tagging-and-github-index.md)     | `ship-changelog-release-and-readme-fix`     |
| `ADR-0017` | Per-Phase Atomic Commits, Hook-Safe Phase Slicing & Pre-PR Review Gate                     | `accepted`   | [`ADR-0017-per-phase-atomic-commits-and-pre-pr-review-gate.md`](../adr/ADR-0017-per-phase-atomic-commits-and-pre-pr-review-gate.md)     | `per-phase-atomic-commits`                  |
| `ADR-0018` | Two-Checkpoint Automated Loop, Hardened Gates & Host Pre-Ship Parity                       | `accepted`   | [`ADR-0018-two-checkpoint-automated-loop-and-hardened-gates.md`](../adr/ADR-0018-two-checkpoint-automated-loop-and-hardened-gates.md)   | `harness-hardening-and-automated-loop`      |
| `ADR-0019` | Three-Layer Rule Enforcement & Hybrid Executable Eval Runner                               | `accepted`   | [`ADR-0019-strict-rule-enforcement-and-hybrid-eval-runner.md`](../adr/ADR-0019-strict-rule-enforcement-and-hybrid-eval-runner.md)       | `harness-hardening-and-automated-loop`      |
| `ADR-0020` | Runtime Verify Stage, Root-Cause Protocol & Anti-Patch Static Checks                       | `accepted`   | [`ADR-0020-verify-stage-root-cause-protocol-and-prod-checks.md`](../adr/ADR-0020-verify-stage-root-cause-protocol-and-prod-checks.md)   | `verify-skill-and-root-cause-rigor`         |
| `ADR-0021` | Production Skill Authoring Standard and Mechanical Quality Gates                           | `accepted`   | [`ADR-0021-production-skill-standards-and-quality-gates.md`](../adr/ADR-0021-production-skill-standards-and-quality-gates.md)           | `production-skill-standards-and-unslop`     |
| `ADR-0022` | Top-Level Playbooks Layer, Triad Contract, and Anti-Bloat Gates                            | `accepted`   | [`ADR-0022-playbooks-architecture-and-quality-gates.md`](../adr/ADR-0022-playbooks-architecture-and-quality-gates.md)                   | `playbooks-architecture`                    |
| `ADR-0023` | Time-Grouped Docs Hierarchy (Month/Sunday-Week) and Synced Maps                            | `accepted`   | [`ADR-0023-time-grouped-docs-and-synced-maps.md`](../adr/ADR-0023-time-grouped-docs-and-synced-maps.md)                                 | `time-grouped-docs`                         |

## Key Codebase Pointers

| Boundary / Module  | Path                                                       | Why It Matters                                                               |
| ------------------ | ---------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Rules & Principles | `rules/typescript/`, `principles/`                         | Unified TS rules + canonical principles synced by `sync-indexes.ts`.         |
| Agents & Skills    | `agents/*/AGENT.md`, `skills/`                             | Single-source agents and <= 80-line / <= 450-word skills (`ADR-0021`).       |
| Routing & Gates    | `scripts/lib/routing/`, `scripts/lib/gates/`               | Deterministic context routing and `pre-plan`/`pre-execute`/`pre-ship` gates. |
| Validators & Sync  | `scripts/lib/validators/`, `scripts/lib/sync/`, `schemas/` | Strict JSON Schema, graph integrity, archival, and host bootstrap.           |
