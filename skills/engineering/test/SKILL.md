---
name: test
description: "Write and run targeted affected-module and adversarial end-to-end tests that verify real contracts and failure modes. Use after code changes or standalone. Do not use to weaken failing assertions or test unrelated modules."
compatibility: Requires rules/typescript/api/testing.md and rules/typescript/database/testing-data-access-layer.md
tags: [test, testing, e2e, adversarial, quality]
---

# Targeted & Adversarial End-to-End Testing

Test changed boundaries end-to-end against real contracts and failure modes without polluting untouched modules.

## Role & Scope

- **Owner:** [`architect-agent`](../../../agents/architect-agent/AGENT.md). **Consultant (if DB touched):** [`db-agent`](../../../agents/db-agent/AGENT.md).
- **References & Rules:** [`references/adversarial-testing.md`](./references/adversarial-testing.md), [`verification-playbook.md`](../verify/references/verification-playbook.md), [`api/testing.md`](../../../rules/typescript/api/testing.md), [`testing-data-access-layer.md`](../../../rules/typescript/database/testing-data-access-layer.md), [`testing-ui.md`](../../../rules/typescript/ui/testing-ui.md).
- **Use when:** Chained after Phase N or invoked standalone after edits. **Do not use for:** Modifying untouched modules or weakening failing assertions.

## Workflow

1. **Scope to touched boundaries:** Inspect `git diff` or `TASK.md` to list changed files and direct callers. Follow the host repo's runner, directories, and teardown helpers.
2. **Design spec-first cases before reading internals:** Derive happy-path and failure cases from `CONTEXT.md`, ADRs, and public schemas per [`references/adversarial-testing.md`](./references/adversarial-testing.md). Exercise real boundaries and assert concrete fixture values (zero mock-echo or weak `toBeDefined()` checks).
3. **Prove failure sensitivity:** Confirm the 1 to 2 highest-risk invariants fail when broken via **TDD red-green** or a **Targeted Mutation Probe** (`adversarial-testing.md`). Revert the probe and confirm green.
4. **Run suites and triage failures (`<= 3` cycles):**
   - **Code bug inside spec:** Write the 4-line Root-Cause Brief (`verification-playbook.md`), fix all affected callers, add a regression test, and re-run.
   - **Spec gap / new edge case:** Keep the failing test or finding intact and escalate to the user.
5. **Commit and hand off:** On a phased `task_branch`, stage only changed test files into one `test(<scope>): ...` commit, then hand off to [`review`](../review/SKILL.md).

## Output & Guards

- **Output:** Compact **Invariant & Probe Matrix** (`Invariant | Test File | Boundary | Failure-Sensitivity`) from `adversarial-testing.md`.
- **Guards:** Zero `.only`/`.skip`, zero weakened assertions, zero leftover mutation probes, and zero test-only production branches.
