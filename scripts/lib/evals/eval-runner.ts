import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { FACTORY_LAYOUT } from "../config/layout.ts";
import { countLines } from "../gates/gate-helpers.ts";
import { listEvalJsonFiles } from "../loaders/document-discovery.ts";
import { matchesGlob } from "../routing/glob.ts";
import { pathExists, toPosixRelative, walkFiles } from "../utils/fs.ts";
import {
  DETERMINISTIC_SCENARIO_VERIFIERS,
  type DeterministicScenarioVerifier,
} from "./deterministic-scenarios.ts";

export interface EvalAssertionSpec {
  readonly id: string;
  readonly type: string;
  readonly description: string;
}

export interface EvalScenarioSpec {
  readonly id: string;
  readonly name: string;
  readonly prompt: string;
  readonly preconditions?: readonly string[];
  readonly expectedFiles?: readonly string[];
  readonly forbiddenFiles?: readonly string[];
  readonly lineBudgets?: Readonly<Record<string, number>>;
  readonly assertions: readonly EvalAssertionSpec[];
}

export interface EvalSuiteSpec {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly targetSkills: readonly string[];
  readonly targetAgents?: readonly string[];
  readonly targetRules?: readonly string[];
  readonly staticChecks?: readonly string[];
  readonly scenarios: readonly EvalScenarioSpec[];
}

export interface StaticCheckOutcome {
  readonly command: string;
  readonly passed: boolean;
  readonly exitCode: number;
  readonly output: string;
}

export interface ScenarioRunOutcome {
  readonly suiteId: string;
  readonly scenarioId: string;
  readonly mode: "deterministic" | "runner";
  readonly passed: boolean;
  readonly details: string;
  readonly failures: readonly string[];
}

export interface EvalSuiteOutcome {
  readonly suiteId: string;
  readonly filePath: string;
  readonly passed: boolean;
  readonly staticChecks: readonly StaticCheckOutcome[];
  readonly scenarios: readonly ScenarioRunOutcome[];
}

export interface EvalRunReport {
  readonly timestamp: string;
  readonly mode: "deterministic" | "runner";
  readonly passed: boolean;
  readonly suites: readonly EvalSuiteOutcome[];
  readonly reportPath?: string | undefined;
}

export interface RunEvalSuitesOptions {
  readonly factoryRoot: string;
  readonly suiteFilter?: string | undefined;
  readonly skipStatic?: boolean | undefined;
  readonly runnerCmd?: string | undefined;
  readonly writeReport?: boolean | undefined;
  readonly verifiers?: Readonly<Record<string, DeterministicScenarioVerifier>>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseEvalSuite(raw: string, filePath: string): EvalSuiteSpec {
  const parsed: unknown = JSON.parse(raw);
  if (
    !isRecord(parsed) ||
    typeof parsed["id"] !== "string" ||
    typeof parsed["title"] !== "string" ||
    !Array.isArray(parsed["scenarios"])
  ) {
    throw new Error(`Invalid eval suite JSON at "${filePath}".`);
  }
  return parsed as unknown as EvalSuiteSpec; // rule-allow:no-double-cast validated top-level fields and ajv schema-validated fixture
}

function normalizeEvalPattern(pattern: string): string {
  return pattern.replace(/<date>/g, "*");
}

function runStaticCommand(cwd: string, command: string): StaticCheckOutcome {
  const result = spawnSync(command, {
    cwd,
    shell: true,
    encoding: "utf8",
    timeout: 120_000,
  });
  const exitCode = result.status ?? 1;
  const output = `${result.stdout ?? ""}${result.stderr ?? ""}`.trim();
  return {
    command,
    passed: exitCode === 0,
    exitCode,
    output: output.slice(0, 500),
  };
}

async function gradeRunnerWorkspace(
  workspaceDir: string,
  scenario: EvalScenarioSpec,
): Promise<readonly string[]> {
  const failures: string[] = [];
  const allFiles = (await walkFiles(workspaceDir, () => true))
    .map((absPath) => toPosixRelative(workspaceDir, absPath))
    .filter((relPath) => !relPath.startsWith(".git/"));

  for (const expected of scenario.expectedFiles ?? []) {
    const glob = normalizeEvalPattern(expected);
    const matched = allFiles.some((file) => matchesGlob(file, glob));
    if (!matched) {
      failures.push(`Missing expected file matching "${expected}".`);
    }
  }

  for (const forbidden of scenario.forbiddenFiles ?? []) {
    const glob = normalizeEvalPattern(forbidden);
    const hits = allFiles.filter((file) => matchesGlob(file, glob));
    for (const hit of hits) {
      failures.push(
        `Forbidden file created: "${hit}" (matches "${forbidden}").`,
      );
    }
  }

  for (const [budgetPattern, maxLines] of Object.entries(
    scenario.lineBudgets ?? {},
  )) {
    const glob = normalizeEvalPattern(budgetPattern);
    const matchingFiles = allFiles.filter(
      (file) =>
        matchesGlob(file, glob) || matchesGlob(path.posix.basename(file), glob),
    );
    for (const relPath of matchingFiles) {
      const content = await readFile(path.join(workspaceDir, relPath), "utf8");
      const lines = countLines(content);
      if (lines > maxLines) {
        failures.push(
          `File "${relPath}" exceeded line budget: ${lines} > ${maxLines}.`,
        );
      }
    }
  }

  return failures;
}

async function runScenarioWithExternalRunner(
  suiteId: string,
  scenario: EvalScenarioSpec,
  runnerCmd: string,
): Promise<ScenarioRunOutcome> {
  const workspaceDir = await mkdtemp(
    path.join(os.tmpdir(), `cf-eval-runner-${suiteId}-`),
  );
  try {
    const command = runnerCmd
      .replaceAll("{prompt}", JSON.stringify(scenario.prompt))
      .replaceAll("{cwd}", JSON.stringify(workspaceDir))
      .replaceAll("{scenario}", JSON.stringify(scenario.id));

    const proc = spawnSync(command, {
      cwd: workspaceDir,
      shell: true,
      encoding: "utf8",
      timeout: 300_000,
      env: {
        ...process.env,
        EVAL_SUITE_ID: suiteId,
        EVAL_SCENARIO_ID: scenario.id,
        EVAL_PROMPT: scenario.prompt,
      },
    });

    const failures: string[] = [];
    if ((proc.status ?? 1) !== 0) {
      failures.push(
        `Runner exited with code ${proc.status ?? 1}: ${(proc.stderr || proc.stdout || "").trim().slice(0, 200)}`,
      );
    }

    const gradeFailures = await gradeRunnerWorkspace(workspaceDir, scenario);
    failures.push(...gradeFailures);

    return {
      suiteId,
      scenarioId: scenario.id,
      mode: "runner",
      passed: failures.length === 0,
      details:
        failures.length === 0
          ? "External runner exited 0 and satisfied expectedFiles, forbiddenFiles, and lineBudgets."
          : failures.join(" | "),
      failures,
    };
  } finally {
    await rm(workspaceDir, { recursive: true, force: true });
  }
}

/**
 * Executes all discovered `evals/<suite>/eval.json` suites in deterministic mode
 * (zero API keys) or live external CLI `--runner` mode, optionally writing a
 * structured JSON report under `evals/results/`.
 */
export async function runEvalSuites(
  options: RunEvalSuitesOptions,
): Promise<EvalRunReport> {
  const evalsDir = path.resolve(
    options.factoryRoot,
    FACTORY_LAYOUT.roots.evals,
  );
  const evalFiles = await listEvalJsonFiles(evalsDir);
  const verifiers = options.verifiers ?? DETERMINISTIC_SCENARIO_VERIFIERS;
  const mode = options.runnerCmd !== undefined ? "runner" : "deterministic";

  const suites: EvalSuiteOutcome[] = [];
  const executedStaticCommands = new Map<string, StaticCheckOutcome>();

  for (const evalFile of evalFiles) {
    const raw = await readFile(evalFile, "utf8");
    const suite = parseEvalSuite(raw, evalFile);
    if (options.suiteFilter !== undefined && suite.id !== options.suiteFilter) {
      continue;
    }

    // Verify all declared targets still exist on disk.
    const missingTargets: string[] = [];
    for (const target of [
      ...suite.targetSkills,
      ...(suite.targetAgents ?? []),
      ...(suite.targetRules ?? []),
    ]) {
      if (!(await pathExists(path.resolve(options.factoryRoot, target)))) {
        missingTargets.push(target);
      }
    }

    const staticChecks: StaticCheckOutcome[] = [];
    if (options.skipStatic !== true) {
      for (const cmd of suite.staticChecks ?? []) {
        const cached = executedStaticCommands.get(cmd);
        if (cached !== undefined) {
          staticChecks.push(cached);
        } else {
          const outcome = runStaticCommand(options.factoryRoot, cmd);
          executedStaticCommands.set(cmd, outcome);
          staticChecks.push(outcome);
        }
      }
    }

    const scenarios: ScenarioRunOutcome[] = [];
    for (const scenario of suite.scenarios) {
      if (options.runnerCmd !== undefined) {
        scenarios.push(
          await runScenarioWithExternalRunner(
            suite.id,
            scenario,
            options.runnerCmd,
          ),
        );
        continue;
      }

      const key = `${suite.id}/${scenario.id}`;
      const verifier = verifiers[key];
      if (verifier === undefined) {
        scenarios.push({
          suiteId: suite.id,
          scenarioId: scenario.id,
          mode: "deterministic",
          passed: false,
          details: `No deterministic verifier registered for scenario "${key}".`,
          failures: [`missing-verifier:${key}`],
        });
        continue;
      }

      const verdict = await verifier(options.factoryRoot);
      const failures = [...missingTargets.map((t) => `missing-target:${t}`)];
      if (!verdict.passed) {
        failures.push(verdict.details);
      }
      scenarios.push({
        suiteId: suite.id,
        scenarioId: scenario.id,
        mode: "deterministic",
        passed: failures.length === 0,
        details: verdict.details,
        failures,
      });
    }

    const suitePassed =
      missingTargets.length === 0 &&
      staticChecks.every((check) => check.passed) &&
      scenarios.every((scenario) => scenario.passed);

    suites.push({
      suiteId: suite.id,
      filePath: toPosixRelative(options.factoryRoot, evalFile),
      passed: suitePassed,
      staticChecks,
      scenarios,
    });
  }

  if (options.suiteFilter !== undefined && suites.length === 0) {
    throw new Error(`Eval suite "${options.suiteFilter}" was not found.`);
  }

  const timestamp = new Date().toISOString();
  const passed = suites.length > 0 && suites.every((suite) => suite.passed);

  let reportPath: string | undefined;
  if (options.writeReport === true || options.runnerCmd !== undefined) {
    const resultsDir = path.join(evalsDir, "results");
    await mkdir(resultsDir, { recursive: true });
    const safeStamp = timestamp.replace(/[:.]/g, "-");
    const suffix = options.suiteFilter ?? "all";
    const fullReportPath = path.join(resultsDir, `${safeStamp}-${suffix}.json`);
    const reportBody: EvalRunReport = {
      timestamp,
      mode,
      passed,
      suites,
    };
    await writeFile(
      fullReportPath,
      `${JSON.stringify(reportBody, null, 2)}\n`,
      "utf8",
    );
    reportPath = toPosixRelative(options.factoryRoot, fullReportPath);
  }

  return {
    timestamp,
    mode,
    passed,
    suites,
    reportPath,
  };
}

export function formatEvalReportCompact(report: EvalRunReport): string {
  const totalScenarios = report.suites.reduce(
    (sum, suite) => sum + suite.scenarios.length,
    0,
  );
  const passedScenarios = report.suites.reduce(
    (sum, suite) =>
      sum + suite.scenarios.filter((scenario) => scenario.passed).length,
    0,
  );
  const statusLabel = report.passed ? "PASS" : "FAIL";
  const lines: string[] = [
    `${statusLabel} [eval:${report.mode}] ${passedScenarios}/${totalScenarios} scenario(s) across ${report.suites.length} suite(s)`,
  ];

  for (const suite of report.suites) {
    for (const check of suite.staticChecks) {
      if (!check.passed) {
        lines.push(
          `  ✗ [static] ${suite.suiteId}: "${check.command}" exited ${check.exitCode}`,
        );
      }
    }
    for (const scenario of suite.scenarios) {
      const icon = scenario.passed ? "✓" : "✗";
      lines.push(
        `  ${icon} ${scenario.suiteId}/${scenario.scenarioId}: ${scenario.details}`,
      );
    }
  }

  if (report.reportPath !== undefined) {
    lines.push(`Report: ${report.reportPath}`);
  }

  return lines.join("\n");
}
