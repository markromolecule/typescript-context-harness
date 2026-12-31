---
title: Scripts Index
type: index
tags: [scripts, automation, typescript]
---

# Scripts (`scripts/`)

Zero-build native TypeScript maintenance, routing, sync, and gate scripts executed directly by Node.js (`>= 22.18.0`), type-checked via `pnpm typecheck`, and unit-tested via `pnpm test` (`node --test`). See [`ADR-0003`](../docs/adr/2026-12/2026-12-13/ADR-0003-scripts-automation-and-cli-removal.md), [`ADR-0008`](../docs/adr/2026-12/2026-12-13/ADR-0008-deterministic-context-routing-and-graph-contracts.md), and [`ADR-0012`](../docs/adr/2026-12/2026-12-20/ADR-0012-single-source-agents-and-graph-sync.md).

## Scripts, Modules & Tests

<!-- factory-index:start -->

| Entry                                                                                | Summary                                                                                                                                  |
| ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| [`approve-task.ts`](approve-task.ts)                                                 | Record a SHA-256 plan-hash approval receipt (and optional HMAC) in TASK.md                                                               |
| [`archive-context.ts`](archive-context.ts)                                           | Mark a shipped/archived CONTEXT.md and move its CONTEXT-MAP.md row to ARCHIVE.md                                                         |
| [`bootstrap-host.ts`](bootstrap-host.ts)                                             | One-step host repository setup: sync skills and wire lean AGENTS.md / CLAUDE.md pointers                                                 |
| [`check-commit-message.ts`](check-commit-message.ts)                                 | TypeScript script module                                                                                                                 |
| [`check-gates.ts`](check-gates.ts)                                                   | Deterministic pre-plan, pre-execute, and pre-ship workflow gate checks                                                                   |
| [`check-rules.ts`](check-rules.ts)                                                   | Audit changed TypeScript files against high-signal rules/typescript/ checks                                                              |
| [`check-staged.ts`](check-staged.ts)                                                 | TypeScript script module                                                                                                                 |
| [`check-staleness.ts`](check-staleness.ts)                                           | Detect expired principle reviewAfter dates and stalled CONTEXT.md briefs                                                                 |
| [`doc-path.ts`](doc-path.ts)                                                         | Resolve Sunday-start month/week paths and relative links for context, task, and ADR docs                                                 |
| [`hooks-install.ts`](hooks-install.ts)                                               | TypeScript script module                                                                                                                 |
| [`lib/config/layout.ts`](lib/config/layout.ts)                                       | Canonical authored roots, generated skill destinations, and release inputs.                                                              |
| [`lib/docs/time-buckets.ts`](lib/docs/time-buckets.ts)                               | Matches `YYYY-MM` month bucket folder names.                                                                                             |
| [`lib/evals/deterministic-scenarios.ts`](lib/evals/deterministic-scenarios.ts)       | TypeScript script module                                                                                                                 |
| [`lib/evals/eval-runner.ts`](lib/evals/eval-runner.ts)                               | Executes all discovered `evals/<suite>/eval.json` suites in deterministic mode (zero API keys) or live external CLI `--runner` mode,...  |
| [`lib/gates/approval-receipt.ts`](lib/gates/approval-receipt.ts)                     | Extracts unique declared phase file paths (`01-*.md`, `02-*.md`, ...) linked from a `TASK.md` body in document order.                    |
| [`lib/gates/gate-helpers.ts`](lib/gates/gate-helpers.ts)                             | Formats a `GateResult` as ultra-compact plain text (1 line on clean pass).                                                               |
| [`lib/gates/git-hygiene.ts`](lib/gates/git-hygiene.ts)                               | Validates a commit subject or PR title against `rules/global/git-commit.md`: allowed type, optional lowercase scope, optional `!`, lo... |
| [`lib/gates/pre-execute-gate.ts`](lib/gates/pre-execute-gate.ts)                     | Verifies pre-execute invariants: `TASK.md` is `approved` or `in-progress` (never `draft` or `done`), links a ready `CONTEXT.md`, decl... |
| [`lib/gates/pre-plan-gate.ts`](lib/gates/pre-plan-gate.ts)                           | Verifies pre-plan invariants: `CONTEXT.md` is `status: ready`, `grill_status` is `completed`, `auto-clear`, or `user-opted-out`, cont... |
| [`lib/gates/pre-ship-gate.ts`](lib/gates/pre-ship-gate.ts)                           | Verifies pre-ship invariants: branch isolation (never `main`/`master`, matches `TASK.md` `task_branch` when provided), every declared... |
| [`lib/gates/workflow-gates.ts`](lib/gates/workflow-gates.ts)                         | TypeScript script module                                                                                                                 |
| [`lib/loaders/context-loader.ts`](lib/loaders/context-loader.ts)                     | Validates all schemas, Markdown frontmatter contracts, JSON eval suites, skill/agent/rule/principle integrity rules, and bidirectiona... |
| [`lib/loaders/document-discovery.ts`](lib/loaders/document-discovery.ts)             | Required repository-level and category-hub `README.md` paths that must exist and validate against `schemas/index.schema.json`.           |
| [`lib/loaders/index-targets.ts`](lib/loaders/index-targets.ts)                       | Returns the canonical target paths covered by each repository index.                                                                     |
| [`lib/parsers/frontmatter.ts`](lib/parsers/frontmatter.ts)                           | Extracts and parses a leading YAML frontmatter block delimited by `---` from a Markdown string, returning both the parsed data and re... |
| [`lib/routing/context-resolver.ts`](lib/routing/context-resolver.ts)                 | Deterministically resolves the minimal set of `rules/`, governing `principles/`, and lazy specialist `agents/` matching...               |
| [`lib/routing/glob.ts`](lib/routing/glob.ts)                                         | Normalizes a file path to clean POSIX forward slashes without a leading `./`.                                                            |
| [`lib/routing/rule-loader.ts`](lib/routing/rule-loader.ts)                           | Extracts compact actionable bullets from a rule Markdown body while skipping fenced code blocks and trailing Governing Principles links. |
| [`lib/rules/ts-rule-checker.ts`](lib/rules/ts-rule-checker.ts)                       | Replaces comments, string literals, template text, and regex bodies with spaces while preserving newlines and capturing comments for...  |
| [`lib/scaffolding.ts`](lib/scaffolding.ts)                                           | Creates one supported artifact and its required companion files.                                                                         |
| [`lib/staged-checks.ts`](lib/staged-checks.ts)                                       | Classifies staged paths for the fast pre-commit checks.                                                                                  |
| [`lib/staleness.ts`](lib/staleness.ts)                                               | Checks expired principle `reviewAfter` dates and stalled `draft`/`grilling` `CONTEXT.md` briefs as of `asOfDate`.                        |
| [`lib/sync/context-archive.ts`](lib/sync/context-archive.ts)                         | Transitions a `CONTEXT.md` brief to `shipped` or `archived` and moves its pointer row from `docs/context/CONTEXT-MAP.md` into...         |
| [`lib/sync/graph-sync.ts`](lib/sync/graph-sync.ts)                                   | Derives `principles/*.md` frontmatter `appliesTo` TypeScript rule lists and `## Cross-References` Markdown links deterministically fr... |
| [`lib/sync/host-bootstrap.ts`](lib/sync/host-bootstrap.ts)                           | Idempotently wires a host repository to the mounted factory submodule: syncs skills into AI client folders and safely creates or upda... |
| [`lib/sync/index-sync.ts`](lib/sync/index-sync.ts)                                   | Renders a single-source Markdown index table for `targets` relative to `indexPath`, pulling summaries directly from target metadata/h... |
| [`lib/sync/skill-sync.ts`](lib/sync/skill-sync.ts)                                   | Exports all flat factory skills into the requested AI client destinations with rewritten portable links and manifest-scoped `--clean`... |
| [`lib/targets.ts`](lib/targets.ts)                                                   | Supported AI client discovery directories (project-local and global `~`).                                                                |
| [`lib/types/validation.ts`](lib/types/validation.ts)                                 | TypeScript script module                                                                                                                 |
| [`lib/utils/fs.ts`](lib/utils/fs.ts)                                                 | Checks whether a file or directory exists and is accessible on disk.                                                                     |
| [`lib/utils/markdown-links.ts`](lib/utils/markdown-links.ts)                         | Matches inline Markdown links `label` with an optional `"title"`.                                                                        |
| [`lib/utils/marked-index.ts`](lib/utils/marked-index.ts)                             | Replaces exactly one marked generated section without changing its neighbors.                                                            |
| [`lib/utils/paths.ts`](lib/utils/paths.ts)                                           | Resolves the root directory of typescript-context-factory from this module's location (`scripts/lib/utils/paths.ts` -> repository roo... |
| [`lib/utils/portable-link-rewriter.ts`](lib/utils/portable-link-rewriter.ts)         | Rewrites relative Markdown links (outside fenced code blocks), `<factory>/` script placeholders, and frontmatter `compatibility` path... |
| [`lib/utils/records.ts`](lib/utils/records.ts)                                       | Safely reads a string property from an unvalidated `unknown` record without casting, returning `undefined` when the key is absent or...  |
| [`lib/validators/agent-integrity.ts`](lib/validators/agent-integrity.ts)             | Runs structural integrity checks on a single-source `agents/<name>/AGENT.md` (ADR-0012): validates frontmatter `rules:` path existenc... |
| [`lib/validators/agent-skill-links.ts`](lib/validators/agent-skill-links.ts)         | Enforces bidirectional consistency between `agents/<name>/AGENT.md` (`skills` and `consultedSkills`) and `skills/` (`SKILL.md` agent...  |
| [`lib/validators/context-map-integrity.ts`](lib/validators/context-map-integrity.ts) | Validates `docs/context/CONTEXT-MAP.md` (active contexts), `ARCHIVE.md` (shipped/archived contexts), recursive `ADR-*.md` registry co... |
| [`lib/validators/cross-references.ts`](lib/validators/cross-references.ts)           | TypeScript script module                                                                                                                 |
| [`lib/validators/document-validators.ts`](lib/validators/document-validators.ts)     | Tracks bidirectional references collected while validating individual files so graph-level integrity checks can run once all document... |
| [`lib/validators/index-integrity.ts`](lib/validators/index-integrity.ts)             | Enforces repository-wide index completeness, required category-hub presence, `.github/README.md` shadowing protection,...                |
| [`lib/validators/plain-writing.ts`](lib/validators/plain-writing.ts)                 | Counts whitespace-delimited words across a Markdown document.                                                                            |
| [`lib/validators/playbook-integrity.ts`](lib/validators/playbook-integrity.ts)       | Enforces ADR-0022 playbook line, word, section, triad-link, and plain-writing budgets.                                                   |
| [`lib/validators/principle-rule-links.ts`](lib/validators/principle-rule-links.ts)   | Enforces bidirectional consistency between `principles/` (`appliesTo`) and `rules/typescript/` (`principles`): - Every principle refe... |
| [`lib/validators/readme-link-integrity.ts`](lib/validators/readme-link-integrity.ts) | Verifies every relative Markdown link inside a single Markdown file resolves to an existing filesystem path and returns all resolved...  |
| [`lib/validators/schema-validator.ts`](lib/validators/schema-validator.ts)           | Canonical Draft 2020-12 JSON Schema path for each repository document kind.                                                              |
| [`lib/validators/skill-integrity.ts`](lib/validators/skill-integrity.ts)             | Enforces ADR-0021 skill line, word, section, openai.yaml, and plain-writing budgets.                                                     |
| [`new.ts`](new.ts)                                                                   | TypeScript script module                                                                                                                 |
| [`package-release.ts`](package-release.ts)                                           | TypeScript script module                                                                                                                 |
| [`resolve-context.ts`](resolve-context.ts)                                           | Deterministically resolve minimal rules, principles, and specialists for touched files or target layers                                  |
| [`run-evals.ts`](run-evals.ts)                                                       | Execute evals/*/eval.json suites in deterministic CI mode or live CLI --runner mode                                                      |
| [`sync-indexes.ts`](sync-indexes.ts)                                                 | TypeScript script module                                                                                                                 |
| [`sync-skills.ts`](sync-skills.ts)                                                   | Export flat factory skills with portable links to AI client folders                                                                      |
| [`tests/context-archive.test.ts`](tests/context-archive.test.ts)                     | Unit tests: archiveContextBrief marks CONTEXT.md shipped, moves row to ARCHIVE.md, and is idempotent                                     |
| [`tests/context-resolver.test.ts`](tests/context-resolver.test.ts)                   | Unit tests: matchesGlob handles **, *, ?, and brace alternatives                                                                         |
| [`tests/cross-references.test.ts`](tests/cross-references.test.ts)                   | Unit tests: validateAgentSkillCrossReferences validates skills + consultedSkills and rejects overlap                                     |
| [`tests/eval-runner.test.ts`](tests/eval-runner.test.ts)                             | Unit tests: runEvalSuites executes all repository eval.json suites deterministically                                                     |
| [`tests/graph-and-index-sync.test.ts`](tests/graph-and-index-sync.test.ts)           | Unit tests: syncPrincipleRuleGraph derives principle appliesTo and body cross-references idempotently                                    |
| [`tests/host-bootstrap.test.ts`](tests/host-bootstrap.test.ts)                       | Unit tests: bootstrapHostRepository creates AGENTS.md, CLAUDE.md, and synced skills idempotently                                         |
| [`tests/index-integrity.test.ts`](tests/index-integrity.test.ts)                     | Unit tests: checkRootAgentInstructionLinks passes when AGENTS.md and CLAUDE.md links exist                                               |
| [`tests/markdown-links.test.ts`](tests/markdown-links.test.ts)                       | Unit tests: extractRelativeMarkdownLinks ignores external URLs, anchors, and fenced code blocks                                          |
| [`tests/marked-index.test.ts`](tests/marked-index.test.ts)                           | Unit tests: replaceGeneratedIndexBlock changes only content between markers                                                              |
| [`tests/playbook-integrity.test.ts`](tests/playbook-integrity.test.ts)               | Unit tests: validatePlaybookIntegrity passes valid canonical playbook with triad parity                                                  |
| [`tests/scaffolding.test.ts`](tests/scaffolding.test.ts)                             | Unit tests: scaffoldArtifact creates every supported artifact with its companions                                                        |
| [`tests/skill-integrity.test.ts`](tests/skill-integrity.test.ts)                     | Unit tests: validateSkillIntegrity passes valid canonical skill and ignores code/URL literals                                            |
| [`tests/time-buckets.test.ts`](tests/time-buckets.test.ts)                           | Unit tests: resolveSundayWeekBucket maps Sunday, mid-week, and year-boundary dates accurately in UTC                                     |
| [`tests/ts-rule-checker.test.ts`](tests/ts-rule-checker.test.ts)                     | Unit tests: checkTypeScriptSource flags high-signal violations across type-safety, catch, boundaries, and secrets                        |
| [`tests/workflow-gates.test.ts`](tests/workflow-gates.test.ts)                       | Unit tests: isConventionalCommitSubject enforces rules/global/git-commit.md                                                              |
| [`validate.ts`](validate.ts)                                                         | Validate schemas, frontmatter, skills, agents, evals, and cross-references                                                               |

<!-- factory-index:end -->

## Connected To

- **Root Index:** [Repository Overview](../README.md)
- **JSON Schemas:** [`schemas/`](../schemas/README.md)
- **CI & Daily Cron:** [`.github/AUTOMATION.md`](../.github/AUTOMATION.md) (`ci.yml`, `daily-maintenance.yml`)
- **Developer Guides:** [`docs/guide/README.md`](../docs/guide/README.md)
