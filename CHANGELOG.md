# Changelog

All notable user-facing changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and releases adhere to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Time-grouped documentation hierarchy (`YYYY-MM/<sunday-YYYY-MM-DD>/`, Sunday-start weeks) across `docs/context/`, `docs/tasks/`, and `docs/adr/`, deterministic [`scripts/doc-path.ts`](./scripts/doc-path.ts) (`pnpm doc:path`), and generated month-hub READMEs (`docs/{adr,context,tasks}/YYYY-MM/README.md`) via `pnpm sync:indexes` (`ADR-0023`).
- Strict 1-to-1 traceability validation (`TASK.md` `context_brief` and `ADR` `featureContext` link checks) in [`scripts/lib/validators/context-map-integrity.ts`](./scripts/lib/validators/context-map-integrity.ts), 7-column `ADRs` linking in `ARCHIVE.md`, and deterministic eval scenario `time-grouped-docs-and-synced-maps` (`13` total).
- Top-level [`playbooks/`](./playbooks/README.md) layer (`what/sequence`) with 4 starter playbooks (`feature-delivery`, `bugfix-and-incident`, `schema-migration`, `refactor-and-hardening`), [`schemas/playbook.schema.json`](./schemas/playbook.schema.json), and [`scripts/lib/validators/playbook-integrity.ts`](./scripts/lib/validators/playbook-integrity.ts) enforcing `<= 80` lines, `<= 450` words, canonical sections, triad body-link parity, and built-in plain-writing lint (`ADR-0022`).
- Playbook context routing (`PLAYBOOKS:` output in `resolve-context.ts`), `pnpm new playbook <slug>` scaffolding, host `AGENTS.md` triad pointer in `bootstrap-host.ts`, and deterministic eval scenario `playbooks-triad-and-anti-bloat` (`12` total).
- Mechanical skill quality gates in [`schemas/skill.schema.json`](./schemas/skill.schema.json) and [`scripts/lib/validators/skill-integrity.ts`](./scripts/lib/validators/skill-integrity.ts): `<= 80` lines, `<= 450` words, required `tags`, canonical sections, `openai.yaml` caps, and built-in plain-writing lint (`ADR-0021`).
- Pre-gated runtime verification skill [`verify`](./skills/engineering/verify/SKILL.md) (`/verify`, `[VERIFY]`) and playbook covering live API probes, Playwright/Selenium flows, and production readiness (`ADR-0020`).
- Static anti-patch and production checks (`no-focused-or-skipped-test`, `no-error-stack-leak`, and `no-flaky-sleep`) in [`scripts/lib/rules/ts-rule-checker.ts`](./scripts/lib/rules/ts-rule-checker.ts) plus deterministic eval scenario `verify-root-cause-and-prod-checks` (`11` total).
- Top-level workflow wrapper skill [`to-ship`](./skills/productivity/to-ship/SKILL.md) (`/to-ship`, `[TO-SHIP]`) triggering the full 2-checkpoint loop from `/context` through `/ship` (`pm-agent` owner, `architect-agent` and `pr-agent` collaborators).
- Root MIT [`LICENSE`](./LICENSE) and `"license": "MIT"` metadata in `package.json`.
- Inline rule checklists via `resolve-context.ts --checklist`, zero-dependency static TypeScript diff auditor [`scripts/check-rules.ts`](./scripts/check-rules.ts) (`pnpm check:rules`), and `pre-execute` phase rule-coverage checks (`ADR-0019`).
- SHA-256 plan-hash approval receipts via [`scripts/approve-task.ts`](./scripts/approve-task.ts) (`pnpm approve:task`) with optional out-of-band HMAC locking via `CONTEXT_FACTORY_APPROVAL_SECRET` (`ADR-0018`).
- Hybrid executable eval runner [`scripts/run-evals.ts`](./scripts/run-evals.ts) (`pnpm eval`) running deterministic `evals/*/eval.json` checks in CI (`Eval Suites` job) plus optional `--runner <cmd>` live CLI grading (`ADR-0019`).
- Plain-writing global rule ([`rules/global/plain-writing.md`](./rules/global/plain-writing.md)) and tracked copy audit index ([`docs/guide/UNSLOP-MAP.md`](./docs/guide/UNSLOP-MAP.md)).
- Per-phase atomic Conventional Commits in `/execute`, hook-safe phase slicing in `/plan`, default Pre-PR Review Gate (`⏸` before `/ship`), and a **Phase Commits** breakdown table in [`templates/PR.md`](./templates/PR.md) (`ADR-0017`).
- Standardized [`templates/CHANGELOG.md`](./templates/CHANGELOG.md) and mandatory `[Unreleased]` changelog updates in `/ship` (`ADR-0016`).
- Explicit opt-in Release Tagging Mode in `/ship` (`/ship release vX.Y.Z`) with annotated SemVer Git tags and a mandatory `⏸` confirmation gate before pushing tags (`ADR-0016`).
- Dedicated `pr-agent`, canonical [`templates/PR.md`](./templates/PR.md), and zero-script native `git`/`gh` PR & CI/review verification loop in `/ship` (`ADR-0014`).
- Hybrid external UI/UX source routing (`emilkowalski/apple-design`, `nextlevelbuilder/ui-ux-pro-max`, live Apple HIG Markdown) and mandatory interactive `DESIGN.md` Design Grill (`ADR-0015`).

### Changed

- Migrated all existing tasks (`001..024`), feature contexts, and ADRs (`ADR-0001..0023`) into Sunday-week buckets, slimmed [`docs/context/CONTEXT-MAP.md`](./docs/context/CONTEXT-MAP.md) to active-only, and aligned `context`, `adr`, `plan`, templates, guides, and `host-bootstrap.ts` with `doc-path.ts` (`ADR-0023`).
- Extracted shared plain-writing and Markdown helpers into [`scripts/lib/validators/plain-writing.ts`](./scripts/lib/validators/plain-writing.ts) reused by both `skill-integrity.ts` and `playbook-integrity.ts`, and cross-linked the `playbooks` / `principles` / `skills` triad across hub READMEs and developer guides (`ADR-0022`).
- Standardized and unslopped all 12 skills, 9 reference docs, and 12 `agents/openai.yaml` files under `ADR-0021` and `shut-up-shakespeare`, cutting `SKILL.md` word count by 47% and updating `pnpm new skill`.
- Strengthened [`execute`](./skills/productivity/execute/SKILL.md), [`test`](./skills/engineering/test/SKILL.md), [`review`](./skills/engineering/review/SKILL.md), and [`verify`](./skills/engineering/verify/SKILL.md) with a 4-line Root-Cause Brief before patching and banned symptom-masking fixes (`ADR-0020`).
- Wired `/verify` after `/review` across [`to-ship`](./skills/productivity/to-ship/SKILL.md), [`templates/PR.md`](./templates/PR.md) (`Runtime Verify` row), agents, `host-bootstrap.ts`, root docs, and guides (`12` skills total).
- Promoted `/to-ship` as the primary workflow entry point across [`AGENTS.md`](./AGENTS.md), [`README.md`](./README.md), developer guides, and `host-bootstrap.ts` while keeping `/context` and all 10 stage skills standalone-callable (11 skills total).
- Simplified `/context` to one 2-checkpoint loop (adaptive grill, Checkpoint 1 Context + Plan approval, autonomous execution, Checkpoint 2 Pre-PR Review Gate) across all docs, skills, agents, and `host-bootstrap.ts` (`ADR-0018`).
- Enabled `check-gates.ts --gate pre-ship` and `archive-context.ts` for both host repos and `typescript-context-factory` in `/ship` and `pr-agent` (`ADR-0018`).
- Cleaned all active docs, principles, rules, agents, skills, templates, evals, and CLI help strings under `shut-up-shakespeare` plain-writing rules.
- Updated `scripts/lib/sync/index-sync.ts`, `context-resolver.ts`, and `context-archive.ts` to use hyphen separators (keeping legacy em-dash parser compatibility).
- Renamed `.github/README.md` to [`.github/AUTOMATION.md`](./.github/AUTOMATION.md) with a strict validator regression guard so GitHub renders root [`README.md`](./README.md) on the repository homepage (`ADR-0016`).
- Refreshed root [`README.md`](./README.md) submodule URL (`typescript-context-harness.git`) and delivery workflow documentation.
- Upgraded [`templates/DESIGN.md`](./templates/DESIGN.md) with UX Architecture & Page Composition Grammar, Navigation/Chrome/Footer Architecture, and Design Anti-Goals (`ADR-0015`).

### Fixed

- Hardened `check-gates.ts` so empty `TASK.md` files, `status: done`, stub `CONTEXT.md` files, missing phase files, incomplete phases at `pre-ship`, or post-approval plan edits fail immediately (`ADR-0018`).
- Resolved workflow doc contradictions between [`AGENTS.md`](./AGENTS.md), [`README.md`](./README.md), [`docs/guide/workflow-guide.md`](./docs/guide/workflow-guide.md), `host-bootstrap.ts`, and skill files.
- Aligned UI transition timing in [`rules/typescript/ui/frontend.md`](./rules/typescript/ui/frontend.md) to `<300ms` and updated template/ADR counts in [`docs/guide/architecture-and-relationships.md`](./docs/guide/architecture-and-relationships.md).
- Prevented `.github/README.md` from shadowing root [`README.md`](./README.md) on GitHub's repository homepage.
