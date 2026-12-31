---
title: TypeScript Context Factory
type: index
tags: [context-engineering, typescript, submodule, index]
---

# TypeScript Context Factory

A version-controlled, schema-validated **context engineering factory** for TypeScript repositories and AI coding agents (Claude Code, Codex, Cursor, Antigravity, Gemini CLI). It organizes guidance into **playbooks** (what/sequence), **principles** (why/judgement), and **skills** (how/execution), backed by TypeScript rules, specialized agents, templates, and drift checks.

**Designed to be mounted as a Git submodule at the top of your application repository (`.context-factory/`).**

---

## Quickstart: Add as a Git Submodule (60 Seconds)

From the **root of your TypeScript project** (requires Git, Node.js `>= 22.18.0`, and `pnpm`):

```bash
# 1. Add typescript-context-factory as a top-level Git submodule
git submodule add https://github.com/markromolecule/typescript-context-harness.git .context-factory
git submodule update --init --recursive

# 2. Install submodule dependencies (zero build step)
pnpm --dir .context-factory install --frozen-lockfile

# 3. Bootstrap skills + lean AGENTS.md / CLAUDE.md pointers (or use sync-skills.ts for skills only)
node .context-factory/scripts/bootstrap-host.ts --targets codex,claude

# 4. Commit the submodule pointer in your host repository
git add .gitmodules .context-factory
git commit -m "chore: add typescript-context-factory submodule"
```

> **Start building:** Invoke `/to-ship` in your AI client to run the full guided workflow (or `/context` for Stage 1 directly). See the [**Developer Guides Hub**](docs/guide/README.md), [**Submodule Setup Guide**](docs/guide/submodule-setup.md), and [**Changelog**](CHANGELOG.md) for teammate cloning, host `AGENTS.md`/`CLAUDE.md` wiring, updates, and release history.

---

## End-to-End Feature Workflow

```text
Pre-Plan (Checkpoint 1 ⏸):  /to-ship ──► /context (adaptive grill + ADRs if forks) ──► /plan (branch + phases) ──► Approve Context & Plan (⏸)
Post-Plan (Checkpoint 2 ⏸): /execute (Phase 01..N: rules checklist + atomic commit each) ──► /test ──► /review (check-rules) ──► /verify (API/browser/prod) ──► pre-ship gate ──► Pre-PR Review Gate (⏸ default) ──► /ship (pr-agent → Merge-Ready)
Opt-In Release (Gated ⏸):   /ship release vX.Y.Z (promote CHANGELOG → sync version → annotated Git tag → ⏸ confirm before tag push)
```

Adaptive grilling runs only when blocking unknowns or forks exist. Approving Context and `TASK.md` at Checkpoint 1 stamps `approved_plan_hash` via `approve-task.ts`. It then runs Phases `01 → N`, `/test`, `/review` (`check-rules.ts`), `/verify` (API/browser/prod), and `pre-ship`. Execution pauses at **Checkpoint 2 (Pre-PR Review Gate)** before `/ship` opens one grouped PR (unless full auto-ship is opted in). Every shipped PR updates `## [Unreleased]` in [`CHANGELOG.md`](CHANGELOG.md), and Git release tags (`vX.Y.Z`) run only on explicit request. Read the full details in [`docs/guide/workflow-guide.md`](docs/guide/workflow-guide.md).

---

## Repository Map

Every top-level directory owns one responsibility, has its own schema-validated `README.md`, and is cross-checked by [`scripts/validate.ts`](scripts/validate.ts):

```text
playbooks/ (what/sequence) ──► principles/ (why) ◄──bi-link──► rules/ ──► agents/ ◄──bi-link──► skills/ (how) ──► templates/ ──► docs/
      ▲                            ▲                             ▲           ▲                       ▲                              ▲
      └────────────────────────────┴──────────────────── schemas/ + scripts/ + evals/ + .github/ ────┴──────────────────────────────┘
```

<!-- factory-index:start -->

| Entry                                            | Summary                                                                                                                                                                                                                                                                                          |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [`.github/AUTOMATION.md`](.github/AUTOMATION.md) | Automated CI/CD, PR hygiene, dependency updates, security scanning, and scheduled maintenance workflows that keep the TypeScript Context Factory validated and healthy.                                                                                                                          |
| [`agents`](agents)                               | Role-specific, single-source agent definitions (`agents/<agent-name>/AGENT.md`), validated by `schemas/agent.schema.json` and `agent-integrity.ts` (`ADR-0012`).                                                                                                                                 |
| [`docs`](docs)                                   | Guides, architecture decisions, feature discovery briefs, and phased execution plans for the TypeScript Context Factory.                                                                                                                                                                         |
| [`docs/guide`](docs/guide)                       | Guides for mounting `typescript-context-factory` as a Git submodule, syncing skills to AI tools, and running the delivery workflow.                                                                                                                                                              |
| [`evals`](evals)                                 | Evaluation suites, fixtures, and rubrics verifying that rules, principles, skills, and agents reliably uphold pre-plan gates and post-plan autonomous delivery standards.                                                                                                                        |
| [`playbooks`](playbooks)                         | Scenario runbooks defining **what to do and in what sequence** (`ADR-0022`). Each playbook stays at or under 80 lines and 450 words, passes built-in plain-writing checks, and links governing `principles/` (why/judgement) and `skills/` (how/execution).                                      |
| [`principles`](principles)                       | Canonical software architecture and clean-code principles that anchor every TypeScript rule, code review, and refactor in this factory. Each principle tracks freshness (`created`, `lastVerified`, `reviewAfter`) and is bidirectionally synced with `rules/typescript/` via `sync-indexes.ts`. |
| [`rules`](rules)                                 | Modular Markdown rules that translate canonical engineering principles into concrete, scope-targeted TypeScript and delivery standards for AI coding agents and engineers.                                                                                                                       |
| [`schemas`](schemas)                             | Draft 2020-12 JSON Schemas used by `scripts/validate.ts` (via Ajv) to enforce strict frontmatter and fixture contracts across every context document in the repository.                                                                                                                          |
| [`scripts`](scripts)                             | Zero-build native TypeScript maintenance, routing, sync, and gate scripts executed directly by Node.js (`>= 22.18.0`), type-checked via `pnpm typecheck`, and unit-tested via `pnpm test` (`node --test`). See `ADR-0003`, `ADR-0008`, and `ADR-0012`.                                           |
| [`skills`](skills)                               | Canonical agent skills (each `SKILL.md` <= 80 lines and <= 450 words per `ADR-0021`) exported with portable links via `scripts/sync-skills.ts`.                                                                                                                                                  |
| [`templates`](templates)                         | Starter Markdown templates for context briefs, ADRs, phased task plans, design systems, Pull Requests, changelogs, and pre-ship feature/API documentation. Every template enforces strict token budgets so agents read pointers instead of prose walls.                                          |

<!-- factory-index:end -->

---

## Contributing & Local Maintenance

When working directly inside `typescript-context-factory`:

```bash
pnpm install              # Install runtime & dev dependencies
pnpm typecheck            # Strict TypeScript check on scripts/ (zero build step)
pnpm test                 # Run zero-dependency node:test unit tests for scripts/
pnpm validate:strict      # Enforce schemas, integrity, body parity, rule coverage & README links
pnpm sync:indexes         # Auto-sync rule↔principle cross-references & single-source README indexes
pnpm resolve:context      # Resolve minimal rules (--checklist for inline bullets) & specialists
pnpm doc:path             # Resolve Sunday-week bucket path (YYYY-MM/<sunday>/) and next ID
pnpm approve:task         # Stamp SHA-256 plan_hash (and optional HMAC) approval receipt in TASK.md
pnpm check:gates          # Run hardened pre-plan / pre-execute / pre-ship workflow gates
pnpm check:rules          # Audit changed TypeScript files against static rules/typescript/ checks
pnpm eval                 # Run deterministic evals/*/eval.json suites (or --runner <cmd> live CLI)
pnpm check:staleness      # Flag expired principle reviewAfter dates & stalled contexts
pnpm sync-skills          # Export flat skills with portable links & optional --clean pruning
pnpm format               # Format .ts, .md, and .json with Prettier
pnpm format:check         # Verify Prettier formatting without writing changes
```

Follow [`AGENTS.md`](AGENTS.md) (imported by [`CLAUDE.md`](CLAUDE.md)) for the 3-tier intent-gating and `/to-ship` workflow, [`rules/global/git-commit.md`](rules/global/git-commit.md) for Conventional Commits and PR titles, and [`docs/guide/maintenance.md`](docs/guide/maintenance.md) for the contributor checklist.

## License

Released under the [MIT License](LICENSE).
