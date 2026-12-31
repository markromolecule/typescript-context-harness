---
id: ADR-0019
title: Three-Layer Rule Enforcement & Hybrid Executable Eval Runner
date: 2026-12-30
status: accepted
owner: architect-agent
featureContext: ../../../context/2026-12/2026-12-27/harness-hardening-and-automated-loop/CONTEXT.md
---

# ADR-0019: Three-Layer Rule Enforcement & Hybrid Executable Eval Runner

> **Token Budget:** Compact 1-3-1 record (target <= 80 lines). Capture the decision, tradeoffs, and verification; link to `CONTEXT.md` for feature background.

## 1. Context & Problem (Define)

- **Problem:** Agents frequently skip reading matched rules because `resolve-context.ts` prints paths only and nothing mechanically checks code against `rules/typescript/`. Separately, `evals/*/eval.json` files are schema-validated (`context-loader.ts`) but have no executable runner (`evals/README.md:27`).
- **Constraints:** Scripts must run directly on Node.js `>= 22.18.0` with zero build step and zero new runtime dependencies so host submodules never break. CI eval runs must stay deterministic with zero external API keys.
- **Success Condition:** Agents get inline rule checklists before coding, `pre-execute` verifies phase rule coverage, and `check-rules.ts` audits TypeScript diffs. Also, `pnpm eval` runs deterministic CI checks plus optional live CLI runs.

## 2. Options Considered (Compare: 3 Viable Approaches)

| Option                                                        | How It Works                                                                                                                                                                                                                                                                                                                                                                                                                 | Pros                                                                                                                                                                          | Cons / Risks                                                                                                         | Best When                                                        |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| **A. 3-Layer Rule Enforcement + Hybrid Eval Runner (Chosen)** | Add `resolve-context.ts --checklist`, require phase files to list resolved domain rules in `pre-execute`, add zero-dependency `scripts/check-rules.ts` (hard fail on high-signal TS violations with `// rule-allow:<id> <reason>`, warn on heuristics) wired into `/review` and `pre-ship`, and add `scripts/run-evals.ts` (`pnpm eval` deterministic CI mode + `--runner <cmd>` live CLI mode writing to `evals/results/`). | Closes both prose-only rule gaps and unexecuted evals; deterministic CI with zero API keys; works in host repos without extra dependencies; optional live agent benchmarking. | More code to test and maintain; static lexical checks need careful comment/string handling to avoid false positives. | Production context factory needing verifiable quality guarantees |
| **B. Checklist Injection + Deterministic Eval Runner Only**   | Emit inline checklists from `resolve-context.ts` and run deterministic eval fixtures without a static TS diff scanner or live `--runner` mode.                                                                                                                                                                                                                                                                               | Lower code complexity and zero static-scanner false positives.                                                                                                                | Leaves generated TypeScript code unchecked mechanically before shipping and offers no live agent eval path.          | Small doc-only repos                                             |
| **C. External ESLint Plugin + LLM-Only Eval Runner**          | Ship custom ESLint rules for TS standards and evaluate `evals/` exclusively via paid LLM CLI calls.                                                                                                                                                                                                                                                                                                                          | Full AST precision and end-to-end LLM grading.                                                                                                                                | Breaks zero-build/zero-extra-dep submodule portability and makes default PR CI slow, flaky, and key-dependent.       | Hosted enterprise platforms with managed toolchains              |

## 3. Decision & Rationale (Recommend)

- **Chosen Option:** **Option A: Three-Layer Rule Enforcement and Hybrid Executable Eval Runner**.
- **Why:** Combining pre-code checklist injection, phase-scope rule verification, and post-code static diff auditing enforces rules before, during, and after code generation. A zero-dependency lexical/pattern TS auditor avoids host toolchain lock-in while catching high-signal violations (`any`, `@ts-ignore`, empty `catch`, cross-layer/monorepo imports, hardcoded secret patterns) with audited inline allowlists. The hybrid eval runner makes `pnpm eval` real in CI today while enabling live CLI runs when desired.
- **Governing Principles / Rules:** [`principles/kiss.md`](../../../../principles/kiss.md), [`principles/single-responsibility.md`](../../../../principles/single-responsibility.md), [`rules/typescript/common/type-safety.md`](../../../../rules/typescript/common/type-safety.md).

## 4. Consequences & Migration Impact

- **Positive:** Real mechanical feedback loop for TypeScript quality across factory and host repos, plus a required `Eval Suites` job in `.github/workflows/ci.yml`.
- **Tradeoffs / Follow-ups:** Add `scripts/check-rules.ts`, `scripts/lib/rules/`, `scripts/run-evals.ts`, `scripts/lib/evals/`, `pnpm check:rules`, `pnpm eval`, CI job updates, and unit + mutation-tested regression coverage.

## 5. Verification Criteria

- `resolve-context.ts --checklist` emits concrete rule bullet items for matched rules.
- `check-gates.ts --gate pre-execute` rejects a phase missing resolved domain rules for its `In Scope` paths.
- `check-rules.ts` fails on `any`/`as any`, `@ts-ignore`, empty `catch`, and forbidden cross-layer imports; honors `// rule-allow:<id> <reason>` only when `<reason>` is non-empty; warns on heuristics unless `--strict`.
- `pnpm eval` executes all scenarios across `evals/*/eval.json`, writes optional JSON reports to `evals/results/`, passes in `.github/workflows/ci.yml`, and supports `--runner <cmd>` for live CLI runs.
