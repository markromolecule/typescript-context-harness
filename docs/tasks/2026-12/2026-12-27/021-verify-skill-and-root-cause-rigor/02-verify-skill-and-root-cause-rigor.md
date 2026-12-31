---
title: "Create verify Skill and Strengthen test, review, execute & Agents"
type: phase
parent: "./TASK.md"
phase: "02"
task_branch: "feat/021-verify-skill-and-root-cause-rigor"
base_commit: "d367b32"
status: done
commit: "605f6ef"
created: "2026-12-30"
tags: [task, phase, verify, skills, agents]
---

# Phase 02: Create `verify` Skill and Strengthen `test`, `review`, `execute` & Agents

## Objective

- Create `skills/engineering/verify/` with pre-gated Playwright/Selenium, API endpoint, and production-readiness verification, enforce the 4-line Root-Cause Brief across `execute`/`test`/`review`/`verify`, and wire all affected skills, agents, and `templates/PR.md`.

## Prerequisites

- Phase 01 (`01-static-anti-patch-and-prod-rules.md`).
- Active branch must match `feat/021-verify-skill-and-root-cause-rigor` before editing files.

## Scope & Files

- **In Scope:**
  - `skills/engineering/verify/SKILL.md` (`<= 120` lines), `skills/engineering/verify/agents/openai.yaml`, `skills/engineering/verify/references/verification-playbook.md`.
  - `skills/engineering/test/{SKILL.md,references/adversarial-testing.md}` and `skills/engineering/review/{SKILL.md,references/review-checklist.md}`: Add Root-Cause Brief, anti-patch audit, sibling-caller checks, and `verify` handoff.
  - `skills/productivity/{to-ship,execute}/SKILL.md` and `skills/productivity/context/references/handoff.md`: Chain `test -> review -> verify -> pre-ship` and enforce Root-Cause Brief in `execute`.
  - `templates/PR.md`: Add `Runtime Verify` row to Verification Matrix.
  - `agents/{architect,pm,ui-ux,db,devops}-agent/AGENT.md`: Wire bidirectional `verify` ownership/consultation and updated workflow string.
  - `skills/engineering/README.md` & `skills/README.md`: Sync via `sync-indexes.ts`.
- **Out of Scope:**
  - `host-bootstrap.ts` and eval updates (Phase 03), root docs and guides (Phase 04).
- **Applicable Rules & Principles:** [`plain-writing.md`](../../../../../rules/global/plain-writing.md), [`git-commit.md`](../../../../../rules/global/git-commit.md), [`kiss.md`](../../../../../principles/kiss.md), [`single-responsibility.md`](../../../../../principles/single-responsibility.md)

## Tasks

- [x] 02.1: Create `skills/engineering/verify/{SKILL.md,agents/openai.yaml,references/verification-playbook.md}` with hard entry pre-gate, adaptive surface matrix, endpoint/browser/production audit checklists, and Root-Cause Brief contract.
- [x] 02.2: Strengthen `test`, `review`, `execute`, `to-ship`, `handoff.md`, and `templates/PR.md` with Root-Cause Brief, anti-patch bans, and `verify` chaining (`SKILL.md <= 120` lines).
- [x] 02.3: Wire `skills/engineering/verify/SKILL.md` in `architect-agent` (`skills:`) and `ui-ux-agent`, `db-agent`, `devops-agent` (`consultedSkills:`), and update `pm-agent` workflow string.
- [x] 02.4: Run `node scripts/sync-indexes.ts`, `pnpm validate:strict`, `pnpm sync-skills -- --dry-run`, and `lint-copy.mjs --strict`.

## Verification

- **Checks:** `pnpm validate:strict && pnpm sync-skills -- --dry-run && pnpm format:check`
- **Test Cases:** All `12` skills validate `<= 120` lines with zero broken links or bidirectional agent mismatches; `sync-skills --dry-run` plans exporting `verify` and its `references/verification-playbook.md`.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Place detailed Playwright/Selenium, endpoint, and prod checklists in `references/verification-playbook.md` so `verify/SKILL.md` stays compact; revert phase commit if needed.
