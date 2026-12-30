import { readFile } from "node:fs/promises";
import path from "node:path";

import { parseMarkdownFrontmatter } from "../parsers/frontmatter.ts";
import type { StaticRuleCheckResult } from "../rules/ts-rule-checker.ts";
import { pathExists, toPosixRelative } from "../utils/fs.ts";
import { getStringField } from "../utils/records.ts";
import { extractDeclaredPhasePaths } from "./approval-receipt.ts";
import {
  countLines,
  finalizeGateResult,
  LINE_BUDGETS,
  type GateFinding,
  type GateResult,
} from "./gate-helpers.ts";
import {
  isConventionalCommitSubject,
  isSecretFilename,
  PROTECTED_BRANCHES,
} from "./git-hygiene.ts";

export interface PreShipGateOptions {
  readonly cwd: string;
  readonly taskPath?: string | undefined;
  readonly currentBranch: string | undefined;
  readonly commitSubjects: readonly string[];
  readonly stagedFiles: readonly string[];
  readonly tsRuleResult?: StaticRuleCheckResult | undefined;
  readonly strict?: boolean | undefined;
}

/**
 * Verifies pre-ship invariants: branch isolation (never `main`/`master`, matches
 * `TASK.md` `task_branch` when provided), every declared phase is `done`, every
 * branch commit obeys `rules/global/git-commit.md`, zero secret/`.env` files
 * are staged, and changed TypeScript files pass static rule checks.
 */
export async function checkPreShipGate(
  options: PreShipGateOptions,
): Promise<GateResult> {
  const errors: GateFinding[] = [];
  const warnings: GateFinding[] = [];

  if (
    options.currentBranch === undefined ||
    options.currentBranch.trim().length === 0
  ) {
    errors.push({
      code: "detached-head",
      message: "Git HEAD is detached; cannot ship.",
    });
  } else if (PROTECTED_BRANCHES.has(options.currentBranch)) {
    errors.push({
      code: "protected-branch",
      message: `Refusing to ship from protected branch "${options.currentBranch}".`,
    });
  }

  if (options.taskPath !== undefined) {
    const fullTaskPath = path.resolve(options.cwd, options.taskPath);
    const relTaskPath = toPosixRelative(options.cwd, fullTaskPath);
    if (!(await pathExists(fullTaskPath))) {
      errors.push({
        code: "missing-task",
        filePath: relTaskPath,
        message: `TASK.md not found at "${relTaskPath}".`,
      });
    } else {
      const raw = await readFile(fullTaskPath, "utf8");
      const parsed = parseMarkdownFrontmatter(raw);
      const taskBranch = parsed.hasFrontmatter
        ? getStringField(parsed.data, "task_branch")
        : undefined;
      if (
        taskBranch !== undefined &&
        options.currentBranch !== undefined &&
        options.currentBranch !== taskBranch
      ) {
        errors.push({
          code: "branch-mismatch",
          filePath: relTaskPath,
          message: `Active branch "${options.currentBranch}" does not match TASK.md task_branch "${taskBranch}".`,
        });
      }

      const phasePaths = extractDeclaredPhasePaths(
        path.dirname(fullTaskPath),
        parsed.body,
      );
      if (phasePaths.length === 0) {
        errors.push({
          code: "missing-phases",
          filePath: relTaskPath,
          message: `TASK.md declares zero phase files; cannot verify completion.`,
        });
      } else {
        for (const phasePath of phasePaths) {
          const relPhasePath = toPosixRelative(options.cwd, phasePath);
          if (!(await pathExists(phasePath))) {
            errors.push({
              code: "missing-phase-file",
              filePath: relPhasePath,
              message: `Declared phase file "${relPhasePath}" does not exist.`,
            });
            continue;
          }
          const phaseRaw = await readFile(phasePath, "utf8");
          const phaseParsed = parseMarkdownFrontmatter(phaseRaw);
          const phaseStatus = phaseParsed.hasFrontmatter
            ? getStringField(phaseParsed.data, "status")
            : undefined;
          if (phaseStatus !== "done") {
            errors.push({
              code: "incomplete-phase",
              filePath: relPhasePath,
              message: `Phase "${relPhasePath}" has status "${phaseStatus ?? "missing"}" (must be "done" before shipping).`,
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
    }
  }

  for (const subject of options.commitSubjects) {
    if (!isConventionalCommitSubject(subject)) {
      errors.push({
        code: "invalid-commit-subject",
        message: `Commit subject violates Conventional Commits (rules/global/git-commit.md): "${subject}"`,
      });
    }
  }

  for (const stagedFile of options.stagedFiles) {
    if (isSecretFilename(stagedFile)) {
      errors.push({
        code: "secret-file",
        filePath: stagedFile,
        message: `Potential secret or .env file detected in changes: "${stagedFile}".`,
      });
    }
  }

  if (options.tsRuleResult !== undefined) {
    for (const err of options.tsRuleResult.errors) {
      errors.push({
        code: "ts-rule-violation",
        filePath: err.filePath,
        message: `${err.filePath}:${err.line} [${err.ruleId}] ${err.message}`,
      });
    }
    for (const warn of options.tsRuleResult.warnings) {
      warnings.push({
        code: "ts-rule-warning",
        filePath: warn.filePath,
        message: `${warn.filePath}:${warn.line} [${warn.ruleId}] ${warn.message}`,
      });
    }
  }

  return finalizeGateResult(
    "pre-ship",
    errors,
    warnings,
    options.strict ?? false,
  );
}
