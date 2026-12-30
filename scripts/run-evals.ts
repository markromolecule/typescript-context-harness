#!/usr/bin/env node
import { parseArgs } from "node:util";

import {
  formatEvalReportCompact,
  runEvalSuites,
} from "./lib/evals/eval-runner.ts";
import { resolveFactoryRoot } from "./lib/utils/paths.ts";

const HELP_TEXT = [
  "run-evals.ts - Execute evals/*/eval.json suites in deterministic CI mode or live CLI --runner mode",
  "",
  "Usage:",
  "  node scripts/run-evals.ts [--suite <id>] [--skip-static] [--runner <cmd>] [--report] [--json]",
  "",
  "Options:",
  "  --suite <id>     Run a single eval suite by id (e.g. context-to-plan, autonomous-delivery)",
  "  --skip-static    Skip suite staticChecks commands (useful when CI runs sibling check jobs)",
  "  --runner <cmd>   Run an external agent CLI per scenario ({prompt}, {cwd}, {scenario} placeholders)",
  "  --report         Write JSON report to evals/results/ (always enabled with --runner)",
  "  --json           Output machine-readable JSON report",
  "  -h, --help       Show this help message",
].join("\n");

async function main(): Promise<void> {
  const rawArgs = process.argv.slice(2);
  const args = rawArgs[0] === "--" ? rawArgs.slice(1) : rawArgs;
  const { values } = parseArgs({
    args,
    options: {
      suite: { type: "string" },
      "skip-static": { type: "boolean", default: false },
      runner: { type: "string" },
      report: { type: "boolean", default: false },
      json: { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
    allowPositionals: false,
  });

  if (values.help) {
    console.log(HELP_TEXT);
    return;
  }

  const report = await runEvalSuites({
    factoryRoot: resolveFactoryRoot(),
    suiteFilter: values.suite,
    skipStatic: values["skip-static"],
    runnerCmd: values.runner,
    writeReport: values.report,
  });

  if (values.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(formatEvalReportCompact(report));
  }

  process.exitCode = report.passed ? 0 : 1;
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Error: ${message}`);
  process.exitCode = 1;
});
