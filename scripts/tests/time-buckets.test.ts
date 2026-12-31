import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import {
  computeRelativeDocLink,
  nextSequentialAdrId,
  nextSequentialTaskId,
  resolveDocArtifactPaths,
  resolveSundayWeekBucket,
} from "../lib/docs/time-buckets.ts";
import { syncRepositoryIndexes } from "../lib/sync/index-sync.ts";
import type { DocumentValidationResult } from "../lib/types/validation.ts";
import { resolveFactoryRoot } from "../lib/utils/paths.ts";
import { checkContextMapIntegrity } from "../lib/validators/context-map-integrity.ts";

test("resolveSundayWeekBucket maps Sunday, mid-week, and year-boundary dates accurately in UTC", () => {
  // Sunday itself is day 0 of the week.
  assert.deepEqual(resolveSundayWeekBucket("2026-12-27"), {
    date: "2026-12-27",
    monthBucket: "2026-12",
    weekStart: "2026-12-27",
    bucketRelPath: "2026-12/2026-12-27",
  });

  // Thursday Dec 31 belongs to Sunday Dec 27 week.
  assert.deepEqual(resolveSundayWeekBucket("2026-12-31"), {
    date: "2026-12-31",
    monthBucket: "2026-12",
    weekStart: "2026-12-27",
    bucketRelPath: "2026-12/2026-12-27",
  });

  // Friday Jan 1, 2027 stays in Sunday 2026-12-27 week under 2026-12 so weeks never split.
  assert.deepEqual(resolveSundayWeekBucket("2027-01-01"), {
    date: "2027-01-01",
    monthBucket: "2026-12",
    weekStart: "2026-12-27",
    bucketRelPath: "2026-12/2026-12-27",
  });

  // Sunday Jan 3, 2027 starts the first 2027-01 week bucket.
  assert.deepEqual(resolveSundayWeekBucket("2027-01-03"), {
    date: "2027-01-03",
    monthBucket: "2027-01",
    weekStart: "2027-01-03",
    bucketRelPath: "2027-01/2027-01-03",
  });

  // Thursday Dec 17 belongs to Sunday Dec 13 week.
  assert.equal(
    resolveSundayWeekBucket("2026-12-17").bucketRelPath,
    "2026-12/2026-12-13",
  );

  // Invalid dates throw loudly.
  assert.throws(
    () => resolveSundayWeekBucket("2026-02-30"),
    /Invalid calendar date/,
  );
  assert.throws(
    () => resolveSundayWeekBucket("2026/12/31"),
    /Invalid ISO date/,
  );
});

test("nextSequentialTaskId, nextSequentialAdrId, and resolveDocArtifactPaths scan flat and nested buckets", async () => {
  const rootDir = await mkdtemp(path.join(os.tmpdir(), "cf-time-buckets-"));
  try {
    await mkdir(path.join(rootDir, "docs/tasks/001-legacy-2026-12-17"), {
      recursive: true,
    });
    await mkdir(
      path.join(rootDir, "docs/tasks/2026-12/2026-12-27/012-nested-task"),
      { recursive: true },
    );
    await mkdir(path.join(rootDir, "docs/adr/2026-12/2026-12-27"), {
      recursive: true,
    });

    await writeFile(
      path.join(rootDir, "docs/tasks/001-legacy-2026-12-17/TASK.md"),
      '---\ntask_id: "001"\n---\n# 001\n',
      "utf8",
    );
    await writeFile(
      path.join(
        rootDir,
        "docs/tasks/2026-12/2026-12-27/012-nested-task/TASK.md",
      ),
      '---\ntask_id: "012"\n---\n# 012\n',
      "utf8",
    );
    await writeFile(
      path.join(rootDir, "docs/adr/2026-12/2026-12-27/ADR-0009-sample.md"),
      "---\nid: ADR-0009\n---\n# ADR-0009\n",
      "utf8",
    );

    assert.equal(
      await nextSequentialTaskId(path.join(rootDir, "docs/tasks")),
      "013",
    );
    assert.equal(
      await nextSequentialAdrId(path.join(rootDir, "docs/adr")),
      "ADR-0010",
    );

    const ctx = await resolveDocArtifactPaths({
      rootDir,
      kind: "context",
      slug: "billing-sync",
      date: "2026-12-31",
    });
    assert.equal(
      ctx.filePath,
      "docs/context/2026-12/2026-12-27/billing-sync/CONTEXT.md",
    );
    assert.equal(ctx.contextMapLink, "../../../CONTEXT-MAP.md");

    const task = await resolveDocArtifactPaths({
      rootDir,
      kind: "task",
      slug: "billing-sync",
      date: "2027-01-01",
      contextPath: ctx.filePath,
    });
    assert.equal(
      task.filePath,
      "docs/tasks/2026-12/2026-12-27/013-billing-sync/TASK.md",
    );
    assert.equal(task.allocatedId, "013");
    assert.equal(
      task.contextLink,
      "../../../../context/2026-12/2026-12-27/billing-sync/CONTEXT.md",
    );

    const adr = await resolveDocArtifactPaths({
      rootDir,
      kind: "adr",
      slug: "billing-ledger",
      date: "2027-01-03",
      contextPath: ctx.filePath,
    });
    assert.equal(
      adr.filePath,
      "docs/adr/2027-01/2027-01-03/ADR-0010-billing-ledger.md",
    );
    assert.equal(adr.allocatedId, "ADR-0010");
    assert.equal(
      adr.contextLink,
      "../../../context/2026-12/2026-12-27/billing-sync/CONTEXT.md",
    );
    assert.equal(
      computeRelativeDocLink(
        "docs/adr/2026-12/2026-12-27/ADR-0010-x.md",
        "docs/context/CONTEXT-MAP.md",
      ),
      "../../../context/CONTEXT-MAP.md",
    );
  } finally {
    await rm(rootDir, { recursive: true, force: true });
  }
});

test("checkContextMapIntegrity validates month-hub ADRs and flags broken TASK->CONTEXT and ADR->CONTEXT links", async () => {
  const rootDir = await mkdtemp(path.join(os.tmpdir(), "cf-doc-trace-"));
  try {
    await Promise.all([
      mkdir(path.join(rootDir, "docs/context/2026-12/2026-12-27/demo"), {
        recursive: true,
      }),
      mkdir(path.join(rootDir, "docs/adr/2026-12/2026-12-27"), {
        recursive: true,
      }),
      mkdir(path.join(rootDir, "docs/tasks/2026-12/2026-12-27/001-demo"), {
        recursive: true,
      }),
    ]);

    await writeFile(
      path.join(rootDir, "docs/context/2026-12/2026-12-27/demo/CONTEXT.md"),
      "---\nfeature: demo\nstatus: ready\n---\n# Demo\n",
      "utf8",
    );
    await writeFile(
      path.join(rootDir, "docs/context/CONTEXT-MAP.md"),
      "[`CONTEXT.md`](./2026-12/2026-12-27/demo/CONTEXT.md)\n",
      "utf8",
    );
    await writeFile(
      path.join(rootDir, "docs/adr/2026-12/2026-12-27/ADR-0001-demo.md"),
      [
        "---",
        "id: ADR-0001",
        "title: Demo Decision",
        "status: accepted",
        "featureContext: ../../../context/2026-12/2026-12-27/demo/CONTEXT.md",
        "---",
        "# ADR-0001",
      ].join("\n"),
      "utf8",
    );
    await writeFile(
      path.join(rootDir, "docs/adr/README.md"),
      "---\ntitle: ADRs\ntype: index\n---\n<!-- factory-index:start -->\n<!-- factory-index:end -->\n",
      "utf8",
    );
    await writeFile(
      path.join(rootDir, "docs/tasks/README.md"),
      "---\ntitle: Tasks\ntype: index\n---\n<!-- factory-index:start -->\n<!-- factory-index:end -->\n",
      "utf8",
    );
    await writeFile(
      path.join(rootDir, "docs/context/README.md"),
      "---\ntitle: Context\ntype: index\n---\n<!-- factory-index:start -->\n<!-- factory-index:end -->\n",
      "utf8",
    );
    await writeFile(
      path.join(rootDir, "docs/tasks/2026-12/2026-12-27/001-demo/TASK.md"),
      [
        "---",
        'task_id: "001"',
        'context_brief: "../../../../context/2026-12/2026-12-27/demo/CONTEXT.md"',
        "---",
        "# 001",
      ].join("\n"),
      "utf8",
    );

    // Sync generates month hub READMEs automatically.
    await syncRepositoryIndexes(rootDir);

    const contextDoc: DocumentValidationResult = {
      filePath: "docs/context/README.md",
      kind: "index",
      schemaPath: "schemas/index.schema.json",
      valid: true,
      findings: [],
    };
    const tasksDoc: DocumentValidationResult = {
      filePath: "docs/tasks/README.md",
      kind: "index",
      schemaPath: "schemas/index.schema.json",
      valid: true,
      findings: [],
    };

    await checkContextMapIntegrity(
      rootDir,
      new Map([
        [contextDoc.filePath, contextDoc],
        [tasksDoc.filePath, tasksDoc],
      ]),
    );
    assert.deepEqual(contextDoc.findings, []);
    assert.deepEqual(tasksDoc.findings, []);

    // Break both cross-links and confirm strict failure.
    await writeFile(
      path.join(rootDir, "docs/adr/2026-12/2026-12-27/ADR-0001-demo.md"),
      "---\nid: ADR-0001\nstatus: accepted\nfeatureContext: ../missing/CONTEXT.md\n---\n",
      "utf8",
    );
    await writeFile(
      path.join(rootDir, "docs/tasks/2026-12/2026-12-27/001-demo/TASK.md"),
      '---\ntask_id: "001"\ncontext_brief: "../missing/CONTEXT.md"\n---\n',
      "utf8",
    );

    const brokenContextDoc: DocumentValidationResult = {
      filePath: "docs/context/README.md",
      kind: "index",
      schemaPath: "schemas/index.schema.json",
      valid: true,
      findings: [],
    };
    const brokenTasksDoc: DocumentValidationResult = {
      filePath: "docs/tasks/README.md",
      kind: "index",
      schemaPath: "schemas/index.schema.json",
      valid: true,
      findings: [],
    };

    await checkContextMapIntegrity(
      rootDir,
      new Map([
        [brokenContextDoc.filePath, brokenContextDoc],
        [brokenTasksDoc.filePath, brokenTasksDoc],
      ]),
    );
    assert.ok(
      brokenContextDoc.findings.some(
        (f) => f.instancePath === "/adr/traceability",
      ),
      "Expected broken ADR featureContext finding",
    );
    assert.ok(
      brokenTasksDoc.findings.some(
        (f) => f.instancePath === "/tasks/traceability",
      ),
      "Expected broken TASK context_brief finding",
    );
  } finally {
    await rm(rootDir, { recursive: true, force: true });
  }
});

test("doc-path.ts CLI prints JSON bucket path and relative links", () => {
  const factoryRoot = resolveFactoryRoot();
  const cliPath = path.join(factoryRoot, "scripts/doc-path.ts");
  const out = execFileSync(
    process.execPath,
    [cliPath, "task", "sample-flow", "--date", "2027-01-01", "--json"],
    { cwd: factoryRoot, encoding: "utf8" },
  );
  const parsed = JSON.parse(out) as Record<string, unknown>;
  assert.match(
    String(parsed["filePath"]),
    /^docs\/tasks\/2026-12\/2026-12-27\/\d{3}-sample-flow\/TASK\.md$/,
  );
  assert.equal(parsed["contextMapLink"], "../../../../context/CONTEXT-MAP.md");
});
