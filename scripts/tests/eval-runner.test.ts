import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import {
  formatEvalReportCompact,
  runEvalSuites,
} from "../lib/evals/eval-runner.ts";
import { resolveFactoryRoot } from "../lib/utils/paths.ts";

test("runEvalSuites executes all repository eval.json suites deterministically", async () => {
  const report = await runEvalSuites({
    factoryRoot: resolveFactoryRoot(),
    skipStatic: true,
  });

  assert.equal(report.passed, true);
  assert.equal(report.mode, "deterministic");
  assert.equal(report.suites.length, 2);
  const totalScenarios = report.suites.reduce(
    (sum, suite) => sum + suite.scenarios.length,
    0,
  );
  assert.equal(totalScenarios, 13);
  assert.match(
    formatEvalReportCompact(report),
    /PASS \[eval:deterministic\] 13\/13/,
  );
});

test("runEvalSuites fails loudly when a scenario has no registered deterministic verifier", async () => {
  const report = await runEvalSuites({
    factoryRoot: resolveFactoryRoot(),
    suiteFilter: "context-to-plan",
    skipStatic: true,
    verifiers: {},
  });

  assert.equal(report.passed, false);
  assert.ok(
    report.suites[0]?.scenarios.every((s) =>
      s.failures.some((f) => f.startsWith("missing-verifier:")),
    ),
  );
});

test("runEvalSuites external --runner mode grades expectedFiles, forbiddenFiles, lineBudgets, and writes report", async () => {
  const tempRoot = await mkdtemp(path.join(os.tmpdir(), "cf-eval-live-"));
  try {
    const suiteDir = path.join(tempRoot, "evals/demo");
    await mkdir(suiteDir, { recursive: true });
    await mkdir(path.join(tempRoot, "skills"), { recursive: true });
    await writeFile(path.join(tempRoot, "skills/demo.md"), "# Demo\n", "utf8");

    await writeFile(
      path.join(suiteDir, "eval.json"),
      JSON.stringify(
        {
          id: "demo",
          title: "Demo Eval",
          description: "Mock runner grading test",
          targetSkills: ["skills/demo.md"],
          scenarios: [
            {
              id: "budget-and-forbidden",
              name: "Budget and Forbidden File Check",
              prompt: "Create CONTEXT.md only",
              expectedFiles: ["docs/context/demo-<date>/CONTEXT.md"],
              forbiddenFiles: ["src/**"],
              lineBudgets: { "CONTEXT.md": 5 },
              assertions: [
                {
                  id: "a1",
                  type: "artifact",
                  description: "Creates concise CONTEXT.md only.",
                },
              ],
            },
          ],
        },
        null,
        2,
      ),
      "utf8",
    );

    const passRunner = `${JSON.stringify(process.execPath)} -e "const fs=require('node:fs'); fs.mkdirSync('docs/context/demo-2026-12-30',{recursive:true}); fs.writeFileSync('docs/context/demo-2026-12-30/CONTEXT.md','line1\\nline2\\n');"`;
    const passReport = await runEvalSuites({
      factoryRoot: tempRoot,
      skipStatic: true,
      runnerCmd: passRunner,
    });
    assert.equal(passReport.passed, true);
    assert.ok(passReport.reportPath?.startsWith("evals/results/"));
    const savedJson = await readFile(
      path.join(tempRoot, passReport.reportPath ?? ""),
      "utf8",
    );
    assert.match(savedJson, /"passed": true/);

    const failRunner = `${JSON.stringify(process.execPath)} -e "const fs=require('node:fs'); fs.mkdirSync('docs/context/demo-2026-12-30',{recursive:true}); fs.mkdirSync('src',{recursive:true}); fs.writeFileSync('docs/context/demo-2026-12-30/CONTEXT.md','1\\n2\\n3\\n4\\n5\\n6\\n7\\n'); fs.writeFileSync('src/leak.ts','export {};');"`;
    const failReport = await runEvalSuites({
      factoryRoot: tempRoot,
      skipStatic: true,
      runnerCmd: failRunner,
    });
    assert.equal(failReport.passed, false);
    const failures = failReport.suites[0]?.scenarios[0]?.failures ?? [];
    assert.ok(failures.some((f) => f.includes("Forbidden file created")));
    assert.ok(failures.some((f) => f.includes("exceeded line budget")));
  } finally {
    await rm(tempRoot, { recursive: true, force: true });
  }
});
