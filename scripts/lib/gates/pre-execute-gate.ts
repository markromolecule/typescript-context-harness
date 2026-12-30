import { readFile } from "node:fs/promises";
import path from "node:path";

import { parseMarkdownFrontmatter } from "../parsers/frontmatter.ts";
import { resolveContextForFiles } from "../routing/context-resolver.ts";
import { pathExists, toPosixRelative } from "../utils/fs.ts";
import { getStringField } from "../utils/records.ts";
import {
  computePlanHash,
  extractDeclaredPhasePaths,
  verifyApprovalHmac,
} from "./approval-receipt.ts";
import {
  countLines,
  finalizeGateResult,
  LINE_BUDGETS,
  type GateFinding,
  type GateResult,
} from "./gate-helpers.ts";
import { PROTECTED_BRANCHES } from "./git-hygiene.ts";
import { checkPrePlanGate } from "./pre-plan-gate.ts";

const TS_EXT_PATTERN = /\.[cm]?tsx?$/i;

export interface PreExecuteGateOptions {
  readonly cwd: string;
  readonly taskPath: string;
  readonly currentBranch: string | undefined;
  readonly factoryRoot?: string | undefined;
  readonly approvalSecret?: string | undefined;
  readonly requireHmac?: boolean | undefined;
  readonly strict?: boolean | undefined;
}

function extractSection(body: string, headingName: string): string {
  const lines = body.replace(/\r\n/g, "\n").split("\n");
  const escaped = headingName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const headingRegex = new RegExp(`^##\\s+${escaped}\\b`, "i");
  const collected: string[] = [];
  let active = false;

  for (const line of lines) {
    if (/^##\s+/.test(line)) {
      if (active) {
        break;
      }
      if (headingRegex.test(line)) {
        active = true;
      }
      continue;
    }
    if (active) {
      collected.push(line);
    }
  }

  return collected.join("\n").trim();
}

function extractInScopeFilePaths(scopeSection: string): string[] {
  const lines = scopeSection.split("\n");
  const paths = new Set<string>();
  let inScopeBlock = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (/^-\s+\*\*In Scope:\*\*/i.test(trimmed)) {
      inScopeBlock = true;
      continue;
    }
    if (/^-\s+\*\*(?:Out of Scope|Applicable Rules)/i.test(trimmed)) {
      inScopeBlock = false;
      continue;
    }
    if (!inScopeBlock) {
      continue;
    }
    for (const match of trimmed.matchAll(/`([^`]+)`/g)) {
      const token = (match[1] ?? "").trim();
      if (
        token.length === 0 ||
        token.includes(" ") ||
        token.includes("<") ||
        token.includes("*") ||
        token.includes("{") ||
        token.includes(":") ||
        !token.includes("/")
      ) {
        continue;
      }
      paths.add(token);
    }
  }

  return [...paths];
}

async function validatePhaseFiles(options: {
  readonly cwd: string;
  readonly taskBranch: string | undefined;
  readonly taskBody: string;
  readonly phasePaths: readonly string[];
  readonly factoryRoot: string | undefined;
  readonly errors: GateFinding[];
}): Promise<boolean> {
  const { cwd, taskBranch, taskBody, phasePaths, factoryRoot, errors } =
    options;
  let allExist = true;

  for (const phasePath of phasePaths) {
    const relPhasePath = toPosixRelative(cwd, phasePath);
    if (!(await pathExists(phasePath))) {
      allExist = false;
      errors.push({
        code: "missing-phase-file",
        filePath: relPhasePath,
        message: `Declared phase file "${relPhasePath}" does not exist.`,
      });
      continue;
    }

    const raw = await readFile(phasePath, "utf8");
    const parsed = parseMarkdownFrontmatter(raw);
    if (!parsed.hasFrontmatter) {
      errors.push({
        code: "phase-invalid-frontmatter",
        filePath: relPhasePath,
        message: `Phase file "${relPhasePath}" is missing YAML frontmatter.`,
      });
      continue;
    }

    const phaseType = getStringField(parsed.data, "type");
    if (phaseType !== "phase") {
      errors.push({
        code: "phase-invalid-frontmatter",
        filePath: relPhasePath,
        message: `Phase file "${relPhasePath}" must declare frontmatter "type: phase".`,
      });
    }

    const phaseBranch = getStringField(parsed.data, "task_branch");
    if (
      taskBranch !== undefined &&
      phaseBranch !== undefined &&
      phaseBranch !== taskBranch
    ) {
      errors.push({
        code: "phase-branch-mismatch",
        filePath: relPhasePath,
        message: `Phase "${relPhasePath}" task_branch "${phaseBranch}" does not match TASK.md "${taskBranch}".`,
      });
    }

    const objective = extractSection(parsed.body, "Objective");
    const scope = extractSection(parsed.body, "Scope & Files");
    const tasks = extractSection(parsed.body, "Tasks");
    const verification = extractSection(parsed.body, "Verification");

    if (
      objective.length === 0 ||
      scope.length === 0 ||
      !/-\s+\[[ xX]\]\s+/.test(tasks) ||
      verification.length === 0
    ) {
      errors.push({
        code: "phase-incomplete-structure",
        filePath: relPhasePath,
        message: `Phase "${relPhasePath}" must have non-empty Objective, Scope & Files, checklist Tasks, and Verification sections.`,
      });
    }

    if (factoryRoot !== undefined && scope.length > 0) {
      const inScopePaths = extractInScopeFilePaths(scope);
      if (inScopePaths.length > 0) {
        const resolved = await resolveContextForFiles({
          factoryRoot,
          files: inScopePaths,
          includeAlways: false,
        });
        const requiredRules = new Set(
          resolved.directDomainRules.filter((rule) =>
            rule.startsWith("rules/typescript/"),
          ),
        );
        if (inScopePaths.some((filePath) => TS_EXT_PATTERN.test(filePath))) {
          requiredRules.add("rules/typescript/common/type-safety.md");
        }
        const combinedRuleRefs = `${scope}\n${taskBody}`;
        const missingRules = [...requiredRules].sort().filter((rulePath) => {
          const baseName = path.posix.basename(rulePath);
          return (
            !combinedRuleRefs.includes(rulePath) &&
            !combinedRuleRefs.includes(baseName)
          );
        });
        if (missingRules.length > 0) {
          errors.push({
            code: "missing-phase-rules",
            filePath: relPhasePath,
            message: `Phase "${relPhasePath}" is missing resolved rule reference(s) for In Scope files: ${missingRules.join(", ")}.`,
          });
        }
      }
    }
  }

  return allExist;
}

/**
 * Verifies pre-execute invariants: `TASK.md` is `approved` or `in-progress`
 * (never `draft` or `done`), links a ready `CONTEXT.md`, declares valid phase
 * files with resolved rule coverage, matches active `task_branch`, and passes
 * SHA-256 `approved_plan_hash` (plus optional HMAC) verification.
 */
export async function checkPreExecuteGate(
  options: PreExecuteGateOptions,
): Promise<GateResult> {
  const errors: GateFinding[] = [];
  const warnings: GateFinding[] = [];
  const strict = options.strict ?? false;
  const fullTaskPath = path.resolve(options.cwd, options.taskPath);
  const relTaskPath = toPosixRelative(options.cwd, fullTaskPath);

  if (!(await pathExists(fullTaskPath))) {
    errors.push({
      code: "missing-task",
      filePath: relTaskPath,
      message: `TASK.md not found at "${relTaskPath}".`,
    });
    return finalizeGateResult("pre-execute", errors, warnings, strict);
  }

  const raw = await readFile(fullTaskPath, "utf8");
  const parsed = parseMarkdownFrontmatter(raw);
  if (!parsed.hasFrontmatter) {
    errors.push({
      code: "missing-frontmatter",
      filePath: relTaskPath,
      message: `Missing YAML frontmatter in "${relTaskPath}".`,
    });
    return finalizeGateResult("pre-execute", errors, warnings, strict);
  }

  const status = getStringField(parsed.data, "status");
  if (status === "done") {
    errors.push({
      code: "task-already-done",
      filePath: relTaskPath,
      message: `TASK.md status is "done" (pre-execute requires "approved" or "in-progress").`,
    });
  } else if (status !== "approved" && status !== "in-progress") {
    errors.push({
      code: "task-not-approved",
      filePath: relTaskPath,
      message: `TASK.md status is "${status ?? "missing"}" (must be "approved" or "in-progress" before execution).`,
    });
  }

  const taskBranch = getStringField(parsed.data, "task_branch");
  if (taskBranch === undefined || taskBranch.trim().length === 0) {
    errors.push({
      code: "missing-task-branch",
      filePath: relTaskPath,
      message: `TASK.md is missing required "task_branch" frontmatter.`,
    });
  }

  const targetBranch = getStringField(parsed.data, "target_branch");
  if (targetBranch === undefined || targetBranch.trim().length === 0) {
    errors.push({
      code: "missing-target-branch",
      filePath: relTaskPath,
      message: `TASK.md is missing required "target_branch" frontmatter.`,
    });
  }

  const baseCommit = getStringField(parsed.data, "base_commit");
  if (baseCommit === undefined || baseCommit.trim().length === 0) {
    errors.push({
      code: "missing-base-commit",
      filePath: relTaskPath,
      message: `TASK.md is missing required "base_commit" frontmatter.`,
    });
  }

  if (
    options.currentBranch === undefined ||
    options.currentBranch.trim().length === 0
  ) {
    errors.push({
      code: "detached-head",
      message: "Git HEAD is detached; switch to the task branch first.",
    });
  } else if (PROTECTED_BRANCHES.has(options.currentBranch)) {
    errors.push({
      code: "protected-branch",
      message: `Refusing to execute on protected branch "${options.currentBranch}".`,
    });
  } else if (taskBranch !== undefined && options.currentBranch !== taskBranch) {
    errors.push({
      code: "branch-mismatch",
      filePath: relTaskPath,
      message: `Active branch "${options.currentBranch}" does not match TASK.md task_branch "${taskBranch}".`,
    });
  }

  const taskDir = path.dirname(fullTaskPath);
  const contextBrief = getStringField(parsed.data, "context_brief");
  let resolvedContextPath: string | undefined;
  if (contextBrief === undefined || contextBrief.trim().length === 0) {
    errors.push({
      code: "missing-context-brief",
      filePath: relTaskPath,
      message: `TASK.md is missing required "context_brief" frontmatter.`,
    });
  } else {
    resolvedContextPath = path.resolve(taskDir, contextBrief);
    const contextGate = await checkPrePlanGate({
      cwd: options.cwd,
      contextPath: resolvedContextPath,
      strict: false,
    });
    if (!contextGate.passed) {
      errors.push({
        code: "invalid-context-brief",
        filePath: toPosixRelative(options.cwd, resolvedContextPath),
        message: `Linked CONTEXT.md failed pre-plan checks: ${contextGate.errors.map((e) => e.code).join(", ")}.`,
      });
    }
  }

  const phasePaths = extractDeclaredPhasePaths(taskDir, parsed.body);
  let allPhasesExist = false;
  if (phasePaths.length === 0) {
    errors.push({
      code: "missing-phases",
      filePath: relTaskPath,
      message: `TASK.md declares zero phase files (expected links like 01-<slug>.md).`,
    });
  } else {
    allPhasesExist = await validatePhaseFiles({
      cwd: options.cwd,
      taskBranch,
      taskBody: parsed.body,
      phasePaths,
      factoryRoot: options.factoryRoot,
      errors,
    });
  }

  const approvedHash = getStringField(parsed.data, "approved_plan_hash");
  if (approvedHash === undefined || approvedHash.trim().length === 0) {
    errors.push({
      code: "missing-approval-hash",
      filePath: relTaskPath,
      message: `TASK.md is missing "approved_plan_hash" (run scripts/approve-task.ts after user approval).`,
    });
  } else if (
    resolvedContextPath !== undefined &&
    (await pathExists(resolvedContextPath)) &&
    allPhasesExist &&
    phasePaths.length > 0
  ) {
    const computedHash = await computePlanHash({
      contextPath: resolvedContextPath,
      taskPath: fullTaskPath,
      phasePaths,
    });
    if (approvedHash.trim() !== computedHash) {
      errors.push({
        code: "plan-hash-mismatch",
        filePath: relTaskPath,
        message: `TASK.md plan changed after approval (expected ${approvedHash.trim().slice(0, 12)}, actual ${computedHash.slice(0, 12)}); re-approve via scripts/approve-task.ts.`,
      });
    }

    const secret = options.approvalSecret?.trim();
    const hmacRequired =
      options.requireHmac === true ||
      (secret !== undefined && secret.length > 0);
    if (hmacRequired) {
      const providedHmac = getStringField(parsed.data, "approval_hmac");
      if (secret === undefined || secret.length === 0) {
        errors.push({
          code: "missing-approval-secret",
          filePath: relTaskPath,
          message: `--require-hmac is set, but CONTEXT_FACTORY_APPROVAL_SECRET is empty.`,
        });
      } else if (
        providedHmac === undefined ||
        providedHmac.trim().length === 0
      ) {
        errors.push({
          code: "missing-approval-hmac",
          filePath: relTaskPath,
          message: `TASK.md is missing "approval_hmac" required by CONTEXT_FACTORY_APPROVAL_SECRET.`,
        });
      } else if (
        taskBranch !== undefined &&
        !verifyApprovalHmac(
          providedHmac,
          computedHash,
          taskBranch.trim(),
          secret,
        )
      ) {
        errors.push({
          code: "invalid-approval-hmac",
          filePath: relTaskPath,
          message: `TASK.md "approval_hmac" signature is invalid for the current plan and branch.`,
        });
      }
    }
  }

  const taskLines = countLines(raw);
  if (taskLines > LINE_BUDGETS.task) {
    warnings.push({
      code: "line-budget",
      filePath: relTaskPath,
      message: `TASK.md has ${taskLines} lines (budget: <= ${LINE_BUDGETS.task}).`,
    });
  }

  return finalizeGateResult("pre-execute", errors, warnings, strict);
}
