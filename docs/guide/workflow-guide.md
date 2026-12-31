# Feature Delivery Workflow Guide

Once your skills are synced from the `.context-factory/` submodule, invoke them in your AI coding client using `/` or `$`. Guidance follows a clear triad: [`playbooks/`](../../playbooks/README.md) define **what/sequence**, [`principles/`](../../principles/README.md) define **why/judgement**, and [`skills/`](../../skills/README.md) define **how/execution**. The delivery workflow runs a **2-checkpoint automated loop** (`ADR-0018`) backed by hardened mechanical gates and 3-layer rule enforcement (`ADR-0019`).

> **Navigation:** [Guides Hub (`README.md`)](./README.md) · [Submodule Setup](./submodule-setup.md) · [Architecture & Relationships](./architecture-and-relationships.md) · [Maintenance](./maintenance.md)

---

## 1. End-to-End Pipeline

```text
Pre-Plan (Checkpoint 1 ⏸):  /to-ship ──► /context (adaptive grill + ADRs if forks) ──► /plan (branch + phases) ──► Approve Context & Plan (⏸)
Post-Plan (Checkpoint 2 ⏸): /execute (Phase 01..N: rules checklist + atomic commit each) ──► /test ──► /review (check-rules) ──► /verify (API/browser/prod) ──► pre-ship gate ──► Pre-PR Review Gate (⏸ default) ──► /ship (pr-agent → Merge-Ready)
```

- **Checkpoint 1 (`⏸` Combined Context & Plan Approval):** Adaptive grilling runs only when blocking unknowns or forks exist (`auto-clear` otherwise). Once approved, `approve-task.ts` stamps `approved_plan_hash` (plus optional `approval_hmac`) in `TASK.md`.
- **Checkpoint 2 (`⏸` Pre-PR Review Gate):** After `pre-execute` passes, `/execute` loads `resolve-context.ts --checklist` and commits Phases `01 → N` atomically. It chains `/test`, `/review` (`check-rules.ts`), `/verify` (API/browser/prod), and `pre-ship` across host and factory repos. Execution then pauses unless full auto-ship was opted in.
- **Circuit-Breaker:** Execution stops and escalates if a fix fails after 3 attempts, a new unapproved fork or edge case appears, or branch/secret hygiene fails.

See the full handoff contract in [`skills/productivity/context/references/handoff.md`](../../skills/productivity/context/references/handoff.md).

---

## 2. The 6 Specialized Agents

| Agent             | Spec                                                                       | Responsibility                                                                                                                                                                 |
| ----------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pm-agent`        | [`agents/pm-agent/AGENT.md`](../../agents/pm-agent/AGENT.md)               | Owns `/context` discovery, actors, scope, non-goals, Ready Gate, and doc alignment at `/ship`                                                                                  |
| `architect-agent` | [`agents/architect-agent/AGENT.md`](../../agents/architect-agent/AGENT.md) | Leads `/grill-with-docs`, `/adr`, `/plan`, `/execute`, `/test`, `/review`, `/verify`, and `/refactor`; collaborates with `pr-agent` on `/ship` fixes                           |
| `pr-agent`        | [`agents/pr-agent/AGENT.md`](../../agents/pr-agent/AGENT.md)               | Owns zero-script `/ship`: `CHANGELOG.md` (`[Unreleased]`), `templates/PR.md` PRs, native `git`/`gh` CI/CD watch & fix loop (≤ 3), Merge-Ready gate, and opt-in release tagging |
| `ui-ux-agent`     | [`agents/ui-ux-agent/AGENT.md`](../../agents/ui-ux-agent/AGENT.md)         | Owns `/ui-ux`, mood-board audits, canonical source routing, interactive Design Grill, repo-root `DESIGN.md`, and anti-generic UX reviews                                       |
| `db-agent`        | [`agents/db-agent/AGENT.md`](../../agents/db-agent/AGENT.md)               | Specialist consultant for hybrid Prisma ORM + Kysely boundaries, migrations, pagination, and ESR indexes                                                                       |
| `devops-agent`    | [`agents/devops-agent/AGENT.md`](../../agents/devops-agent/AGENT.md)       | Specialist consultant for CI/CD, secrets/env hygiene, release workflows, and deploy readiness                                                                                  |

---

## 3. All 12 Skills at a Glance

### Productivity Workflow ([`skills/productivity/`](../../skills/productivity/README.md))

| Skill                                                    | When to Invoke                                                                  | Output Created in Your Host Repo                                                                                                                                  |
| -------------------------------------------------------- | ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`/to-ship`](../../skills/productivity/to-ship/SKILL.md) | Primary entry point for any feature or non-trivial change                       | Thin wrapper delegating Stage 1 to `/context` and driving the full 2-checkpoint loop through `/ship` (Merge-Ready PR)                                             |
| [`/context`](../../skills/productivity/context/SKILL.md) | Stage 1 of `/to-ship` (or standalone context discovery)                         | Active-only `docs/context/CONTEXT-MAP.md` & `docs/context/YYYY-MM/<sunday>/<slug>/CONTEXT.md` (via `doc-path.ts`)                                                 |
| [`/adr`](../../skills/productivity/adr/SKILL.md)         | Material architectural fork needing a 1-3-1 comparison                          | `docs/adr/YYYY-MM/<sunday>/ADR-NNNN-<slug>.md` (`proposed` → user approval → `accepted`)                                                                          |
| [`/plan`](../../skills/productivity/plan/SKILL.md)       | After `CONTEXT.md` is `status: ready` & `grill_status !== pending`              | Isolated Git branch (`<type>/<NNN>-<slug>`) + `docs/tasks/YYYY-MM/<sunday>/<NNN>-<slug>/TASK.md` & `01-*.md`                                                      |
| [`/execute`](../../skills/productivity/execute/SKILL.md) | Auto-starts upon `TASK.md` approval                                             | Optional `docs(plan)` + 1 atomic Conventional Commit per phase (`01 → N`), `test` + `review` + `verify`, and default `⏸` Pre-PR Review Gate (or direct auto-ship) |
| [`/ship`](../../skills/productivity/ship/SKILL.md)       | After Pre-PR Review Gate confirmation (or explicit auto-ship / `/ship release`) | `CHANGELOG.md` (`[Unreleased]`), host docs, 1 grouped PR (`Phase Commits` table), zero-script `gh` CI/review loop (≤ 3), Merge-Ready handoff, & opt-in tags       |

### Engineering & Craft ([`skills/engineering/`](../../skills/engineering/README.md))

| Skill                                                                   | When to Invoke                                              | Output / Guarantee                                                                                            |
| ----------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| [`/grill-with-docs`](../../skills/engineering/grill-with-docs/SKILL.md) | Triggered automatically by `/context`                       | Stop-and-wait Q&A sharpening `CONTEXT.md` (`grill_status: completed`) + optional `glossary.md`                |
| [`/test`](../../skills/engineering/test/SKILL.md)                       | Auto-chains after Phase N (or standalone)                   | Targeted affected-module & adversarial E2E tests with Root-Cause Brief before fixes (zero skipped assertions) |
| [`/review`](../../skills/engineering/review/SKILL.md)                   | Auto-chains after `/test` (or standalone)                   | Diff audit for bugs, `check-rules.ts`, anti-patch hacks, sibling callers, principles, docs, and `DESIGN.md`   |
| [`/verify`](../../skills/engineering/verify/SKILL.md)                   | Pre-gated after `/review` (or standalone)                   | Live API/endpoint probes, Playwright/Selenium browser flows (if configured), and production-readiness checks  |
| [`/refactor`](../../skills/engineering/refactor/SKILL.md)               | Modularizing controllers, services, DB layers, hooks, or UI | Clean, contract-preserving extraction aligned with `rules/typescript/` & `principles/`                        |
| [`/ui-ux`](../../skills/engineering/ui-ux/SKILL.md)                     | Auditing mood boards, grilling `DESIGN.md`, or reviewing UI | Canonical external UI/UX source routing + grilled repo-root `DESIGN.md` + anti-generic UX review              |

---

## 4. Key Built-In Guardrails

- **Adaptive grilling (`ADR-0018`):** Blocking unknowns and forks always pause in `/grill-with-docs` (`⏸`). Unambiguous requests with zero forks record `grill_status: auto-clear` (or `user-opted-out` on opt-out) and still stop at Checkpoint 1.
- **Approval integrity & threat model:** `pre-execute` rejects empty `TASK.md` files, `status: done`, missing/unready `CONTEXT.md`, missing phase rules, and plan drift (`approved_plan_hash`). Local files catch accidental skips and plan drift. For hard isolation against agent self-attestation, set `CONTEXT_FACTORY_APPROVAL_SECRET` outside the agent shell (`--require-hmac`) or block agent calls to `approve-task.ts`.
- **3-layer rule enforcement (`ADR-0019`):** `resolve-context.ts --checklist` injects rule bullets before coding, `pre-execute` verifies phase rule coverage, and `check-rules.ts` audits changed `.ts`/`.tsx` files in `/review`, `/verify`, and `pre-ship` (supporting audited `// rule-allow:<id> <reason>`).
- **Root-Cause Brief & pre-gated verification (`ADR-0020`):** Every failure across `execute`, `test`, `review`, and `verify` requires a 4-line Root-Cause Brief before patching. `/verify` gates Playwright/Selenium and live probes on passing typecheck, tests, and `check-rules.ts`.
- **Host & factory `pre-ship` parity:** Both host repos and `typescript-context-factory` run `check-gates.ts --gate pre-ship` (all phases `done`, Conventional Commits, zero secrets, `check-rules.ts`) and `archive-context.ts`; only `sync-indexes.ts` is factory-only.
- **Time-grouped docs & 1-hop maps (`ADR-0023`):** `doc-path.ts` places contexts, tasks, and ADRs under `YYYY-MM/<sunday>/` (Sunday-start weeks). `CONTEXT-MAP.md` stays active-only (`<= 60` lines) while `ARCHIVE.md` and per-month README hubs keep 1-hop traceability.
- **Token-efficient by design:** Artifacts link instead of copy (`CONTEXT-MAP.md` <= 60 lines, `CONTEXT.md` <= 120 lines, `ADR` <= 80 lines, `TASK.md` <= 70 lines, `SKILL.md` and `playbooks/*.md` <= 80 lines and <= 450 words per `ADR-0021` and `ADR-0022`).
- **Dual-surface API documentation:** New/changed HTTP endpoints are documented in both OpenAPI 3.1 (Scalar/Swagger) and `docs/api/<domain>/<resource>.md` ([`rules/typescript/api/api-documentation.md`](../../rules/typescript/api/api-documentation.md)).
- **Conventional Commits & PR titles:** Both commits and PR titles are audited against [`rules/global/git-commit.md`](../../rules/global/git-commit.md) before shipping.

---

**Next Step:** See how every directory and validator connects in [Architecture & Relationships](./architecture-and-relationships.md).
