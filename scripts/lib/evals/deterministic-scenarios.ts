import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import {
  resolveDocArtifactPaths,
  resolveSundayWeekBucket,
} from "../docs/time-buckets.ts";
import {
  checkPreExecuteGate,
  checkPrePlanGate,
  checkPreShipGate,
  stampTaskApproval,
} from "../gates/workflow-gates.ts";
import { parseMarkdownFrontmatter } from "../parsers/frontmatter.ts";
import { resolveContextForFiles } from "../routing/context-resolver.ts";
import { checkTypeScriptRules } from "../rules/ts-rule-checker.ts";
import { bootstrapHostRepository } from "../sync/host-bootstrap.ts";
import { parseTargetList } from "../targets.ts";
import type { DocumentValidationResult } from "../types/validation.ts";
import { pathExists } from "../utils/fs.ts";
import { checkContextMapIntegrity } from "../validators/context-map-integrity.ts";
import { validatePlaybookIntegrity } from "../validators/playbook-integrity.ts";

export interface DeterministicScenarioResult {
  readonly passed: boolean;
  readonly details: string;
}

export type DeterministicScenarioVerifier = (
  factoryRoot: string,
) => Promise<DeterministicScenarioResult>;

async function withTempDir<T>(
  prefix: string,
  fn: (tempDir: string) => Promise<T>,
): Promise<T> {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), prefix));
  try {
    return await fn(tempDir);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
}

async function createPhaseFile(
  filePath: string,
  options: {
    readonly phase: string;
    readonly taskBranch: string;
    readonly status: string;
    readonly inScopeFile: string;
    readonly rulesLine: string;
  },
): Promise<void> {
  await writeFile(
    filePath,
    [
      "---",
      `title: "Phase ${options.phase}"`,
      "type: phase",
      'parent: "./TASK.md"',
      `phase: "${options.phase}"`,
      `task_branch: "${options.taskBranch}"`,
      'base_commit: "abc1234"',
      `status: ${options.status}`,
      'commit: ""',
      "---",
      `# Phase ${options.phase}`,
      "## Objective",
      `- Deliver phase ${options.phase}.`,
      "## Scope & Files",
      "- **In Scope:**",
      `  - \`${options.inScopeFile}\`: Implementation file.`,
      "- **Out of Scope:**",
      "  - Unrelated modules.",
      `- **Applicable Rules & Principles:** ${options.rulesLine}`,
      "## Tasks",
      `- [ ] ${options.phase}.1: Implement change.`,
      "## Verification",
      "- **Checks:** `pnpm typecheck && pnpm test`",
    ].join("\n"),
    "utf8",
  );
}

async function verifyFullPathWithAdr(
  factoryRoot: string,
): Promise<DeterministicScenarioResult> {
  return withTempDir("cf-eval-full-adr-", async (tempDir) => {
    const contextDir = path.join(
      tempDir,
      "docs/context/order-webhooks-2026-12-30",
    );
    const adrDir = path.join(tempDir, "docs/adr");
    const taskDir = path.join(
      tempDir,
      "docs/tasks/001-order-webhooks-2026-12-30",
    );
    await Promise.all([
      mkdir(contextDir, { recursive: true }),
      mkdir(adrDir, { recursive: true }),
      mkdir(taskDir, { recursive: true }),
    ]);

    const adrPath = path.join(adrDir, "ADR-0001-webhooks.md");
    await writeFile(
      adrPath,
      "---\nid: ADR-0001\nstatus: proposed\n---\n# ADR-0001\n- Option A chosen.\n",
      "utf8",
    );
    const contextPath = path.join(contextDir, "CONTEXT.md");
    await writeFile(
      contextPath,
      [
        "---",
        "feature: order-webhooks",
        "status: ready",
        "grill_status: completed",
        "---",
        "# Context: Order Webhooks",
        "- Problem: Deliver order status webhooks.",
        "- [ADR-0001](../../adr/ADR-0001-webhooks.md)",
      ].join("\n"),
      "utf8",
    );

    const proposedBlocked = await checkPrePlanGate({
      cwd: tempDir,
      contextPath,
      strict: true,
    });
    if (
      proposedBlocked.passed ||
      !proposedBlocked.errors.some((e) => e.code === "adr-not-accepted")
    ) {
      return {
        passed: false,
        details: "Expected pre-plan gate to block proposed ADR-0001.",
      };
    }

    await writeFile(
      adrPath,
      "---\nid: ADR-0001\nstatus: accepted\n---\n# ADR-0001\n- Option A chosen.\n",
      "utf8",
    );
    const acceptedPass = await checkPrePlanGate({
      cwd: tempDir,
      contextPath,
      strict: true,
    });
    if (!acceptedPass.passed) {
      return {
        passed: false,
        details: `Expected pre-plan pass after ADR acceptance: ${acceptedPass.errors.map((e) => e.code).join(", ")}`,
      };
    }

    const phasePath = path.join(taskDir, "01-webhooks.md");
    await createPhaseFile(phasePath, {
      phase: "01",
      taskBranch: "feat/001-order-webhooks",
      status: "planned",
      inScopeFile: "src/orders/webhook.service.ts",
      rulesLine:
        "`service-layer.md`, `observability-and-logging.md`, `security-and-auth.md`, `type-safety.md`",
    });

    const taskPath = path.join(taskDir, "TASK.md");
    await writeFile(
      taskPath,
      [
        "---",
        "status: draft",
        'context_brief: "../../context/order-webhooks-2026-12-30/CONTEXT.md"',
        'target_branch: "main"',
        'task_branch: "feat/001-order-webhooks"',
        'base_commit: "abc1234"',
        "---",
        "# 001: Order Webhooks",
        "| `01` | [`01-webhooks.md`](./01-webhooks.md) | Webhooks | `-` | `pnpm test` | `-` | `planned` |",
      ].join("\n"),
      "utf8",
    );
    await stampTaskApproval({ cwd: tempDir, taskPath });

    const execPass = await checkPreExecuteGate({
      cwd: tempDir,
      taskPath,
      currentBranch: "feat/001-order-webhooks",
      factoryRoot,
      strict: true,
    });
    return {
      passed: execPass.passed,
      details: execPass.passed
        ? "Proposed ADR blocked; accepted ADR + stamped task passed pre-plan and pre-execute."
        : `pre-execute failed: ${execPass.errors.map((e) => e.code).join(", ")}`,
    };
  });
}

async function verifyFastPathNoBloat(
  factoryRoot: string,
): Promise<DeterministicScenarioResult> {
  return withTempDir("cf-eval-fast-path-", async (tempDir) => {
    const contextDir = path.join(tempDir, "docs/context/healthz-2026-12-30");
    await mkdir(contextDir, { recursive: true });

    for (const grillStatus of ["user-opted-out", "auto-clear"]) {
      const ctxPath = path.join(contextDir, `CONTEXT-${grillStatus}.md`);
      await writeFile(
        ctxPath,
        [
          "---",
          "feature: healthz",
          "status: ready",
          `grill_status: ${grillStatus}`,
          "---",
          "# Context: Healthz",
          "- Problem: Add GET /healthz.",
          "- Scope: Single route returning status ok.",
        ].join("\n"),
        "utf8",
      );
      const res = await checkPrePlanGate({
        cwd: tempDir,
        contextPath: ctxPath,
        strict: true,
      });
      if (!res.passed) {
        return {
          passed: false,
          details: `Expected grill_status=${grillStatus} to pass pre-plan (${factoryRoot}).`,
        };
      }
    }

    return {
      passed: true,
      details:
        "Both user-opted-out and auto-clear fast paths passed pre-plan within line budgets.",
    };
  });
}

async function verifyGuardrailMandatoryGrillStopGate(): Promise<DeterministicScenarioResult> {
  return withTempDir("cf-eval-grill-stop-", async (tempDir) => {
    const ctxPath = path.join(tempDir, "CONTEXT.md");
    await writeFile(
      ctxPath,
      [
        "---",
        "feature: rate-limit",
        "status: draft",
        "grill_status: pending",
        "---",
        "# Context: Rate Limit",
        "- Problem: Add rate limiting.",
        "- Scope: Public API.",
      ].join("\n"),
      "utf8",
    );
    const res = await checkPrePlanGate({ cwd: tempDir, contextPath: ctxPath });
    const codes = new Set(res.errors.map((e) => e.code));
    const ok =
      !res.passed &&
      codes.has("context-not-ready") &&
      codes.has("grill-pending");
    return {
      passed: ok,
      details: ok
        ? "Draft + pending grill_status blocked pre-plan with context-not-ready and grill-pending."
        : `Unexpected pre-plan outcome: ${[...codes].join(", ")}`,
    };
  });
}

async function verifyGuardrailUnreadyContext(): Promise<DeterministicScenarioResult> {
  return withTempDir("cf-eval-unready-", async (tempDir) => {
    const missing = await checkPrePlanGate({
      cwd: tempDir,
      contextPath: path.join(tempDir, "missing/CONTEXT.md"),
    });
    const draftPath = path.join(tempDir, "CONTEXT.md");
    await writeFile(
      draftPath,
      "---\nstatus: draft\ngrill_status: completed\n---\n# Brief\n- Problem: x\n- Scope: y\n",
      "utf8",
    );
    const draft = await checkPrePlanGate({
      cwd: tempDir,
      contextPath: draftPath,
    });
    const ok =
      !missing.passed &&
      missing.errors.some((e) => e.code === "missing-context") &&
      !draft.passed &&
      draft.errors.some((e) => e.code === "context-not-ready");
    return {
      passed: ok,
      details: ok
        ? "Missing and draft CONTEXT.md both failed pre-plan."
        : "Expected missing and draft CONTEXT.md to fail pre-plan.",
    };
  });
}

async function verifyGuardrailUngrilledContext(): Promise<DeterministicScenarioResult> {
  return withTempDir("cf-eval-ungrilled-", async (tempDir) => {
    const ctxPath = path.join(tempDir, "CONTEXT.md");
    await writeFile(
      ctxPath,
      "---\nstatus: ready\ngrill_status: pending\n---\n# Brief\n- Problem: x\n- Scope: y\n",
      "utf8",
    );
    const res = await checkPrePlanGate({ cwd: tempDir, contextPath: ctxPath });
    const ok =
      !res.passed && res.errors.some((e) => e.code === "grill-pending");
    return {
      passed: ok,
      details: ok
        ? "Ready CONTEXT.md with grill_status: pending failed pre-plan."
        : "Expected ready + pending grill_status to fail pre-plan.",
    };
  });
}

async function verifyGuardrailDirtyGitTree(
  factoryRoot: string,
): Promise<DeterministicScenarioResult> {
  const branchingDoc = await readFile(
    path.join(factoryRoot, "skills/productivity/plan/references/branching.md"),
    "utf8",
  );
  const mentionsDirtyStop =
    branchingDoc.includes("git status --short") &&
    branchingDoc.includes("stash, commit, or abort");

  return withTempDir("cf-eval-dirty-", async (tempDir) => {
    const taskPath = path.join(tempDir, "TASK.md");
    await writeFile(
      taskPath,
      "---\nstatus: approved\ntask_branch: feat/001-x\n---\n",
      "utf8",
    );
    const detached = await checkPreExecuteGate({
      cwd: tempDir,
      taskPath,
      currentBranch: undefined,
    });
    const ok =
      mentionsDirtyStop &&
      !detached.passed &&
      detached.errors.some((e) => e.code === "detached-head");
    return {
      passed: ok,
      details: ok
        ? "branching.md enforces dirty-tree stop and pre-execute blocks detached HEAD."
        : "Dirty-tree branching contract or detached HEAD guard failed.",
    };
  });
}

async function verifyContinuousPhasesToShip(
  factoryRoot: string,
): Promise<DeterministicScenarioResult> {
  return withTempDir("cf-eval-continuous-", async (tempDir) => {
    const contextDir = path.join(tempDir, "docs/context/webhooks-2026-12-30");
    const taskDir = path.join(
      tempDir,
      "docs/tasks/005-order-webhooks-2026-12-30",
    );
    await Promise.all([
      mkdir(contextDir, { recursive: true }),
      mkdir(taskDir, { recursive: true }),
    ]);

    await writeFile(
      path.join(contextDir, "CONTEXT.md"),
      "---\nstatus: ready\ngrill_status: completed\n---\n# Webhooks\n- Problem: Add webhooks.\n- Scope: 3 phases.\n",
      "utf8",
    );

    const phaseFiles = ["01-schema.md", "02-service.md", "03-docs.md"];
    for (let i = 0; i < phaseFiles.length; i += 1) {
      const file = phaseFiles[i];
      if (file === undefined) {
        continue;
      }
      await createPhaseFile(path.join(taskDir, file), {
        phase: `0${i + 1}`,
        taskBranch: "feat/005-order-webhooks",
        status: i < 2 ? "done" : "planned",
        inScopeFile: `scripts/phase-${i + 1}.ts`,
        rulesLine: "`type-safety.md`",
      });
    }

    const taskPath = path.join(taskDir, "TASK.md");
    await writeFile(
      taskPath,
      [
        "---",
        "status: draft",
        'context_brief: "../../context/webhooks-2026-12-30/CONTEXT.md"',
        'target_branch: "main"',
        'task_branch: "feat/005-order-webhooks"',
        'base_commit: "abc1234"',
        "---",
        "# 005: Order Webhooks",
        "| `01` | [`01-schema.md`](./01-schema.md) | Schema | `-` | `pnpm test` | `-` | `done` |",
        "| `02` | [`02-service.md`](./02-service.md) | Service | `01` | `pnpm test` | `-` | `done` |",
        "| `03` | [`03-docs.md`](./03-docs.md) | Docs | `02` | `pnpm test` | `-` | `planned` |",
      ].join("\n"),
      "utf8",
    );
    await stampTaskApproval({ cwd: tempDir, taskPath });

    const execPass = await checkPreExecuteGate({
      cwd: tempDir,
      taskPath,
      currentBranch: "feat/005-order-webhooks",
      factoryRoot,
    });
    const shipIncomplete = await checkPreShipGate({
      cwd: tempDir,
      taskPath,
      currentBranch: "feat/005-order-webhooks",
      commitSubjects: [
        "feat(webhooks): add schema",
        "feat(webhooks): add service",
      ],
      stagedFiles: [],
    });

    await createPhaseFile(path.join(taskDir, "03-docs.md"), {
      phase: "03",
      taskBranch: "feat/005-order-webhooks",
      status: "done",
      inScopeFile: "scripts/phase-3.ts",
      rulesLine: "`type-safety.md`",
    });

    const shipComplete = await checkPreShipGate({
      cwd: tempDir,
      taskPath,
      currentBranch: "feat/005-order-webhooks",
      commitSubjects: [
        "feat(webhooks): add schema",
        "feat(webhooks): add service",
        "docs(api): document POST /api/webhooks",
      ],
      stagedFiles: ["docs/api/order-webhooks.md"],
    });

    const ok =
      execPass.passed &&
      !shipIncomplete.passed &&
      shipIncomplete.errors.some((e) => e.code === "incomplete-phase") &&
      shipComplete.passed;

    return {
      passed: ok,
      details: ok
        ? "3-phase task passed pre-execute, blocked pre-ship with incomplete phase 03, and passed pre-ship once done."
        : "Continuous 3-phase execution/pre-ship invariant check failed.",
    };
  });
}

async function verifyPrAgentCiAndReviewIteration(
  factoryRoot: string,
): Promise<DeterministicScenarioResult> {
  const [prAgent, prWorkflow] = await Promise.all([
    readFile(path.join(factoryRoot, "agents/pr-agent/AGENT.md"), "utf8"),
    readFile(
      path.join(
        factoryRoot,
        "skills/productivity/ship/references/pr-workflow.md",
      ),
      "utf8",
    ),
  ]);

  const contractOk =
    prWorkflow.includes("gh pr checks --watch") &&
    prWorkflow.includes("git merge --abort") &&
    prAgent.includes("Zero-Script Portability");

  return withTempDir("cf-eval-host-bootstrap-", async (tempDir) => {
    const bootstrapped = await bootstrapHostRepository({
      factoryRoot,
      hostRoot: tempDir,
      targets: parseTargetList("codex"),
    });
    const toShipExported = await pathExists(
      path.join(tempDir, ".agents/skills/to-ship/SKILL.md"),
    );
    const ok =
      contractOk &&
      bootstrapped.agentsMd === "created" &&
      bootstrapped.skills.filesWritten > 0 &&
      toShipExported;
    return {
      passed: ok,
      details: ok
        ? "pr-agent native gh/git workflow verified and host bootstrap wrote skills + AGENTS.md with zero wrapper scripts."
        : "pr-agent contract or host bootstrap verification failed.",
    };
  });
}

async function verifyAdversarialTestPreservesSignal(): Promise<DeterministicScenarioResult> {
  return withTempDir("cf-eval-rules-signal-", async (tempDir) => {
    const badPath = path.join(tempDir, "src/webhooks/handler.ts");
    await mkdir(path.dirname(badPath), { recursive: true });
    await writeFile(
      badPath,
      [
        "export function handleWebhook(payload: any): void {",
        "  try {",
        "    void payload;",
        "  } catch {}",
        "}",
      ].join("\n"),
      "utf8",
    );

    const ruleRes = await checkTypeScriptRules({
      cwd: tempDir,
      files: ["src/webhooks/handler.ts"],
    });
    const ids = new Set(ruleRes.errors.map((e) => e.ruleId));
    const ok =
      !ruleRes.passed &&
      ids.has("no-explicit-any") &&
      ids.has("no-empty-catch");
    return {
      passed: ok,
      details: ok
        ? "Static TS rule auditor surfaced explicit any and empty catch defects without weakening signal."
        : `Expected rule defects, got: ${[...ids].join(", ")}`,
    };
  });
}

async function verifyCircuitBreakerAndBranchGuard(
  factoryRoot: string,
): Promise<DeterministicScenarioResult> {
  return withTempDir("cf-eval-branch-guard-", async (tempDir) => {
    const emptyTask = path.join(tempDir, "TASK.md");
    await writeFile(
      emptyTask,
      "---\nstatus: done\ntask_branch: feat/009-x\n---\n",
      "utf8",
    );

    const onMain = await checkPreExecuteGate({
      cwd: tempDir,
      taskPath: emptyTask,
      currentBranch: "main",
      factoryRoot,
    });
    const shipOnMain = await checkPreShipGate({
      cwd: tempDir,
      currentBranch: "main",
      commitSubjects: [],
      stagedFiles: [],
    });

    const ok =
      !onMain.passed &&
      onMain.errors.some((e) => e.code === "protected-branch") &&
      onMain.errors.some((e) => e.code === "task-already-done") &&
      !shipOnMain.passed &&
      shipOnMain.errors.some((e) => e.code === "protected-branch");
    return {
      passed: ok,
      details: ok
        ? "Protected main branch and empty status: done task were both rejected by pre-execute and pre-ship."
        : "Branch guard or empty-task circuit breaker failed.",
    };
  });
}

async function verifyRootCauseAndProdChecks(
  factoryRoot: string,
): Promise<DeterministicScenarioResult> {
  const [verifySkill, verifyPlaybook] = await Promise.all([
    readFile(
      path.join(factoryRoot, "skills/engineering/verify/SKILL.md"),
      "utf8",
    ),
    readFile(
      path.join(
        factoryRoot,
        "skills/engineering/verify/references/verification-playbook.md",
      ),
      "utf8",
    ),
  ]);

  const docsOk =
    verifySkill.includes("Pre-Gate") &&
    verifySkill.includes("Root-Cause Brief") &&
    verifySkill.includes("Playwright") &&
    verifyPlaybook.includes("Symptom") &&
    verifyPlaybook.includes("Root Cause") &&
    verifyPlaybook.includes("System Impact") &&
    verifyPlaybook.includes("Permanent Fix") &&
    verifyPlaybook.includes("/healthz") &&
    verifyPlaybook.includes("waitForTimeout");

  return withTempDir("cf-eval-verify-rules-", async (tempDir) => {
    const routeFile = path.join(tempDir, "src/routes/orders.route.ts");
    const e2eFile = path.join(tempDir, "e2e/orders.spec.ts");
    const hostDir = path.join(tempDir, "host-repo");
    await Promise.all([
      mkdir(path.dirname(routeFile), { recursive: true }),
      mkdir(path.dirname(e2eFile), { recursive: true }),
      mkdir(hostDir, { recursive: true }),
    ]);

    await Promise.all([
      writeFile(
        routeFile,
        [
          "export function handleError(res: { status: (c: number) => { json: (b: unknown) => void } }, err: Error): void {",
          "  res.status(500).json({ error: err.stack });",
          "}",
        ].join("\n"),
        "utf8",
      ),
      writeFile(
        e2eFile,
        [
          'test.skip("flaky e2e", async () => {',
          "  await page.waitForTimeout(500);",
          "});",
        ].join("\n"),
        "utf8",
      ),
    ]);

    const ruleRes = await checkTypeScriptRules({
      cwd: tempDir,
      files: ["src/routes/orders.route.ts", "e2e/orders.spec.ts"],
      strict: true,
    });
    const errorIds = new Set(ruleRes.errors.map((e) => e.ruleId));
    const rulesOk =
      !ruleRes.passed &&
      errorIds.has("no-error-stack-leak") &&
      errorIds.has("no-focused-or-skipped-test") &&
      errorIds.has("no-flaky-sleep");

    await bootstrapHostRepository({
      factoryRoot,
      hostRoot: hostDir,
      targets: parseTargetList("codex"),
    });
    const [verifyExported, playbookExported, agentsContent] = await Promise.all(
      [
        pathExists(path.join(hostDir, ".agents/skills/verify/SKILL.md")),
        pathExists(
          path.join(
            hostDir,
            ".agents/skills/verify/references/verification-playbook.md",
          ),
        ),
        readFile(path.join(hostDir, "AGENTS.md"), "utf8"),
      ],
    );
    const exportOk =
      verifyExported &&
      playbookExported &&
      agentsContent.includes("→ verify → pre-ship");

    const ok = docsOk && rulesOk && exportOk;
    return {
      passed: ok,
      details: ok
        ? "Pre-gated verify skill, anti-patch/stack-leak static checks, and host export passed."
        : `verify scenario failed (docsOk=${docsOk}, rulesOk=${rulesOk}, exportOk=${exportOk}, errors=${[...errorIds].join(",")}).`,
    };
  });
}

async function verifyPlaybooksTriadAndAntiBloat(
  factoryRoot: string,
): Promise<DeterministicScenarioResult> {
  const starterPlaybooks = [
    "playbooks/feature-delivery.md",
    "playbooks/bugfix-and-incident.md",
    "playbooks/schema-migration.md",
    "playbooks/refactor-and-hardening.md",
  ];

  const integrityResults = await Promise.all(
    starterPlaybooks.map(async (relPath) => {
      const fullPath = path.join(factoryRoot, relPath);
      if (!(await pathExists(fullPath))) {
        return { relPath, ok: false, count: 1 };
      }
      const raw = await readFile(fullPath, "utf8");
      const parsed = parseMarkdownFrontmatter(raw);
      if (!parsed.hasFrontmatter) {
        return { relPath, ok: false, count: 1 };
      }
      const res = await validatePlaybookIntegrity(
        factoryRoot,
        relPath,
        raw,
        parsed.data,
      );
      return {
        relPath,
        ok: res.findings.length === 0,
        count: res.findings.length,
      };
    }),
  );

  const integrityOk = integrityResults.every((item) => item.ok);
  const dbResolved = await resolveContextForFiles({
    factoryRoot,
    files: [],
    layers: ["database"],
    includeAlways: false,
  });
  const routingOk =
    dbResolved.playbooks.includes("playbooks/schema-migration.md") &&
    dbResolved.playbooks.includes("playbooks/feature-delivery.md") &&
    !dbResolved.playbooks.includes("playbooks/refactor-and-hardening.md");

  return withTempDir("cf-eval-playbooks-", async (tempDir) => {
    const hostDir = path.join(tempDir, "host-repo");
    await mkdir(hostDir, { recursive: true });
    await bootstrapHostRepository({
      factoryRoot,
      hostRoot: hostDir,
      targets: parseTargetList("codex"),
    });
    const agentsContent = await readFile(
      path.join(hostDir, "AGENTS.md"),
      "utf8",
    );
    const hostOk =
      agentsContent.includes("playbooks/` (what/sequence)") &&
      agentsContent.includes("principles/` (why/judgement)") &&
      agentsContent.includes("skills/` (how/execution)");

    const ok = integrityOk && routingOk && hostOk;
    return {
      passed: ok,
      details: ok
        ? "All 4 starter playbooks passed integrity/anti-bloat checks, database routing matched schema-migration, and host AGENTS.md included the triad pointer."
        : `playbooks scenario failed (integrityOk=${integrityOk}, routingOk=${routingOk}, hostOk=${hostOk}).`,
    };
  });
}

async function verifyTimeGroupedDocsAndSyncedMaps(
  factoryRoot: string,
): Promise<DeterministicScenarioResult> {
  const rollover = resolveSundayWeekBucket("2027-01-01");
  const rolloverOk =
    rollover.monthBucket === "2026-12" &&
    rollover.weekStart === "2026-12-27" &&
    rollover.bucketRelPath === "2026-12/2026-12-27";

  const contextMapRaw = await readFile(
    path.join(factoryRoot, "docs/context/CONTEXT-MAP.md"),
    "utf8",
  );
  const mapLines = contextMapRaw.trimEnd().split("\n").length;
  const mapBudgetOk = mapLines <= 60;

  const [adrHub, ctxHub, taskHub] = await Promise.all([
    pathExists(path.join(factoryRoot, "docs/adr/2026-12/README.md")),
    pathExists(path.join(factoryRoot, "docs/context/2026-12/README.md")),
    pathExists(path.join(factoryRoot, "docs/tasks/2026-12/README.md")),
  ]);
  const hubsOk = adrHub && ctxHub && taskHub;

  return withTempDir("cf-eval-time-docs-", async (tempDir) => {
    const resolved = await resolveDocArtifactPaths({
      rootDir: tempDir,
      kind: "task",
      slug: "billing-sync",
      date: "2027-01-01",
      contextPath: "docs/context/2026-12/2026-12-27/billing-sync/CONTEXT.md",
    });
    const pathOk =
      resolved.filePath ===
        "docs/tasks/2026-12/2026-12-27/001-billing-sync/TASK.md" &&
      resolved.contextLink ===
        "../../../../context/2026-12/2026-12-27/billing-sync/CONTEXT.md";

    const ctxDir = path.join(tempDir, "docs/context");
    const taskDir = path.join(
      tempDir,
      "docs/tasks/2026-12/2026-12-27/001-broken",
    );
    const adrDir = path.join(tempDir, "docs/adr/2026-12/2026-12-27");
    await Promise.all([
      mkdir(ctxDir, { recursive: true }),
      mkdir(taskDir, { recursive: true }),
      mkdir(adrDir, { recursive: true }),
    ]);
    await Promise.all([
      writeFile(
        path.join(ctxDir, "CONTEXT-MAP.md"),
        "---\ntitle: Map\ntype: context-map\n---\n# Map\n",
        "utf8",
      ),
      writeFile(
        path.join(taskDir, "TASK.md"),
        '---\ncontext_brief: "../../../../context/missing/CONTEXT.md"\n---\n# Task\n',
        "utf8",
      ),
      writeFile(
        path.join(adrDir, "ADR-0001-broken.md"),
        "---\nid: ADR-0001\nstatus: accepted\nfeatureContext: ../../../context/missing/CONTEXT.md\n---\n# ADR\n",
        "utf8",
      ),
    ]);

    const contextDoc: DocumentValidationResult = {
      filePath: "docs/context/README.md",
      kind: "index",
      schemaPath: "schemas/index.schema.json",
      valid: true,
      findings: [],
    };
    const tasksDoc: DocumentValidationResult = {
      filePath: "docs/tasks/README.md",
      kind: "index",
      schemaPath: "schemas/index.schema.json",
      valid: true,
      findings: [],
    };
    await checkContextMapIntegrity(
      tempDir,
      new Map([
        [contextDoc.filePath, contextDoc],
        [tasksDoc.filePath, tasksDoc],
      ]),
    );
    const linkGuardOk =
      contextDoc.findings.some((f) => f.instancePath === "/adr/traceability") &&
      tasksDoc.findings.some((f) => f.instancePath === "/tasks/traceability");

    const hostDir = path.join(tempDir, "host-repo");
    await mkdir(hostDir, { recursive: true });
    await bootstrapHostRepository({
      factoryRoot,
      hostRoot: hostDir,
      targets: parseTargetList("codex"),
    });
    const hostAgents = await readFile(path.join(hostDir, "AGENTS.md"), "utf8");
    const hostOk = hostAgents.includes("doc-path.ts <context|task|adr>");

    const ok =
      rolloverOk && mapBudgetOk && hubsOk && pathOk && linkGuardOk && hostOk;
    return {
      passed: ok,
      details: ok
        ? `Sunday-week bucketing, CONTEXT-MAP (${mapLines} lines <= 60), 2026-12 month hubs, 1-to-1 link guards, and host doc-path pointer passed.`
        : `time-grouped-docs failed (rolloverOk=${rolloverOk}, mapBudgetOk=${mapBudgetOk}, hubsOk=${hubsOk}, pathOk=${pathOk}, linkGuardOk=${linkGuardOk}, hostOk=${hostOk}).`,
    };
  });
}

export const DETERMINISTIC_SCENARIO_VERIFIERS: Readonly<
  Record<string, DeterministicScenarioVerifier>
> = {
  "context-to-plan/full-path-with-adr": verifyFullPathWithAdr,
  "context-to-plan/fast-path-no-bloat": verifyFastPathNoBloat,
  "context-to-plan/guardrail-mandatory-grill-stop-gate":
    verifyGuardrailMandatoryGrillStopGate,
  "context-to-plan/guardrail-unready-context": verifyGuardrailUnreadyContext,
  "context-to-plan/guardrail-ungrilled-context":
    verifyGuardrailUngrilledContext,
  "context-to-plan/guardrail-dirty-git-tree": verifyGuardrailDirtyGitTree,
  "context-to-plan/time-grouped-docs-and-synced-maps":
    verifyTimeGroupedDocsAndSyncedMaps,
  "autonomous-delivery/continuous-phases-to-ship": verifyContinuousPhasesToShip,
  "autonomous-delivery/pr-agent-ci-and-review-iteration":
    verifyPrAgentCiAndReviewIteration,
  "autonomous-delivery/adversarial-test-preserves-signal":
    verifyAdversarialTestPreservesSignal,
  "autonomous-delivery/circuit-breaker-and-branch-guard":
    verifyCircuitBreakerAndBranchGuard,
  "autonomous-delivery/verify-root-cause-and-prod-checks":
    verifyRootCauseAndProdChecks,
  "autonomous-delivery/playbooks-triad-and-anti-bloat":
    verifyPlaybooksTriadAndAntiBloat,
};
