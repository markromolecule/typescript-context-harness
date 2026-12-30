#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { parseArgs } from "node:util";

import {
  checkTypeScriptRules,
  formatRuleCheckCompact,
} from "./lib/rules/ts-rule-checker.ts";

const HELP_TEXT = [
  "check-rules.ts - Audit changed TypeScript files against high-signal rules/typescript/ checks",
  "",
  "Usage:",
  "  node scripts/check-rules.ts [--files <csv>] [--diff <base>] [--strict] [--json]",
  "",
  "Options:",
  "  --files <csv>   Comma-separated repo-relative TypeScript file paths",
  "  --diff <base>   Audit files changed since <base>...HEAD plus working tree and untracked files",
  "  --strict        Promote heuristic warnings to failing errors",
  "  --json          Output machine-readable JSON result",
  "  -h, --help      Show this help message",
].join("\n");

function collectDiffFiles(cwd: string, baseRef: string): string[] {
  const files = new Set<string>();
  const gitQueries: readonly (readonly string[])[] = [
    ["diff", "--name-only", `${baseRef}...HEAD`],
    ["diff", "--name-only", "HEAD"],
    ["ls-files", "--others", "--exclude-standard"],
  ];

  for (const gitArgs of gitQueries) {
    try {
      const out = execFileSync("git", gitArgs, { cwd, encoding: "utf8" });
      for (const line of out.split("\n")) {
        const trimmed = line.trim();
        if (trimmed.length > 0) {
          files.add(trimmed);
        }
      }
    } catch {
      // Skip git sub-command if ref is absent in an isolated fixture repo.
    }
  }

  return [...files].sort();
}

async function main(): Promise<void> {
  const rawArgs = process.argv.slice(2);
  const args = rawArgs[0] === "--" ? rawArgs.slice(1) : rawArgs;
  const { values } = parseArgs({
    args,
    options: {
      files: { type: "string" },
      diff: { type: "string" },
      strict: { type: "boolean", default: false },
      json: { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
    allowPositionals: false,
  });

  if (values.help) {
    console.log(HELP_TEXT);
    return;
  }

  const cwd = process.cwd();
  const targetFiles = new Set<string>();

  if (values.files !== undefined) {
    for (const token of values.files.split(",")) {
      const trimmed = token.trim();
      if (trimmed.length > 0) {
        targetFiles.add(trimmed);
      }
    }
  }

  if (values.diff !== undefined && values.diff.trim().length > 0) {
    for (const file of collectDiffFiles(cwd, values.diff.trim())) {
      targetFiles.add(file);
    }
  }

  if (
    targetFiles.size === 0 &&
    values.files === undefined &&
    values.diff === undefined
  ) {
    throw new Error(
      "Provide --files <csv> or --diff <base> to audit TypeScript files.",
    );
  }

  const result = await checkTypeScriptRules({
    cwd,
    files: [...targetFiles],
    strict: values.strict,
  });

  if (values.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(formatRuleCheckCompact(result));
  }

  process.exitCode = result.passed ? 0 : 1;
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Error: ${message}`);
  process.exitCode = 1;
});
