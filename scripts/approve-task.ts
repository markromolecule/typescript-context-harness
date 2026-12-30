#!/usr/bin/env node
import { parseArgs } from "node:util";

import { stampTaskApproval } from "./lib/gates/approval-receipt.ts";

const HELP_TEXT = [
  "approve-task.ts - Record a SHA-256 plan-hash approval receipt (and optional HMAC) in TASK.md",
  "",
  "Usage:",
  "  node scripts/approve-task.ts --task <TASK.md> [--by <approver>] [--json]",
  "",
  "Options:",
  "  --task <path>   Path to TASK.md to approve (required)",
  "  --by <name>     Approver identifier (default: $USER or maintainer)",
  "  --json          Output machine-readable JSON receipt",
  "  -h, --help      Show this help message",
  "",
  "Environment:",
  "  CONTEXT_FACTORY_APPROVAL_SECRET  Optional secret used to sign approval_hmac",
].join("\n");

async function main(): Promise<void> {
  const rawArgs = process.argv.slice(2);
  const args = rawArgs[0] === "--" ? rawArgs.slice(1) : rawArgs;
  const { values } = parseArgs({
    args,
    options: {
      task: { type: "string" },
      by: { type: "string" },
      json: { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
    allowPositionals: false,
  });

  if (values.help) {
    console.log(HELP_TEXT);
    return;
  }

  if (values.task === undefined || values.task.trim().length === 0) {
    throw new Error("--task <path> is required.");
  }

  const receipt = await stampTaskApproval({
    cwd: process.cwd(),
    taskPath: values.task,
    approvedBy: values.by,
    secret: process.env["CONTEXT_FACTORY_APPROVAL_SECRET"],
  });

  if (values.json) {
    console.log(JSON.stringify(receipt, null, 2));
  } else {
    const mode = receipt.hmacSigned ? "hmac=signed" : "hmac=unsigned";
    console.log(
      `APPROVED [${receipt.taskBranch}] plan_hash=${receipt.planHash.slice(0, 12)} (${mode})`,
    );
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Error: ${message}`);
  process.exitCode = 1;
});
