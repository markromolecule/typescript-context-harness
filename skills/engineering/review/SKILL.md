---
name: review
description: "Audit branch diffs with check-rules.ts, TypeScript rules, principles, anti-patch checks, and DESIGN.md, fixing root causes before verify. Use after test or standalone on a diff. Do not use to push or open PRs."
compatibility: Requires rules/typescript/common/pragmatic-design.md and skills/engineering/refactor/SKILL.md
tags: [review, quality, typescript, principles, architecture]
---

# Full Rule & Principle Code Review

Audit branch diffs for defects, static rule violations, anti-patch hacks, modularity issues, and `DESIGN.md` compliance, then fix root causes before `verify`.

## Role & Scope

- **Owner:** [`architect-agent`](../../../agents/architect-agent/AGENT.md).
- **Consultants (only if touched):** [`ui-ux-agent`](../../../agents/ui-ux-agent/AGENT.md), [`db-agent`](../../../agents/db-agent/AGENT.md), [`devops-agent`](../../../agents/devops-agent/AGENT.md).
- **References & Links:** [`references/review-checklist.md`](./references/review-checklist.md), [`refactor`](../refactor/SKILL.md), [`test`](../test/SKILL.md), [`verify`](../verify/SKILL.md).
- **Use when:** Auto-chained after `test` or invoked standalone to audit a diff. **Do not use for:** Pushing branches or opening PRs.

## Workflow

1. **Inspect diff and run automated checks:**
   - Run `git diff <base_commit>...HEAD` (or `git diff` standalone).
   - Run `node <factory>/scripts/resolve-context.ts --diff <base_commit> --checklist`.
   - Run `node <factory>/scripts/check-rules.ts --diff <base_commit>` and open touched layer sections in [`references/review-checklist.md`](./references/review-checklist.md).
2. **Audit across 6 lenses:** Check correctness/security, `rules/typescript/` & `principles/`, modularity (cycles, god-files, N+1), anti-patch integrity (`ADR-0020`), test rigor ([`adversarial-testing.md`](../test/references/adversarial-testing.md)), and `DESIGN.md` (if UI touched).
3. **Fix root causes and re-verify (`<= 3` cycles):**
   - Write a 4-line Root-Cause Brief before patching any defect. Fix all affected callers and use [`refactor`](../refactor/SKILL.md) for structural splits.
   - Re-run [`test`](../test/SKILL.md) (with regression tests), `typecheck`, `check-rules.ts`, and formatting.
   - On a phased `task_branch`, stage only fixed files into one `fix(<scope>): ...` or `refactor(<scope>): ...` commit if files changed.
4. **Hand off to `verify`:** Pass clean diff to [`verify`](../verify/SKILL.md) for pre-gated endpoint, browser, and production checks.

## Output & Guards

- **Output:** Compact verdict table (`Severity | File:Line | Rule/Principle | Fix / Status`) only.
- **Guards:** Reject symptom patches (`?.` hacks, empty `catch`, `.skip`, `waitForTimeout`). Escalate if a fix needs an unapproved ADR or still fails after 3 cycles.
