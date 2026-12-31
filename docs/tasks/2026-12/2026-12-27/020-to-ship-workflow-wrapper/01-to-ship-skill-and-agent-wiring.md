---
title: "Create to-ship Wrapper Skill and Wire Core Agents"
type: phase
parent: "./TASK.md"
phase: "01"
task_branch: "feat/020-to-ship-workflow-wrapper"
base_commit: "a635868"
status: done
commit: "840b3fe"
created: "2026-12-30"
tags: [task, phase, skills, agents]
---

# Phase 01: Create `to-ship` Wrapper Skill and Wire Core Agents

## Objective

- Create `skills/productivity/to-ship/SKILL.md` (`<= 120` lines) and `agents/openai.yaml` wrapping the `ADR-0018` 2-checkpoint loop, wire core agents bidirectionally, and sync skill indexes.

## Prerequisites

- None.
- Active branch must match `feat/020-to-ship-workflow-wrapper` before editing files.

## Scope & Files

- **In Scope:**
  - `skills/productivity/to-ship/SKILL.md`: Thin wrapper entry delegating Stage 1 to `context/SKILL.md` and chaining `plan -> execute -> test -> review -> pre-ship -> ship` per `context/references/handoff.md`.
  - `skills/productivity/to-ship/agents/openai.yaml`: Host client interface metadata (`To Ship`).
  - `agents/pm-agent/AGENT.md`, `agents/architect-agent/AGENT.md`, `agents/pr-agent/AGENT.md`: Register `skills/productivity/to-ship/SKILL.md` and update workflow entry notes.
  - `skills/productivity/context/SKILL.md` & `skills/productivity/context/references/handoff.md`: Reference `/to-ship` as the top-level workflow wrapper entry.
  - `skills/productivity/README.md` & `skills/README.md`: Sync via `node scripts/sync-indexes.ts`.
- **Out of Scope:**
  - `host-bootstrap.ts` and tests (Phase 02), root docs and guides (Phase 03).
- **Applicable Rules & Principles:** [`plain-writing.md`](../../../../../rules/global/plain-writing.md), [`git-commit.md`](../../../../../rules/global/git-commit.md), [`kiss.md`](../../../../../principles/kiss.md), [`single-responsibility.md`](../../../../../principles/single-responsibility.md)

## Tasks

- [x] 01.1: Create `skills/productivity/to-ship/SKILL.md` (`<= 120` lines) and `skills/productivity/to-ship/agents/openai.yaml`.
- [x] 01.2: Add `skills/productivity/to-ship/SKILL.md` to `pm-agent` (primary owner), `architect-agent`, and `pr-agent` (`AGENT.md` `skills:` + ownership bullets).
- [x] 01.3: Note `/to-ship` wrapper entry in `skills/productivity/context/SKILL.md` and `skills/productivity/context/references/handoff.md`.
- [x] 01.4: Run `node scripts/sync-indexes.ts` and verify `pnpm validate:strict && pnpm sync-skills -- --dry-run`.

## Verification

- **Checks:** `pnpm validate:strict && pnpm sync-skills -- --dry-run && pnpm format:check`
- **Test Cases:** `validate:strict` confirms `to-ship/SKILL.md` is `<= 120` lines, valid schema, valid `openai.yaml`, valid relative links, and bidirectional links with `pm-agent`, `architect-agent`, and `pr-agent`; `sync-skills --dry-run` plans exporting `to-ship`.
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add`, zero `--no-verify`).

## Risks & Rollback

- Do not duplicate stage rules inside `to-ship/SKILL.md`; link `context/SKILL.md` and `handoff.md` instead. Revert phase commit if needed.
