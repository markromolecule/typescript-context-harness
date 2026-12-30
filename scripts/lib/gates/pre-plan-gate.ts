import { readFile } from "node:fs/promises";
import path from "node:path";

import { parseMarkdownFrontmatter } from "../parsers/frontmatter.ts";
import { pathExists, toPosixRelative } from "../utils/fs.ts";
import { extractRelativeMarkdownLinks } from "../utils/markdown-links.ts";
import { getStringField } from "../utils/records.ts";
import {
  countLines,
  finalizeGateResult,
  LINE_BUDGETS,
  type GateFinding,
  type GateResult,
} from "./gate-helpers.ts";

const VALID_READY_GRILL_STATUSES = new Set([
  "completed",
  "auto-clear",
  "user-opted-out",
]);

const TEMPLATE_PLACEHOLDER_PATTERN =
  /<(?:1-2 sentences|concrete deliverable|excluded item|who benefits|measurable outcomes)[^>]*>/i;

export interface PrePlanGateOptions {
  readonly cwd: string;
  readonly contextPath: string;
  readonly strict?: boolean;
}

function validateContextBodyContent(
  relContextPath: string,
  body: string,
  errors: GateFinding[],
): void {
  const substantiveLines = body
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter(
      (line) =>
        line.length > 0 &&
        !line.startsWith("#") &&
        !line.startsWith(">") &&
        !/^[|\s:-]+$/.test(line),
    );

  if (substantiveLines.length < 2) {
    errors.push({
      code: "empty-context",
      filePath: relContextPath,
      message: `CONTEXT.md body lacks substantive goal, scope, or evidence details.`,
    });
    return;
  }

  if (TEMPLATE_PLACEHOLDER_PATTERN.test(body)) {
    errors.push({
      code: "template-placeholder",
      filePath: relContextPath,
      message: `CONTEXT.md still contains unfilled template placeholders.`,
    });
  }
}

async function checkLinkedAdrs(
  cwd: string,
  contextDir: string,
  body: string,
  errors: GateFinding[],
  warnings: GateFinding[],
): Promise<void> {
  for (const link of extractRelativeMarkdownLinks(body)) {
    const resolved = path.resolve(contextDir, link);
    const baseName = path.basename(resolved);
    if (!baseName.startsWith("ADR-") || !baseName.endsWith(".md")) {
      continue;
    }

    const relAdrPath = toPosixRelative(cwd, resolved);
    if (!(await pathExists(resolved))) {
      errors.push({
        code: "missing-adr",
        filePath: relAdrPath,
        message: `Linked ADR "${relAdrPath}" does not exist.`,
      });
      continue;
    }

    const adrRaw = await readFile(resolved, "utf8");
    const adrParsed = parseMarkdownFrontmatter(adrRaw);
    const adrStatus = adrParsed.hasFrontmatter
      ? getStringField(adrParsed.data, "status")
      : undefined;
    if (adrStatus !== "accepted") {
      errors.push({
        code: "adr-not-accepted",
        filePath: relAdrPath,
        message: `Linked ADR "${relAdrPath}" has status "${adrStatus ?? "missing"}" (must be "accepted").`,
      });
    }

    const adrLines = countLines(adrRaw);
    if (adrLines > LINE_BUDGETS.adr) {
      warnings.push({
        code: "line-budget",
        filePath: relAdrPath,
        message: `ADR "${relAdrPath}" has ${adrLines} lines (budget: <= ${LINE_BUDGETS.adr}).`,
      });
    }
  }
}

/**
 * Verifies pre-plan invariants: `CONTEXT.md` is `status: ready`,
 * `grill_status` is `completed`, `auto-clear`, or `user-opted-out`,
 * contains substantive content, and all linked ADRs exist with `status: accepted`.
 */
export async function checkPrePlanGate(
  options: PrePlanGateOptions,
): Promise<GateResult> {
  const errors: GateFinding[] = [];
  const warnings: GateFinding[] = [];
  const strict = options.strict ?? false;
  const fullContextPath = path.resolve(options.cwd, options.contextPath);
  const relContextPath = toPosixRelative(options.cwd, fullContextPath);

  if (!(await pathExists(fullContextPath))) {
    errors.push({
      code: "missing-context",
      filePath: relContextPath,
      message: `CONTEXT.md not found at "${relContextPath}".`,
    });
    return finalizeGateResult("pre-plan", errors, warnings, strict);
  }

  const raw = await readFile(fullContextPath, "utf8");
  const parsed = parseMarkdownFrontmatter(raw);
  if (!parsed.hasFrontmatter) {
    errors.push({
      code: "missing-frontmatter",
      filePath: relContextPath,
      message: `Missing YAML frontmatter in "${relContextPath}".`,
    });
    return finalizeGateResult("pre-plan", errors, warnings, strict);
  }

  const status = getStringField(parsed.data, "status");
  if (status !== "ready") {
    errors.push({
      code: "context-not-ready",
      filePath: relContextPath,
      message: `CONTEXT.md status is "${status ?? "missing"}" (must be "ready").`,
    });
  }

  const grillStatus = getStringField(parsed.data, "grill_status");
  if (
    grillStatus === undefined ||
    !VALID_READY_GRILL_STATUSES.has(grillStatus)
  ) {
    errors.push({
      code: "grill-pending",
      filePath: relContextPath,
      message: `CONTEXT.md grill_status is "${grillStatus ?? "missing"}" (must be "completed", "auto-clear", or "user-opted-out").`,
    });
  }

  validateContextBodyContent(relContextPath, parsed.body, errors);

  const contextLines = countLines(raw);
  if (contextLines > LINE_BUDGETS.context) {
    warnings.push({
      code: "line-budget",
      filePath: relContextPath,
      message: `CONTEXT.md has ${contextLines} lines (budget: <= ${LINE_BUDGETS.context}).`,
    });
  }

  const contextDir = path.dirname(fullContextPath);
  const contextMapField = getStringField(parsed.data, "contextMap");
  if (contextMapField !== undefined) {
    const contextMapPath = path.resolve(contextDir, contextMapField);
    if (await pathExists(contextMapPath)) {
      const mapRaw = await readFile(contextMapPath, "utf8");
      const mapLines = countLines(mapRaw);
      if (mapLines > LINE_BUDGETS.contextMap) {
        warnings.push({
          code: "line-budget",
          filePath: toPosixRelative(options.cwd, contextMapPath),
          message: `CONTEXT-MAP.md has ${mapLines} lines (budget: <= ${LINE_BUDGETS.contextMap}).`,
        });
      }
    }
  }

  await checkLinkedAdrs(options.cwd, contextDir, parsed.body, errors, warnings);
  return finalizeGateResult("pre-plan", errors, warnings, strict);
}
