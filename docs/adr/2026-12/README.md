---
title: "ADRs (2026-12)"
type: index
tags: [docs, adr, 2026-12]
---

# ADRs (2026-12)

Architecture Decision Records created in `2026-12`, grouped by Sunday-start week.

## Weekly Index

<!-- factory-index:start -->

| Week         | Entry                                                                                                                                                  | Summary                                                                                               |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `2026-12-13` | [`2026-12-13/ADR-0001-ui-ux-design-system-architecture.md`](2026-12-13/ADR-0001-ui-ux-design-system-architecture.md)                                   | Modular UI/UX Skill Architecture & DESIGN.md Enforcement Contract                                     |
| `2026-12-13` | [`2026-12-13/ADR-0002-workflow-grill-gates-and-agent-alignment.md`](2026-12-13/ADR-0002-workflow-grill-gates-and-agent-alignment.md)                   | Mandatory Grill Stop-Gates, Context State Tracking & Core Agent Alignment                             |
| `2026-12-13` | [`2026-12-13/ADR-0003-scripts-automation-and-cli-removal.md`](2026-12-13/ADR-0003-scripts-automation-and-cli-removal.md)                               | Remove app/ CLI Package in Favor of Zero-Build Native-TS Scripts & Daily Cron CI                      |
| `2026-12-13` | [`2026-12-13/ADR-0004-autonomous-post-plan-delivery-pipeline.md`](2026-12-13/ADR-0004-autonomous-post-plan-delivery-pipeline.md)                       | Autonomous Post-Plan Delivery Pipeline (execute -> test -> review -> ship)                            |
| `2026-12-13` | [`2026-12-13/ADR-0005-hybrid-prisma-kysely-database-rules.md`](2026-12-13/ADR-0005-hybrid-prisma-kysely-database-rules.md)                             | Hybrid Prisma ORM & Kysely Runtime Boundary with Dedicated Rules                                      |
| `2026-12-13` | [`2026-12-13/ADR-0006-dual-surface-api-documentation-standard.md`](2026-12-13/ADR-0006-dual-surface-api-documentation-standard.md)                     | Dual-Surface API Documentation Standard (OpenAPI/Scalar + Organized docs/api/)                        |
| `2026-12-13` | [`2026-12-13/ADR-0007-readme-index-graph-and-completeness-validation.md`](2026-12-13/ADR-0007-readme-index-graph-and-completeness-validation.md)       | Dynamic README Index Discovery, Link Validation & Completeness Enforcement                            |
| `2026-12-13` | [`2026-12-13/ADR-0008-deterministic-context-routing-and-graph-contracts.md`](2026-12-13/ADR-0008-deterministic-context-routing-and-graph-contracts.md) | Deterministic On-Demand Context Routing, Split Agent Consultation & Mechanical Gate Checks            |
| `2026-12-20` | [`2026-12-20/ADR-0009-branch-reuse-turborepo-packages-and-test-rigor.md`](2026-12-20/ADR-0009-branch-reuse-turborepo-packages-and-test-rigor.md)       | Active-Branch Context Reuse, Dedicated Turborepo Shared-Package Rule & Failure-Sensitivity Test Rigor |
| `2026-12-20` | [`2026-12-20/ADR-0010-visible-agent-sources-and-generated-skill-targets.md`](2026-12-20/ADR-0010-visible-agent-sources-and-generated-skill-targets.md) | Visible Agent Sources and Generated Skill Targets                                                     |
| `2026-12-20` | [`2026-12-20/ADR-0011-typed-layout-manifest-and-release-packaging.md`](2026-12-20/ADR-0011-typed-layout-manifest-and-release-packaging.md)             | Typed Layout Manifest and Release Packaging                                                           |
| `2026-12-20` | [`2026-12-20/ADR-0012-single-source-agents-and-graph-sync.md`](2026-12-20/ADR-0012-single-source-agents-and-graph-sync.md)                             | Single-Source Agents, Deduplicated Indexes, and Automated Graph Sync                                  |
| `2026-12-20` | [`2026-12-20/ADR-0013-context-map-archival-and-scoped-routing.md`](2026-12-20/ADR-0013-context-map-archival-and-scoped-routing.md)                     | Context Map Archival Lifecycle, Unified TS Rules, and Precision Routing                               |
| `2026-12-20` | [`2026-12-20/ADR-0014-pr-agent-and-zero-script-ship-ci-loop.md`](2026-12-20/ADR-0014-pr-agent-and-zero-script-ship-ci-loop.md)                         | Dedicated pr-agent and Zero-Script Automated PR/CI Verification Loop in ship                          |
| `2026-12-20` | [`2026-12-20/ADR-0015-ui-ux-external-source-routing-and-design-grill.md`](2026-12-20/ADR-0015-ui-ux-external-source-routing-and-design-grill.md)       | Hybrid External UI/UX Source Routing & Mandatory DESIGN.md Grill Contract                             |
| `2026-12-20` | [`2026-12-20/ADR-0016-ship-changelog-release-tagging-and-github-index.md`](2026-12-20/ADR-0016-ship-changelog-release-tagging-and-github-index.md)     | Two-Mode Ship Changelog & Opt-In Release Tagging + .github/AUTOMATION.md Index                        |
| `2026-12-20` | [`2026-12-20/ADR-0017-per-phase-atomic-commits-and-pre-pr-review-gate.md`](2026-12-20/ADR-0017-per-phase-atomic-commits-and-pre-pr-review-gate.md)     | Per-Phase Atomic Commits, Hook-Safe Phase Slicing & Pre-PR Review Gate                                |
| `2026-12-27` | [`2026-12-27/ADR-0018-two-checkpoint-automated-loop-and-hardened-gates.md`](2026-12-27/ADR-0018-two-checkpoint-automated-loop-and-hardened-gates.md)   | Two-Checkpoint Automated Loop, Hardened Gates & Host Pre-Ship Parity                                  |
| `2026-12-27` | [`2026-12-27/ADR-0019-strict-rule-enforcement-and-hybrid-eval-runner.md`](2026-12-27/ADR-0019-strict-rule-enforcement-and-hybrid-eval-runner.md)       | Three-Layer Rule Enforcement & Hybrid Executable Eval Runner                                          |
| `2026-12-27` | [`2026-12-27/ADR-0020-verify-stage-root-cause-protocol-and-prod-checks.md`](2026-12-27/ADR-0020-verify-stage-root-cause-protocol-and-prod-checks.md)   | Runtime Verify Stage, Root-Cause Protocol & Anti-Patch Static Checks                                  |
| `2026-12-27` | [`2026-12-27/ADR-0021-production-skill-standards-and-quality-gates.md`](2026-12-27/ADR-0021-production-skill-standards-and-quality-gates.md)           | Production Skill Authoring Standard and Mechanical Quality Gates                                      |
| `2026-12-27` | [`2026-12-27/ADR-0022-playbooks-architecture-and-quality-gates.md`](2026-12-27/ADR-0022-playbooks-architecture-and-quality-gates.md)                   | Top-Level Playbooks Layer, Triad Contract, and Anti-Bloat Gates                                       |
| `2026-12-27` | [`2026-12-27/ADR-0023-time-grouped-docs-and-synced-maps.md`](2026-12-27/ADR-0023-time-grouped-docs-and-synced-maps.md)                                 | Time-Grouped Docs Hierarchy (Month/Sunday-Week) and Synced Maps                                       |

<!-- factory-index:end -->

## Connected To

- **Parent Hub:** [`docs/adr/README.md`](../README.md)
- **Active Map:** [`CONTEXT-MAP.md`](../../context/CONTEXT-MAP.md)
