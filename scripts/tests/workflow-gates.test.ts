import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import {
  checkPreExecuteGate,
  checkPrePlanGate,
  checkPreShipGate,
  isConventionalCommitSubject,
  isSecretFilename,
  stampTaskApproval,
} from "../lib/gates/workflow-gates.ts";
import { checkTypeScriptRules } from "../lib/rules/ts-rule-checker.ts";
import { classifyStagedPaths } from "../lib/staged-checks.ts";
import { resolveFactoryRoot } from "../lib/utils/paths.ts";

async function scaffoldValidTaskFixture(
  tempDir: string,
  options?: {
    readonly phaseStatus?: string;
    readonly includeServiceRule?: boolean;
    readonly secret?: string;
  },
): Promise<{
  readonly contextPath: string;
  readonly taskPath: string;
  readonly phasePath: string;
}> {
  const contextDir = path.join(tempDir, "docs/context/orders-2026-12-30");
  const taskDir = path.join(tempDir, "docs/tasks/001-orders-2026-12-30");
  await mkdir(contextDir, { recursive: true });
  await mkdir(taskDir, { recursive: true });

  const contextPath = path.join(contextDir, "CONTEXT.md");
  await writeFile(
    contextPath,
    [
      "---",
      "feature: orders",
      "date: 2026-12-30",
      "status: ready",
      "grill_status: completed",
      "---",
      "# Context: Orders",
      "## 1. Goal",
      "- **Problem:** Add order creation service.",
      "- **Scope:** Implement `src/orders/order.service.ts`.",
    ].join("\n"),
    "utf8",
  );

  const phasePath = path.join(taskDir, "01-order-service.md");
  const rulesLine =
    options?.includeServiceRule === false
      ? "- **Applicable Rules & Principles:** `type-safety.md`"
      : "- **Applicable Rules & Principles:** `service-layer.md`, `observability-and-logging.md`, `security-and-auth.md`, `type-safety.md`";
  await writeFile(
    phasePath,
    [
      "---",
      'title: "Order Service"',
      "type: phase",
      'parent: "./TASK.md"',
      'phase: "01"',
      'task_branch: "feat/001-orders"',
      'base_commit: "abc1234"',
      `status: ${options?.phaseStatus ?? "planned"}`,
      'commit: ""',
      "---",
      "# Phase 01: Order Service",
      "## Objective",
      "- Implement order creation service.",
      "## Scope & Files",
      "- **In Scope:**",
      "  - `src/orders/order.service.ts`: Order creation logic.",
      "- **Out of Scope:**",
      "  - HTTP routes.",
      rulesLine,
      "## Tasks",
      "- [ ] 01.1: Create `src/orders/order.service.ts`.",
      "## Verification",
      "- **Checks:** `pnpm typecheck && pnpm test`",
    ].join("\n"),
    "utf8",
  );

  const taskPath = path.join(taskDir, "TASK.md");
  await writeFile(
    taskPath,
    [
      "---",
      'title: "Orders"',
      "type: task",
      'task_id: "001"',
      "status: draft",
      'context_brief: "../../context/orders-2026-12-30/CONTEXT.md"',
      'target_branch: "main"',
      'task_branch: "feat/001-orders"',
      'base_commit: "abc1234"',
      "---",
      "# 001: Orders",
      "## 3. Phases",
      "| Phase | File | Goal | Depends On | Verification | Commit | Status |",
      "| ----- | ---- | ---- | ---------- | ------------ | ------ | ------ |",
      "| `01` | [`01-order-service.md`](./01-order-service.md) | Order service | `-` | `pnpm test` | `-` | `planned` |",
    ].join("\n"),
    "utf8",
  );

  await stampTaskApproval({
    cwd: tempDir,
    taskPath,
    approvedBy: "maintainer",
    approvedAt: "2026-12-30",
    secret: options?.secret,
  });

  return { contextPath, taskPath, phasePath };
}

test("isConventionalCommitSubject enforces rules/global/git-commit.md", () => {
  assert.equal(
    isConventionalCommitSubject("feat(scripts): add context resolver"),
    true,
  );
  assert.equal(
    isConventionalCommitSubject("docs: update ADR-0008 links"),
    true,
  );
  assert.equal(
    isConventionalCommitSubject("fix(api)!: reject invalid token"),
    true,
  );

  assert.equal(isConventionalCommitSubject("Feat/008 branch title"), false);
  assert.equal(isConventionalCommitSubject("feat: trailing period."), false);
  assert.equal(isConventionalCommitSubject("feat: Uppercase word"), false);
  assert.equal(isConventionalCommitSubject("style: unsupported type"), false);
  assert.equal(isConventionalCommitSubject(`feat: ${"a".repeat(70)}`), false);
});

test("isSecretFilename flags .env and private keys while allowing .env.example", () => {
  assert.equal(isSecretFilename(".env"), true);
  assert.equal(isSecretFilename("apps/api/.env.local"), true);
  assert.equal(isSecretFilename("certs/server.key"), true);
  assert.equal(isSecretFilename(".env.example"), false);
  assert.equal(isSecretFilename("src/config/env.ts"), false);
});

test("classifyStagedPaths selects format, strict-validation, and secret checks", () => {
  const checks = classifyStagedPaths([
    "docs/context/CONTEXT-MAP.md",
    "scripts/validate.ts",
    "images/mock.png",
    ".env.local",
  ]);

  assert.deepEqual(checks.formatting, [
    "docs/context/CONTEXT-MAP.md",
    "scripts/validate.ts",
  ]);
  assert.equal(checks.requiresStrictValidation, true);
  assert.deepEqual(checks.secretPaths, [".env.local"]);
});

test("ordinary non-content staged changes skip strict validation", () => {
  const checks = classifyStagedPaths([
    ".github/workflows/ci.yml",
    "package.json",
  ]);
  assert.equal(checks.requiresStrictValidation, false);
  assert.deepEqual(checks.formatting, [
    ".github/workflows/ci.yml",
    "package.json",
  ]);
});

test("checkPrePlanGate blocks pending grill_status, empty stubs, and allows auto-clear", async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), "cf-gates-"));
  try {
    const draftPath = path.join(tempDir, "CONTEXT-draft.md");
    await writeFile(
      draftPath,
      "---\nstatus: ready\ngrill_status: pending\n---\n# Brief\n- Problem: x\n- Scope: y\n",
      "utf8",
    );
    const failed = await checkPrePlanGate({
      cwd: tempDir,
      contextPath: draftPath,
    });
    assert.equal(failed.passed, false);
    assert.ok(failed.errors.some((e) => e.code === "grill-pending"));

    const emptyStubPath = path.join(tempDir, "CONTEXT-empty.md");
    await writeFile(
      emptyStubPath,
      "---\nstatus: ready\ngrill_status: auto-clear\n---\n# Brief\n",
      "utf8",
    );
    const emptyRes = await checkPrePlanGate({
      cwd: tempDir,
      contextPath: emptyStubPath,
    });
    assert.equal(emptyRes.passed, false);
    assert.ok(emptyRes.errors.some((e) => e.code === "empty-context"));

    const autoClearPath = path.join(tempDir, "CONTEXT-autoclear.md");
    await writeFile(
      autoClearPath,
      "---\nstatus: ready\ngrill_status: auto-clear\n---\n# Brief\n- Problem: clear task\n- Scope: single module\n",
      "utf8",
    );
    const autoClearRes = await checkPrePlanGate({
      cwd: tempDir,
      contextPath: autoClearPath,
    });
    assert.equal(autoClearRes.passed, true);

    const longReadyPath = path.join(tempDir, "CONTEXT-long.md");
    const filler = Array.from({ length: 125 }, (_, i) => `- line ${i}`).join(
      "\n",
    );
    await writeFile(
      longReadyPath,
      `---\nstatus: ready\ngrill_status: completed\n---\n${filler}\n`,
      "utf8",
    );

    const warnOnly = await checkPrePlanGate({
      cwd: tempDir,
      contextPath: longReadyPath,
      strict: false,
    });
    assert.equal(warnOnly.passed, true);
    assert.equal(warnOnly.warnings.length, 1);

    const strictFail = await checkPrePlanGate({
      cwd: tempDir,
      contextPath: longReadyPath,
      strict: true,
    });
    assert.equal(strictFail.passed, false);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test("checkPreExecuteGate rejects empty TASK.md with status: done and missing context/phases", async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), "cf-empty-task-"));
  try {
    const emptyTaskPath = path.join(tempDir, "TASK.md");
    await writeFile(
      emptyTaskPath,
      "---\nstatus: done\ntask_branch: feat/001-empty\n---\n",
      "utf8",
    );

    const res = await checkPreExecuteGate({
      cwd: tempDir,
      taskPath: emptyTaskPath,
      currentBranch: "feat/001-empty",
      factoryRoot: resolveFactoryRoot(),
    });
    assert.equal(res.passed, false);
    const codes = new Set(res.errors.map((e) => e.code));
    assert.ok(codes.has("task-already-done"));
    assert.ok(codes.has("missing-context-brief"));
    assert.ok(codes.has("missing-phases"));
    assert.ok(codes.has("missing-approval-hash"));
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test("checkPreExecuteGate verifies plan_hash, allows progress updates, blocks tampering, and enforces HMAC", async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), "cf-receipt-"));
  const factoryRoot = resolveFactoryRoot();
  try {
    const { taskPath, phasePath } = await scaffoldValidTaskFixture(tempDir, {
      secret: "human-only-secret",
    });

    const validExec = await checkPreExecuteGate({
      cwd: tempDir,
      taskPath,
      currentBranch: "feat/001-orders",
      factoryRoot,
      approvalSecret: "human-only-secret",
      requireHmac: true,
    });
    assert.equal(validExec.passed, true);

    const wrongSecret = await checkPreExecuteGate({
      cwd: tempDir,
      taskPath,
      currentBranch: "feat/001-orders",
      factoryRoot,
      approvalSecret: "wrong-secret",
      requireHmac: true,
    });
    assert.equal(wrongSecret.passed, false);
    assert.ok(
      wrongSecret.errors.some((e) => e.code === "invalid-approval-hmac"),
    );

    // Updating volatile progress fields (phase status/commit, task checkbox) preserves plan_hash.
    const phaseRaw = await readFile(phasePath, "utf8");
    await writeFile(
      phasePath,
      phaseRaw
        .replace("status: planned", "status: done")
        .replace('commit: ""', 'commit: "def5678"')
        .replace("- [ ] 01.1:", "- [x] 01.1:"),
      "utf8",
    );
    const afterProgress = await checkPreExecuteGate({
      cwd: tempDir,
      taskPath,
      currentBranch: "feat/001-orders",
      factoryRoot,
      approvalSecret: "human-only-secret",
      requireHmac: true,
    });
    assert.equal(afterProgress.passed, true);

    // Tampering with phase scope/tasks breaks approved_plan_hash immediately.
    await writeFile(
      phasePath,
      `${phaseRaw}\n- [ ] 01.2: Sneaky unapproved task.\n`,
      "utf8",
    );
    const afterTamper = await checkPreExecuteGate({
      cwd: tempDir,
      taskPath,
      currentBranch: "feat/001-orders",
      factoryRoot,
    });
    assert.equal(afterTamper.passed, false);
    assert.ok(afterTamper.errors.some((e) => e.code === "plan-hash-mismatch"));
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test("checkPreExecuteGate blocks phases missing resolved domain rules for In Scope files", async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), "cf-phase-rules-"));
  try {
    const { taskPath } = await scaffoldValidTaskFixture(tempDir, {
      includeServiceRule: false,
    });
    const res = await checkPreExecuteGate({
      cwd: tempDir,
      taskPath,
      currentBranch: "feat/001-orders",
      factoryRoot: resolveFactoryRoot(),
    });
    assert.equal(res.passed, false);
    assert.ok(res.errors.some((e) => e.code === "missing-phase-rules"));
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test("checkPreShipGate enforces phase completion, commits, secrets, and TS rule checks", async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), "cf-ship-"));
  try {
    const { taskPath, phasePath } = await scaffoldValidTaskFixture(tempDir, {
      phaseStatus: "planned",
    });

    const incompleteShip = await checkPreShipGate({
      cwd: tempDir,
      taskPath,
      currentBranch: "feat/001-orders",
      commitSubjects: ["feat(orders): add service"],
      stagedFiles: [],
    });
    assert.equal(incompleteShip.passed, false);
    assert.ok(incompleteShip.errors.some((e) => e.code === "incomplete-phase"));

    // Mark phase done and test TS rule violation blocking pre-ship.
    const phaseRaw = await readFile(phasePath, "utf8");
    await writeFile(
      phasePath,
      phaseRaw.replace("status: planned", "status: done"),
      "utf8",
    );

    const badTsPath = path.join(tempDir, "src/bad.ts");
    await mkdir(path.dirname(badTsPath), { recursive: true });
    await writeFile(badTsPath, "export const x: any = 1;\n", "utf8");
    const badRules = await checkTypeScriptRules({
      cwd: tempDir,
      files: ["src/bad.ts"],
    });

    const badShip = await checkPreShipGate({
      cwd: tempDir,
      taskPath,
      currentBranch: "feat/001-orders",
      commitSubjects: ["bad commit message"],
      stagedFiles: [".env.local"],
      tsRuleResult: badRules,
    });
    assert.equal(badShip.passed, false);
    const badCodes = new Set(badShip.errors.map((e) => e.code));
    assert.ok(badCodes.has("invalid-commit-subject"));
    assert.ok(badCodes.has("secret-file"));
    assert.ok(badCodes.has("ts-rule-violation"));

    const goodShip = await checkPreShipGate({
      cwd: tempDir,
      taskPath,
      currentBranch: "feat/001-orders",
      commitSubjects: ["feat(scripts): add deterministic gates"],
      stagedFiles: ["scripts/check-gates.ts", ".env.example"],
    });
    assert.equal(goodShip.passed, true);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test("checkPrePlanGate blocks proposed or missing linked ADRs and allows user-opted-out", async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), "cf-adr-gate-"));
  try {
    const adrPath = path.join(tempDir, "ADR-0001-fork.md");
    await writeFile(
      adrPath,
      "---\nid: ADR-0001\nstatus: proposed\n---\n# ADR\n",
      "utf8",
    );
    const ctxPath = path.join(tempDir, "CONTEXT.md");
    await writeFile(
      ctxPath,
      [
        "---",
        "status: ready",
        "grill_status: user-opted-out",
        "---",
        "# Brief",
        "- Problem: Add ADR test.",
        "- [ADR](./ADR-0001-fork.md)",
      ].join("\n"),
      "utf8",
    );

    const proposedRes = await checkPrePlanGate({
      cwd: tempDir,
      contextPath: ctxPath,
    });
    assert.equal(proposedRes.passed, false);
    assert.ok(proposedRes.errors.some((e) => e.code === "adr-not-accepted"));

    await writeFile(
      adrPath,
      "---\nid: ADR-0001\nstatus: accepted\n---\n# ADR\n",
      "utf8",
    );
    const acceptedRes = await checkPrePlanGate({
      cwd: tempDir,
      contextPath: ctxPath,
    });
    assert.equal(acceptedRes.passed, true);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test("checkPreExecuteGate blocks draft TASK.md, protected branches, and detached HEAD", async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), "cf-draft-"));
  try {
    const taskPath = path.join(tempDir, "TASK.md");
    await writeFile(
      taskPath,
      "---\nstatus: draft\ntask_branch: feat/008-test\n---\n# Task\n",
      "utf8",
    );

    const draftRes = await checkPreExecuteGate({
      cwd: tempDir,
      taskPath,
      currentBranch: "feat/008-test",
    });
    assert.equal(draftRes.passed, false);
    assert.ok(draftRes.errors.some((e) => e.code === "task-not-approved"));

    const onMainRes = await checkPreExecuteGate({
      cwd: tempDir,
      taskPath,
      currentBranch: "main",
    });
    assert.equal(onMainRes.passed, false);
    assert.ok(onMainRes.errors.some((e) => e.code === "protected-branch"));

    const detachedRes = await checkPreExecuteGate({
      cwd: tempDir,
      taskPath,
      currentBranch: undefined,
    });
    assert.equal(detachedRes.passed, false);
    assert.ok(detachedRes.errors.some((e) => e.code === "detached-head"));
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test("CLI end-to-end: host repo approve-task, pre-execute (--require-hmac), and pre-ship gate", async () => {
  const hostDir = await mkdtemp(path.join(os.tmpdir(), "cf-host-cli-"));
  const factoryRoot = resolveFactoryRoot();
  const approveCli = path.join(factoryRoot, "scripts/approve-task.ts");
  const gateCli = path.join(factoryRoot, "scripts/check-gates.ts");

  try {
    const git = (args: string[]): string =>
      execFileSync("git", args, { cwd: hostDir, encoding: "utf8" });

    git(["init", "-b", "main"]);
    git(["config", "user.name", "Test User"]);
    git(["config", "user.email", "test@example.com"]);
    await writeFile(path.join(hostDir, "README.md"), "# Host App\n", "utf8");
    git(["add", "README.md"]);
    git(["commit", "-m", "chore: initial commit"]);
    const baseSha = git(["rev-parse", "--short", "HEAD"]).trim();
    git(["checkout", "-b", "feat/001-orders"]);

    const { taskPath, phasePath } = await scaffoldValidTaskFixture(hostDir);
    const taskRaw = await readFile(taskPath, "utf8");
    await writeFile(
      taskPath,
      taskRaw.replace('base_commit: "abc1234"', `base_commit: "${baseSha}"`),
      "utf8",
    );

    const envWithSecret = {
      ...process.env,
      CONTEXT_FACTORY_APPROVAL_SECRET: "host-top-secret",
    };

    const approveOut = execFileSync(
      process.execPath,
      [approveCli, "--task", taskPath, "--by", "host-dev"],
      { cwd: hostDir, encoding: "utf8", env: envWithSecret },
    );
    assert.match(approveOut, /APPROVED \[feat\/001-orders\] .*hmac=signed/);

    const preExecOut = execFileSync(
      process.execPath,
      [gateCli, "--gate", "pre-execute", "--task", taskPath, "--require-hmac"],
      { cwd: hostDir, encoding: "utf8", env: envWithSecret },
    );
    assert.match(preExecOut, /PASS \[pre-execute\]/);

    // pre-ship fails while phase 01 is still planned.
    const incompleteShip = spawnSync(
      process.execPath,
      [gateCli, "--gate", "pre-ship", "--task", taskPath],
      { cwd: hostDir, encoding: "utf8" },
    );
    assert.equal(incompleteShip.status, 1);
    assert.match(incompleteShip.stdout, /incomplete-phase/);

    // Mark phase done, add a clean TS file, commit conventionally -> pre-ship passes.
    const phaseRaw = await readFile(phasePath, "utf8");
    await writeFile(
      phasePath,
      phaseRaw.replace("status: planned", "status: done"),
      "utf8",
    );
    await mkdir(path.join(hostDir, "src/orders"), { recursive: true });
    await writeFile(
      path.join(hostDir, "src/orders/order.service.ts"),
      "export function createOrder(id: string): { readonly id: string } { return { id }; }\n",
      "utf8",
    );
    git(["add", "."]);
    git(["commit", "-m", "feat(orders): implement order service"]);

    const preShipPass = execFileSync(
      process.execPath,
      [gateCli, "--gate", "pre-ship", "--task", taskPath],
      { cwd: hostDir, encoding: "utf8" },
    );
    assert.match(preShipPass, /PASS \[pre-ship\]/);

    // Introduce explicit any in host repo -> pre-ship CLI rejects immediately.
    await writeFile(
      path.join(hostDir, "src/orders/order.service.ts"),
      "export function createOrder(id: any): unknown { return id; }\n",
      "utf8",
    );
    const badRulesShip = spawnSync(
      process.execPath,
      [gateCli, "--gate", "pre-ship", "--task", taskPath],
      { cwd: hostDir, encoding: "utf8" },
    );
    assert.equal(badRulesShip.status, 1);
    assert.match(badRulesShip.stdout, /ts-rule-violation/);
  } finally {
    await rm(hostDir, { recursive: true, force: true });
  }
});
