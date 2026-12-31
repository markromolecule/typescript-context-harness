#!/usr/bin/env node
import { parseArgs } from "node:util";

import {
  resolveDocArtifactPaths,
  type BucketedDocKind,
} from "./lib/docs/time-buckets.ts";

const HELP_TEXT = [
  "doc-path.ts - Resolve Sunday-start month/week paths and relative links for context, task, and ADR docs",
  "",
  "Usage:",
  "  node scripts/doc-path.ts <context|task|adr> <kebab-case-slug> [options]",
  "",
  "Options:",
  "  --date <YYYY-MM-DD>    Override date (default: today UTC)",
  "  --context <path>       Compute relative link from output file to CONTEXT.md",
  "  --task-id <NNN>        Explicit 3-digit task ID (default: next sequential)",
  "  --adr-id <ADR-NNNN>    Explicit ADR ID (default: next sequential)",
  "  --json                 Output machine-readable JSON",
  "  -h, --help             Show this help message",
].join("\n");

function isBucketedDocKind(value: string): value is BucketedDocKind {
  return value === "context" || value === "task" || value === "adr";
}

async function main(): Promise<void> {
  const rawArgs = process.argv.slice(2);
  const args = rawArgs[0] === "--" ? rawArgs.slice(1) : rawArgs;
  const { values, positionals } = parseArgs({
    args,
    options: {
      date: { type: "string" },
      context: { type: "string" },
      "task-id": { type: "string" },
      "adr-id": { type: "string" },
      json: { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
    allowPositionals: true,
  });

  if (values.help) {
    process.stdout.write(`${HELP_TEXT}\n`);
    return;
  }

  const [kindRaw, slug] = positionals;
  if (kindRaw === undefined || !isBucketedDocKind(kindRaw)) {
    throw new Error(
      `Missing or invalid kind "${kindRaw ?? ""}". Expected: context, task, or adr.`,
    );
  }
  if (slug === undefined || slug.trim().length === 0) {
    throw new Error("A lowercase kebab-case slug is required.");
  }

  const resolved = await resolveDocArtifactPaths({
    rootDir: process.cwd(),
    kind: kindRaw,
    slug: slug.trim(),
    ...(values.date !== undefined ? { date: values.date } : {}),
    ...(values.context !== undefined ? { contextPath: values.context } : {}),
    ...(values["task-id"] !== undefined ? { taskId: values["task-id"] } : {}),
    ...(values["adr-id"] !== undefined ? { adrId: values["adr-id"] } : {}),
  });

  if (values.json) {
    process.stdout.write(`${JSON.stringify(resolved, null, 2)}\n`);
    return;
  }

  const lines = [
    `path: ${resolved.filePath}`,
    `bucket: ${resolved.bucket.bucketRelPath} (Sunday week start: ${resolved.bucket.weekStart})`,
    `contextMap: ${resolved.contextMapLink}`,
  ];
  if (resolved.allocatedId !== undefined) {
    lines.push(`id: ${resolved.allocatedId}`);
  }
  if (resolved.contextLink !== undefined) {
    lines.push(`contextLink: ${resolved.contextLink}`);
  }
  process.stdout.write(`${lines.join("\n")}\n`);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`Error: ${message}\n`);
  process.exitCode = 1;
});
