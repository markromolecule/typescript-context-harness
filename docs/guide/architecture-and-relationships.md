# Architecture & Component Relationships

Every folder in `typescript-context-factory` plays one clear role and is explicitly connected to its neighbors. Rather than loose documentation, the repository forms a **validated knowledge graph**.

> **Navigation:** [Guides Hub (`README.md`)](./README.md) · [Submodule Setup](./submodule-setup.md) · [Workflow Guide](./workflow-guide.md) · [Maintenance](./maintenance.md)

---

## 1. How Everything Connects

```text
                    ┌──────────────────────┐
                    │     schemas/ (8)     │  Draft 2020-12 JSON Schemas
                    └──────────┬───────────┘
                               │ validates frontmatter & fixtures
                               ▼
 ┌───────────────────┐  links  ┌─────────────────┐  bi-link  ┌──────────────────────┐
 │  playbooks/ (4)   │────────►│ principles/ (8) │◄─────────►│ rules/ (global + TS) │
 │  (what/sequence)  │         │ (why/judgement) │           └──────────┬───────────┘
 └─────────┬─────────┘         └─────────────────┘                      │ enforces
           │ sequences                                                  ▼
           ▼                   ┌─────────────────┐  bi-link  ┌──────────────────────┐        ┌───────────────────┐
           └──────────────────►│  agents/ (6)    │◄─────────►│    skills/ (12)      │───────►│  templates/ (10)  │
                               └────────┬────────┘           │   (how/execution)    │ uses   └─────────┬─────────┘
                                        │ evaluated by       └──────────┬───────────┘                  │ scaffolds
                                        ▼                               │ exported via sync-skills.ts  ▼
                               ┌─────────────────┐                      ▼                    ┌───────────────────┐
                               │   evals/ (2)    │           Host AI Clients                 │     docs/         │
                               └─────────────────┘           (.claude/, .agents/,            │  guide/ · adr/    │
                                                              .cursor/, .gemini/)            │  context/ · tasks/│
                                                                                             └─────────┬─────────┘
                                                   ┌──────────────────────┐                            │
                                                   │  scripts/ & .github/ │◄───────────────────────────┘
                                                   └──────────────────────┘  validate:strict · check:staleness · CI
```

---

## 2. Directory Relationship Matrix

| Directory     | Index README                                           | Role                                                                                                       | Connects Directly To                                                                                      |
| ------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `playbooks/`  | [`playbooks/README.md`](../../playbooks/README.md)     | 4 scenario runbooks defining what/sequence (`ADR-0022`)                                                    | `principles/`, `skills/`, `rules/`, `agents/`, `schemas/playbook.schema.json`, `resolve-context.ts`       |
| `principles/` | [`principles/README.md`](../../principles/README.md)   | 8 canonical architecture principles (SOLID, KISS, LoD, Composition)                                        | `playbooks/`, `rules/typescript/` (bidirectional), `schemas/principles.schema.json`, `check-staleness.ts` |
| `rules/`      | [`rules/README.md`](../../rules/README.md)             | Global workflow rules + 5 TypeScript domains (`api`, `common`, `database`, `hooks`, `ui`)                  | `principles/` (bidirectional), `agents/`, `skills/`, `schemas/{global,typescript}-rule.schema.json`       |
| `agents/`     | [`agents/README.md`](../../agents/README.md)           | 6 single-source specialized agent specs (`AGENT.md`, `ADR-0012`, `ADR-0014`)                               | `skills/` (bidirectional), `rules/`, `evals/`, `schemas/agent.schema.json`                                |
| `skills/`     | [`skills/README.md`](../../skills/README.md)           | 12 token-efficient workflow & craft skills (`productivity/`, `engineering/`)                               | `agents/` (bidirectional), `templates/`, `rules/`, `scripts/sync-skills.ts`, `schemas/skill.schema.json`  |
| `templates/`  | [`templates/README.md`](../../templates/README.md)     | 10 starter templates (`CONTEXT`, `ADR`, `TASK`, `PHASE`, `DESIGN`, `CHANGELOG`, `FEATURE-DOC`, `PR`, etc.) | `skills/` (`compatibility` checks), `docs/{adr,context,tasks}/`                                           |
| `evals/`      | [`evals/README.md`](../../evals/README.md)             | 2 executable JSON evaluation suites run via `pnpm eval` (`ADR-0019`)                                       | `skills/`, `agents/`, `rules/`, `scripts/run-evals.ts`, `schemas/eval.schema.json`                        |
| `docs/`       | [`docs/README.md`](../README.md)                       | Developer guides (`guide/`), decisions (`adr/`), briefs (`context/`), plans (`tasks/`)                     | `templates/`, `skills/productivity/`, `scripts/lib/validators/index-integrity.ts`                         |
| `schemas/`    | [`schemas/README.md`](../../schemas/README.md)         | 8 Draft 2020-12 JSON Schemas defining frontmatter & eval contracts                                         | All Markdown/JSON context files via `scripts/lib/validators/schema-validator.ts`                          |
| `scripts/`    | [`scripts/README.md`](../../scripts/README.md)         | Zero-build Node/TS validation, staleness monitoring, and skill syncing                                     | `schemas/`, `skills/`, `principles/`, `docs/`, `.github/workflows/`                                       |
| `.github/`    | [`.github/AUTOMATION.md`](../../.github/AUTOMATION.md) | Push/PR CI, Conventional Commit PR checks, daily staleness cron, security & releases                       | `scripts/`, `rules/global/git-commit.md`, `devops-agent`                                                  |

---

## 3. Automated Graph Guarantees

[`scripts/validate.ts`](../../scripts/validate.ts) enforces five structural invariants on every commit and PR (`pnpm validate:strict`):

1. **Schema Compliance ([`schema-validator.ts`](../../scripts/lib/validators/schema-validator.ts)):** Every principle, rule, agent, skill, eval, and `README.md` matches its JSON Schema in [`schemas/`](../../schemas/README.md).
2. **Principle ↔ Rule Symmetry & Body Parity ([`cross-references.ts`](../../scripts/lib/validators/cross-references.ts)):** TypeScript rules in `principles` and `principles/*.md` `appliesTo` lists must mirror each other. Markdown body links in `principles/` and `rules/` must also stay in parity with frontmatter.
3. **Agent ↔ Skill & Rule Coverage ([`cross-references.ts`](../../scripts/lib/validators/cross-references.ts)):** Agents split owned/collaborator `skills` from lazy-loaded `consultedSkills` (mutually exclusive, bidirectionally linked with `SKILL.md`), and every `rules/` file must be covered by ≥ 1 agent.
4. **Playbook, Skill & Agent Integrity ([`playbook-integrity.ts`](../../scripts/lib/validators/playbook-integrity.ts), [`skill-integrity.ts`](../../scripts/lib/validators/skill-integrity.ts), [`agent-integrity.ts`](../../scripts/lib/validators/agent-integrity.ts)):** Every playbook and `SKILL.md` stays <= 80 lines and <= 450 words with canonical sections, triad/body-link parity, valid links, and plain-writing checks (`ADR-0021`, `ADR-0022`). Every `AGENT.md` stays single-source with valid links (`ADR-0012`).
5. **README, Guide, Month-Hub & Context-Archive Completeness ([`index-integrity.ts`](../../scripts/lib/validators/index-integrity.ts)):** Every category and month hub (`docs/{adr,context,tasks}/YYYY-MM/README.md`) has a single-source `README.md` with zero broken relative links across `README.md`, `docs/guide/*.md`, `CONTEXT-MAP.md`, and `ARCHIVE.md`. Every `CONTEXT.md` is tracked in `CONTEXT-MAP.md` (active) or `ARCHIVE.md` (shipped/archived per `ADR-0013`), and every `TASK.md` `context_brief` and `ADR` `featureContext` must resolve (`ADR-0023`).

---

## 4. Key Architectural Decisions (`docs/adr/`)

For the rationale behind major design choices, see the accepted ADRs in [`docs/adr/README.md`](../adr/README.md):

- [`ADR-0001`](../adr/2026-12/2026-12-13/ADR-0001-ui-ux-design-system-architecture.md): Modular UI/UX skill and `DESIGN.md` enforcement _(superseded by `ADR-0015`)_
- [`ADR-0002`](../adr/2026-12/2026-12-13/ADR-0002-workflow-grill-gates-and-agent-alignment.md): Mandatory grill stop-gates and agent alignment
- [`ADR-0003`](../adr/2026-12/2026-12-13/ADR-0003-scripts-automation-and-cli-removal.md): Zero-build native TypeScript `scripts/` and daily CI
- [`ADR-0004`](../adr/2026-12/2026-12-13/ADR-0004-autonomous-post-plan-delivery-pipeline.md): Autonomous post-plan delivery (`execute → test → review → ship`)
- [`ADR-0005`](../adr/2026-12/2026-12-13/ADR-0005-hybrid-prisma-kysely-database-rules.md): Hybrid Prisma ORM and Kysely database boundary
- [`ADR-0006`](../adr/2026-12/2026-12-13/ADR-0006-dual-surface-api-documentation-standard.md): Dual-surface API documentation (OpenAPI/Scalar and `docs/api/`)
- [`ADR-0007`](../adr/2026-12/2026-12-13/ADR-0007-readme-index-graph-and-completeness-validation.md): Dynamic README index discovery, link, and completeness validation
- [`ADR-0008`](../adr/2026-12/2026-12-13/ADR-0008-deterministic-context-routing-and-graph-contracts.md): Deterministic on-demand context routing, split `consultedSkills` schema, and mechanical gates
- [`ADR-0009`](../adr/2026-12/2026-12-20/ADR-0009-branch-reuse-turborepo-packages-and-test-rigor.md): Active-branch context reuse, Turborepo `@packages` rule, and failure-sensitivity test rigor
- [`ADR-0010`](../adr/2026-12/2026-12-20/ADR-0010-visible-agent-sources-and-generated-skill-targets.md): Visible `agents/` sources and preserved `.agents/skills/` generated targets
- [`ADR-0011`](../adr/2026-12/2026-12-20/ADR-0011-typed-layout-manifest-and-release-packaging.md): Typed layout manifest (`layout.ts`) and script-driven release packaging
- [`ADR-0012`](../adr/2026-12/2026-12-20/ADR-0012-single-source-agents-and-graph-sync.md): Single-source `AGENT.md`, deduplicated README indexes, and automated graph sync
- [`ADR-0013`](../adr/2026-12/2026-12-20/ADR-0013-context-map-archival-and-scoped-routing.md): `CONTEXT-MAP.md` and `ARCHIVE.md` lifecycle, unified TS rules, and precision routing
- [`ADR-0014`](../adr/2026-12/2026-12-20/ADR-0014-pr-agent-and-zero-script-ship-ci-loop.md): Dedicated `pr-agent`, `templates/PR.md`, and zero-script PR/CI verification loop in `ship`
- [`ADR-0015`](../adr/2026-12/2026-12-20/ADR-0015-ui-ux-external-source-routing-and-design-grill.md): External UI/UX source router (`apple-design`, `ui-ux-pro-max`, Apple HIG `.md`) and `DESIGN.md` grill contract
- [`ADR-0016`](../adr/2026-12/2026-12-20/ADR-0016-ship-changelog-release-tagging-and-github-index.md): Two-mode `/ship` (`CHANGELOG.md` `[Unreleased]` and opt-in release tags) and `.github/AUTOMATION.md` index
- [`ADR-0017`](../adr/2026-12/2026-12-20/ADR-0017-per-phase-atomic-commits-and-pre-pr-review-gate.md): Per-phase atomic commits, hook-safe phase slicing, and Pre-PR Review Gate
- [`ADR-0018`](../adr/2026-12/2026-12-27/ADR-0018-two-checkpoint-automated-loop-and-hardened-gates.md): Two-checkpoint automated loop, hardened plan-hash/HMAC gates, and host pre-ship parity
- [`ADR-0019`](../adr/2026-12/2026-12-27/ADR-0019-strict-rule-enforcement-and-hybrid-eval-runner.md): Three-layer strict rule enforcement and hybrid executable eval runner
- [`ADR-0020`](../adr/2026-12/2026-12-27/ADR-0020-verify-stage-root-cause-protocol-and-prod-checks.md): Pre-gated `verify` stage, Root-Cause Brief protocol, and anti-patch static rules
- [`ADR-0021`](../adr/2026-12/2026-12-27/ADR-0021-production-skill-standards-and-quality-gates.md): Production skill authoring standard (`<= 80` lines, `<= 450` words, canonical sections, plain-writing lint)
- [`ADR-0022`](../adr/2026-12/2026-12-27/ADR-0022-playbooks-architecture-and-quality-gates.md): Top-level `playbooks/` layer (`what/sequence`), triad parity with `principles/` and `skills/`, anti-bloat gates, and routing
- [`ADR-0023`](../adr/2026-12/2026-12-27/ADR-0023-time-grouped-docs-and-synced-maps.md): Time-grouped docs hierarchy (`YYYY-MM/<sunday>/`), `doc-path.ts`, active-only `CONTEXT-MAP.md`, month hubs, and 1-to-1 link checks

---

**Next Step:** Learn how to maintain or contribute to the factory in the [Maintenance & Contributing Guide](./maintenance.md).
