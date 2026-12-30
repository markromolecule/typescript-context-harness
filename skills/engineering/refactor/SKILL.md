---
name: refactor
description: "Split and modularize TypeScript files into focused single-responsibility modules without changing public contracts. Use for mixed-concern or oversized files. Do not use for behavior changes or speculative wrappers."
compatibility: Requires rules/typescript/common/pragmatic-design.md and rules/typescript/common/type-safety.md
tags: [refactor, modularity, typescript, architecture, clean-code]
---

# Modular Code Refactoring

Decompose mixed-concern or oversized TypeScript files into single-responsibility modules while preserving external behavior and public contracts.

## Role & Scope

- **Owner:** [`architect-agent`](../../../agents/architect-agent/AGENT.md).
- **Use when:** A file mixes layers (controller running SQL, UI owning fetches, god-service) or exceeds ~200 lines with multiple reasons to change.
- **Do not use for:** New features, API contract changes, or speculative one-file-per-function splits ([`pragmatic-design.md`](../../../rules/typescript/common/pragmatic-design.md)).

## Workflow

1. **Load matched rules:** Run `node <factory>/scripts/resolve-context.ts --files <target-csv> --checklist` to read exact layer rules and principles before planning any split.
2. **Map contracts and callers:** List every exported symbol in the target file and grep all callers across the repo so imports stay intact.
3. **Plan justified splits:** Name the exact rule/principle each extraction fixes:
   - **Backend:** Keep `.controller.ts` thin; extract `.routes.ts`, `.schema.ts`, `.mapper.ts`, `.service.ts` (policy/transactions), and `.data.ts` (queries). Call `.data.ts` directly for policy-free reads (KISS).
   - **Frontend:** Extract state/fetches into `use<Feature>.ts` hooks and split views into composed components with narrow props.
4. **Extract and enforce boundaries:** Use action-first filenames with role suffixes (never `helpers.ts`, `handler.ts`, or `manager.ts`). Enforce `routes -> controllers -> services -> data`, use `import type` / `export type`, and expose cross-module APIs only via a narrow `index.ts`.
5. **Verify equivalence:** Run `typecheck`, `format:check`, `node <factory>/scripts/check-rules.ts --files <changed-csv>`, and affected tests. Add missing boundary tests per [`api/testing.md`](../../../rules/typescript/api/testing.md) or [`testing-data-access-layer.md`](../../../rules/typescript/database/testing-data-access-layer.md).

## Output & Guards

- **Output:** Compact summary table (`Original File | Extracted Module | Rule/Principle | Verification`) with zero dead code left behind.
- **Guards:** Preserve all public signatures, avoid pass-through wrappers and circular imports, and never weaken tests to force a pass.
