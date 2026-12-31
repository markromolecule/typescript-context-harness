import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { FACTORY_LAYOUT } from "../config/layout.ts";
import { WEEK_BUCKET_PATTERN } from "../docs/time-buckets.ts";
import { collectIndexTargets } from "../loaders/index-targets.ts";
import { parseMarkdownFrontmatter } from "../parsers/frontmatter.ts";
import {
  GENERATED_INDEX_END,
  GENERATED_INDEX_START,
  replaceGeneratedIndexBlock,
} from "../utils/marked-index.ts";
import { getStringField } from "../utils/records.ts";

export interface IndexSyncResult {
  readonly updatedPaths: readonly string[];
  readonly indexesScanned: number;
}

function escapeTableCell(value: string): string {
  return value
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\s+/g, " ")
    .replace(/\\/g, "\\\\")
    .replace(/\|/g, "\\|")
    .trim();
}

function firstMarkdownProseLine(body: string): string | undefined {
  for (const rawLine of body.split("\n")) {
    const line = rawLine.trim();
    if (
      line.length === 0 ||
      line.startsWith("#") ||
      line.startsWith(">") ||
      line.startsWith("|") ||
      line.startsWith("```") ||
      line.startsWith("<!--") ||
      line.startsWith("---")
    ) {
      continue;
    }
    return line;
  }
  return undefined;
}

function truncateSummary(text: string, maxLen = 136): string {
  if (text.length <= maxLen) {
    return text;
  }
  let sliced = text.slice(0, maxLen - 3).trimEnd();
  // Avoid leaving an unclosed backtick span when truncating Markdown text.
  const backticks = (sliced.match(/`/g) ?? []).length;
  if (backticks % 2 === 1) {
    const lastTick = sliced.lastIndexOf("`");
    if (lastTick > 0) {
      sliced = sliced.slice(0, lastTick).trimEnd();
    }
  }
  return `${sliced}...`;
}

function summarizeTypeScriptFile(raw: string, targetRel: string): string {
  if (targetRel.endsWith(".test.ts")) {
    const testMatch = /test\(\s*"([^"]+)"/.exec(raw);
    return testMatch?.[1] !== undefined
      ? truncateSummary(`Unit tests: ${testMatch[1]}`)
      : "Unit test suite";
  }
  const helpMatch = /"[a-z0-9.-]+\.ts [-—] ([^"]+)"/i.exec(raw);
  if (helpMatch?.[1] !== undefined) {
    return truncateSummary(helpMatch[1]);
  }
  const jsdocMatch =
    /(?:^|\n)\s*\/\*\*\s*(?:\n([\s\S]*?)\n\s*\*\/|([^\n]+?)\s*\*\/(?=\s*(?:\n|$)))/.exec(
      raw,
    );
  const rawDoc = jsdocMatch?.[1] ?? jsdocMatch?.[2];
  if (rawDoc !== undefined) {
    const cleaned = rawDoc
      .split("\n")
      .map((line) => line.replace(/^\s*\*\s?/, "").trim())
      .filter((line) => line.length > 0 && !line.startsWith("@"))
      .join(" ");
    if (cleaned.length > 0) {
      return truncateSummary(cleaned);
    }
  }
  return "TypeScript script module";
}

async function readFileOrKind(
  fullPath: string,
): Promise<
  | { readonly kind: "file"; readonly content: string }
  | { readonly kind: "directory" }
  | { readonly kind: "missing" }
> {
  try {
    const content = await readFile(fullPath, "utf8");
    return { kind: "file", content };
  } catch (error: unknown) {
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? error.code
        : undefined;
    if (code === "EISDIR") {
      return { kind: "directory" };
    }
    if (code === "ENOENT") {
      return { kind: "missing" };
    }
    throw error;
  }
}

function summarizeFileContent(targetRel: string, raw: string): string {
  if (targetRel.endsWith(".md")) {
    const parsed = parseMarkdownFrontmatter(raw);
    if (parsed.hasFrontmatter) {
      const description = getStringField(parsed.data, "description");
      if (description !== undefined && description.length > 0) {
        return description;
      }
      const title = getStringField(parsed.data, "title");
      const firstLine = firstMarkdownProseLine(parsed.body);
      if (
        (targetRel.endsWith("/README.md") ||
          targetRel === FACTORY_LAYOUT.roots.githubIndex) &&
        firstLine !== undefined
      ) {
        return firstLine;
      }
      if (title !== undefined && title.length > 0) {
        return title;
      }
    }
    const heading = /^#\s+(.+)$/m.exec(parsed.body)?.[1]?.trim();
    return heading ?? firstMarkdownProseLine(parsed.body) ?? targetRel;
  }

  if (targetRel.endsWith(".json")) {
    try {
      const parsed: unknown = JSON.parse(raw);
      return (
        getStringField(parsed, "description") ??
        getStringField(parsed, "title") ??
        "JSON contract"
      );
    } catch {
      return "JSON document";
    }
  }

  if (targetRel.endsWith(".ts")) {
    return summarizeTypeScriptFile(raw, targetRel);
  }

  if (targetRel.endsWith(".yml") || targetRel.endsWith(".yaml")) {
    const nameMatch = /^name:\s*"?([^"\n]+)"?/m.exec(raw);
    if (nameMatch?.[1] !== undefined) {
      return `${nameMatch[1].trim()} workflow/config`;
    }
    return "GitHub configuration";
  }

  return targetRel;
}

async function summarizeTarget(
  rootDir: string,
  targetRel: string,
): Promise<string> {
  const fullPath = path.resolve(rootDir, targetRel);
  const loaded = await readFileOrKind(fullPath);
  if (loaded.kind === "missing") {
    return targetRel;
  }
  if (loaded.kind === "directory") {
    const dirReadmeRel = path.posix.join(targetRel, "README.md");
    const readmeLoaded = await readFileOrKind(
      path.resolve(rootDir, dirReadmeRel),
    );
    if (readmeLoaded.kind === "file") {
      return summarizeFileContent(dirReadmeRel, readmeLoaded.content);
    }
    return `Directory: \`${targetRel}/\``;
  }

  return summarizeFileContent(targetRel, loaded.content);
}

const MONTH_HUB_INDEX_PATTERN =
  /^docs\/(adr|context|tasks)\/(\d{4}-\d{2})\/README\.md$/;

type MonthHubSection = "adr" | "context" | "tasks";

function isMonthHubSection(value: string): value is MonthHubSection {
  return value === "adr" || value === "context" || value === "tasks";
}

function renderMonthHubSkeleton(
  section: MonthHubSection,
  month: string,
): string {
  const labels = {
    adr: {
      title: `ADRs (${month})`,
      noun: "Architecture Decision Records",
      parent: "../README.md",
      parentLabel: "docs/adr/README.md",
    },
    context: {
      title: `Feature Contexts (${month})`,
      noun: "Feature context briefs",
      parent: "../README.md",
      parentLabel: "docs/context/README.md",
    },
    tasks: {
      title: `Task Plans (${month})`,
      noun: "Phased task plans",
      parent: "../README.md",
      parentLabel: "docs/tasks/README.md",
    },
  } as const;
  const meta = labels[section];

  return [
    "---",
    `title: "${meta.title}"`,
    "type: index",
    `tags: [docs, ${section}, ${month}]`,
    "---",
    "",
    `# ${meta.title}`,
    "",
    `${meta.noun} created in \`${month}\`, grouped by Sunday-start week.`,
    "",
    "## Weekly Index",
    "",
    GENERATED_INDEX_START,
    "",
    "| Week | Entry | Summary |",
    "| ---- | ----- | ------- |",
    "",
    GENERATED_INDEX_END,
    "",
    "## Connected To",
    "",
    `- **Parent Hub:** [\`${meta.parentLabel}\`](${meta.parent})`,
    "- **Active Map:** [`CONTEXT-MAP.md`](../../context/CONTEXT-MAP.md)",
    "",
  ].join("\n");
}

function renderWeekGroupedIndexTable(
  items: ReadonlyArray<{
    readonly week: string;
    readonly link: string;
    readonly summary: string;
  }>,
): string {
  const weekWidth = Math.max(
    "Week".length,
    ...items.map((item) => item.week.length),
  );
  const entryWidth = Math.max(
    "Entry".length,
    ...items.map((item) => item.link.length),
  );
  const summaryWidth = Math.max(
    "Summary".length,
    ...items.map((item) => item.summary.length),
  );
  return [
    `| ${"Week".padEnd(weekWidth)} | ${"Entry".padEnd(entryWidth)} | ${"Summary".padEnd(summaryWidth)} |`,
    `| ${"-".repeat(weekWidth)} | ${"-".repeat(entryWidth)} | ${"-".repeat(summaryWidth)} |`,
    ...items.map(
      (item) =>
        `| ${item.week.padEnd(weekWidth)} | ${item.link.padEnd(entryWidth)} | ${item.summary.padEnd(summaryWidth)} |`,
    ),
  ].join("\n");
}

/**
 * Renders a single-source Markdown index table for `targets` relative to
 * `indexPath`, pulling summaries directly from target metadata/headings.
 */
export async function renderIndexTable(
  rootDir: string,
  indexPath: string,
  targets: readonly string[],
): Promise<string> {
  const indexDir = path.posix.dirname(indexPath);
  const isMonthHub = MONTH_HUB_INDEX_PATTERN.test(indexPath);
  const items: Array<{
    readonly week: string;
    readonly link: string;
    readonly summary: string;
  }> = [];

  for (const target of targets) {
    const href = path.posix.relative(indexDir, target) || ".";
    const link = `[\`${href}\`](${href})`;
    const summary = escapeTableCell(await summarizeTarget(rootDir, target));
    const firstSegment = href.split("/")[0] ?? "";
    const week = WEEK_BUCKET_PATTERN.test(firstSegment)
      ? `\`${firstSegment}\``
      : "`-`";
    items.push({ week, link, summary });
  }

  if (isMonthHub) {
    return renderWeekGroupedIndexTable(items);
  }

  const entryWidth = Math.max(
    "Entry".length,
    ...items.map((item) => item.link.length),
  );
  const summaryWidth = Math.max(
    "Summary".length,
    ...items.map((item) => item.summary.length),
  );

  const rows: string[] = [
    `| ${"Entry".padEnd(entryWidth)} | ${"Summary".padEnd(summaryWidth)} |`,
    `| ${"-".repeat(entryWidth)} | ${"-".repeat(summaryWidth)} |`,
    ...items.map(
      (item) =>
        `| ${item.link.padEnd(entryWidth)} | ${item.summary.padEnd(summaryWidth)} |`,
    ),
  ];

  return rows.join("\n");
}

/**
 * Updates every repository `README.md` marked block (`<!-- factory-index:start -->`)
 * with a single-source generated table covering all discovered index targets.
 */
export async function syncRepositoryIndexes(
  rootDir: string,
  dryRun = false,
): Promise<IndexSyncResult> {
  const indexes = await collectIndexTargets(rootDir);
  const updatedPaths: string[] = [];

  // Sync deeper indexes (such as month hubs) before parent hubs so parent
  // summaries always read freshly generated child READMEs in one pass.
  const orderedIndexes = [...indexes.entries()].sort(
    ([pathA], [pathB]) =>
      pathB.split("/").length - pathA.split("/").length ||
      pathA.localeCompare(pathB),
  );

  for (const [indexPath, targets] of orderedIndexes) {
    const absolutePath = path.resolve(rootDir, indexPath);
    const loaded = await readFileOrKind(absolutePath);
    let original: string;
    let isNewMonthHub = false;

    if (loaded.kind === "file") {
      original = loaded.content;
    } else {
      const monthMatch = MONTH_HUB_INDEX_PATTERN.exec(indexPath);
      if (monthMatch === null) {
        continue;
      }
      const sectionCandidate = monthMatch[1] ?? "";
      const month = monthMatch[2];
      if (!isMonthHubSection(sectionCandidate) || month === undefined) {
        continue;
      }
      original = renderMonthHubSkeleton(sectionCandidate, month);
      isNewMonthHub = true;
    }

    const table = await renderIndexTable(rootDir, indexPath, targets);
    const updated = replaceGeneratedIndexBlock(original, table);
    if (!isNewMonthHub && updated === original) {
      continue;
    }
    updatedPaths.push(indexPath);
    if (!dryRun) {
      await mkdir(path.dirname(absolutePath), { recursive: true });
      await writeFile(absolutePath, updated, "utf8");
    }
  }

  return {
    updatedPaths,
    indexesScanned: indexes.size,
  };
}
