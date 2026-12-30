import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import {
  checkTypeScriptRules,
  checkTypeScriptSource,
  formatRuleCheckCompact,
} from "../lib/rules/ts-rule-checker.ts";

test("checkTypeScriptSource flags high-signal violations across type-safety, catch, boundaries, and secrets", () => {
  const badService = [
    "export function parse(input: any): unknown {",
    "  // @ts-ignore suppress broken type",
    "  const value = input as any;",
    "  try {",
    "    return value;",
    "  } catch (err) {}",
    "}",
  ].join("\n");

  const serviceRes = checkTypeScriptSource(
    "src/orders/order.service.ts",
    badService,
  );
  const serviceRuleIds = serviceRes.errors.map((e) => e.ruleId);
  assert.ok(serviceRuleIds.includes("no-explicit-any"));
  assert.ok(serviceRuleIds.includes("no-ts-ignore"));
  assert.ok(serviceRuleIds.includes("no-empty-catch"));

  const badPackage =
    'import { helper } from "../../apps/api/src/helper.ts";\nexport { helper };\n';
  const pkgRes = checkTypeScriptSource(
    "packages/shared/src/index.ts",
    badPackage,
  );
  assert.deepEqual(
    pkgRes.errors.map((e) => e.ruleId),
    ["no-packages-importing-apps"],
  );

  const badController =
    'import { PrismaClient } from "@prisma/client";\nexport const db = new PrismaClient();\n';
  const ctrlRes = checkTypeScriptSource(
    "apps/api/src/controllers/order.controller.ts",
    badController,
  );
  assert.deepEqual(
    ctrlRes.errors.map((e) => e.ruleId),
    ["no-route-importing-db"],
  );

  const fakeAwsKey = "AKIA" + "IOSFODNN7EXAMPLE";
  const secretSrc = `export const key = "${fakeAwsKey}";\n`;
  const secretRes = checkTypeScriptSource("src/config/aws.ts", secretSrc);
  assert.deepEqual(
    secretRes.errors.map((e) => e.ruleId),
    ["no-hardcoded-secret"],
  );
});

test("checkTypeScriptSource ignores comments, string literals, regex literals, and commented catch blocks", () => {
  const cleanCode = [
    "// Explaining why `: any`, `as any`, and (@ts-ignore) are banned.",
    'export const doc = "Avoid @ts-ignore and as any in code.";',
    "export const regex = /:\\s*any\\b/;",
    "export function safeRead(fn: () => string): string {",
    "  try {",
    "    return fn();",
    "  } catch {",
    "    // Intentionally return fallback when optional file is missing.",
    '    return "";',
    "  }",
    "}",
  ].join("\n");

  const res = checkTypeScriptSource("src/utils/safe-read.ts", cleanCode);
  assert.deepEqual(res.errors, []);
  assert.deepEqual(res.warnings, []);
});

test("checkTypeScriptSource honors audited rule-allow comments and rejects reasonless allows", () => {
  const allowedCode = [
    "// rule-allow:no-explicit-any third-party library overload requires any",
    "export function wrap(input: any): unknown {",
    "  return input;",
    "}",
  ].join("\n");

  const allowedRes = checkTypeScriptSource("src/adapter.ts", allowedCode);
  assert.deepEqual(allowedRes.errors, []);

  const reasonlessCode = [
    "// rule-allow:no-explicit-any",
    "export function bad(input: any): unknown {",
    "  return input;",
    "}",
  ].join("\n");

  const badRes = checkTypeScriptSource("src/bad-adapter.ts", reasonlessCode);
  assert.ok(badRes.errors.some((e) => e.ruleId === "invalid-rule-allow"));
  assert.ok(badRes.errors.some((e) => e.ruleId === "no-explicit-any"));
});

test("checkTypeScriptRules promotes heuristic warnings under --strict and skips CLI console.log", async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), "cf-rules-"));
  try {
    await mkdir(path.join(tempDir, "src"), { recursive: true });
    await mkdir(path.join(tempDir, "scripts"), { recursive: true });

    await writeFile(
      path.join(tempDir, "src/app.ts"),
      [
        "export function run(input: unknown): string {",
        "  console.log(input);",
        "  return input as unknown as string;",
        "}",
      ].join("\n"),
      "utf8",
    );
    await writeFile(
      path.join(tempDir, "scripts/cli.ts"),
      'console.log("ok");\n',
      "utf8",
    );

    const relaxed = await checkTypeScriptRules({
      cwd: tempDir,
      files: ["src/app.ts", "scripts/cli.ts"],
      strict: false,
    });
    assert.equal(relaxed.passed, true);
    assert.deepEqual(relaxed.warnings.map((w) => w.ruleId).sort(), [
      "no-console-log",
      "no-double-cast",
    ]);

    const strict = await checkTypeScriptRules({
      cwd: tempDir,
      files: ["src/app.ts", "scripts/cli.ts"],
      strict: true,
    });
    assert.equal(strict.passed, false);
    assert.equal(strict.errors.length, 2);
    assert.match(formatRuleCheckCompact(strict), /FAIL \[check-rules\]/);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test("checkTypeScriptSource catches any inside template interpolations, Record<string, any>, and after division", () => {
  const edgeCode = [
    "export const record: Record<string, any> = {};",
    "export function calc(a: number, b: number, c: number): number {",
    "  const ratio = (a + b) / c; const leaked: any = ratio;",
    "  const label = `ratio=${(leaked as any)}`;",
    "  return label.length;",
    "}",
  ].join("\n");

  const res = checkTypeScriptSource("src/math/calc.ts", edgeCode);
  const anyLines = res.errors
    .filter((e) => e.ruleId === "no-explicit-any")
    .map((e) => e.line);
  assert.deepEqual(anyLines, [1, 3, 4]);
});

test("checkTypeScriptSource flags focused/skipped tests, HTTP stack leaks, and flaky E2E sleeps", () => {
  const badTest = [
    'test.only("focused", async () => {});',
    'it.skip("skipped", async () => {});',
    "await page.waitForTimeout(500);",
    "await driver.sleep(250);",
  ].join("\n");

  const testRes = checkTypeScriptSource("e2e/checkout.spec.ts", badTest);
  assert.deepEqual(
    testRes.errors.map((e) => e.ruleId),
    ["no-focused-or-skipped-test", "no-focused-or-skipped-test"],
  );
  assert.deepEqual(
    testRes.warnings.map((w) => w.ruleId),
    ["no-flaky-sleep", "no-flaky-sleep"],
  );

  const leakyHandler = [
    "export function handleError(err: Error, res: { json: (body: unknown) => void; status: (code: number) => { json: (body: unknown) => void } }, reply: { code: (c: number) => { send: (b: unknown) => void } }) {",
    "  res.json({ error: err.message, stack: err.stack });",
    "  res.status(500).json({ error: err.stack });",
    "  reply.code(500).send({ stack: err.stack });",
    "}",
  ].join("\n");
  const leakRes = checkTypeScriptSource("src/api/errors.ts", leakyHandler);
  assert.deepEqual(
    leakRes.errors.map((e) => e.ruleId),
    ["no-error-stack-leak", "no-error-stack-leak", "no-error-stack-leak"],
  );

  // Audited rule-allow suppresses cleanly when reason is provided.
  const allowedE2e = [
    "// rule-allow:no-flaky-sleep testing intentional debounce timer",
    "await page.waitForTimeout(300);",
  ].join("\n");
  const allowedRes = checkTypeScriptSource("e2e/debounce.spec.ts", allowedE2e);
  assert.deepEqual(allowedRes.errors, []);
  assert.deepEqual(allowedRes.warnings, []);
});
