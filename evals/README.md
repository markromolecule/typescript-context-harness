---
title: Evaluations Index
type: index
tags: [evals, context-engineering]
---

# Evaluations (`evals/`)

Evaluation suites, fixtures, and rubrics verifying that rules, principles, skills, and agents reliably uphold pre-plan gates and post-plan autonomous delivery standards.

## Suites

<!-- factory-index:start -->

| Entry                                                            | Summary                                                                                                                                                                                                                                                                                        |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`autonomous-delivery/eval.json`](autonomous-delivery/eval.json) | Verifies that approving TASK.md drives continuous Phase 01 -> N execution, targeted adversarial E2E testing without weakened assertions, rule/principle review, pre-gated runtime/production verification with root-cause fixes, host-first endpoint docs, and safe task_branch-only shipping. |
| [`context-to-plan/eval.json`](context-to-plan/eval.json)         | Verifies that AI agents follow the context -> grill-with-docs -> adr -> plan pipeline with mandatory stop-and-wait user gates, grill_status tracking, user-approved ADRs, isolated task branches, and anti-bloat budgets.                                                                      |

<!-- factory-index:end -->

> Generated run artifacts under `evals/results/` are excluded from Git, Prettier, and dynamic index discovery.

## Running Evaluations (`scripts/run-evals.ts`)

```bash
# Run deterministic scenario suites + staticChecks locally (zero API keys)
pnpm eval

# Run deterministic scenario verifiers only (used by GitHub Actions CI)
pnpm eval -- --skip-static

# Run a single suite and save a JSON report under evals/results/
pnpm eval -- --suite context-to-plan --skip-static --report

# Run a live external agent CLI per scenario and grade expected/forbidden files + line budgets
pnpm eval -- --skip-static --runner "codex exec {prompt}"
```

## Connected To

- **Root Index:** [Repository Overview](../README.md)
- **Runner & Schema:** [`scripts/run-evals.ts`](../scripts/run-evals.ts) executes every suite deterministically or via `--runner <cmd>`. [`schemas/eval.schema.json`](../schemas/eval.schema.json) and [`context-loader.ts`](../scripts/lib/loaders/context-loader.ts) validate schemas and target paths.
- **Evaluated Artifacts:** [`skills/`](../skills/README.md), [`agents/`](../agents/README.md), and [`rules/`](../rules/README.md)
