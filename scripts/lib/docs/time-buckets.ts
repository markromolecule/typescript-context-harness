import { readFile } from "node:fs/promises";
import path from "node:path";

import { FACTORY_LAYOUT } from "../config/layout.ts";
import { parseMarkdownFrontmatter } from "../parsers/frontmatter.ts";
import { pathExists, todayIsoDate, toPosix, walkFiles } from "../utils/fs.ts";
import { getStringField } from "../utils/records.ts";

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const KEBAB_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TASK_ID_PATTERN = /^\d{3}$/;
const ADR_ID_PATTERN = /^ADR-\d{4}$/;
const MS_PER_DAY = 86_400_000;

/** Matches `YYYY-MM` month bucket folder names. */
export const MONTH_BUCKET_PATTERN = /^\d{4}-(?:0[1-9]|1[0-2])$/;

/** Matches `YYYY-MM-DD` Sunday-start week bucket folder names. */
export const WEEK_BUCKET_PATTERN =
  /^\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])$/;

export type BucketedDocKind = "context" | "task" | "adr";

export interface SundayWeekBucket {
  readonly date: string;
  readonly monthBucket: string;
  readonly weekStart: string;
  readonly bucketRelPath: string;
}

export interface ResolvedDocArtifactPaths {
  readonly kind: BucketedDocKind;
  readonly slug: string;
  readonly bucket: SundayWeekBucket;
  readonly filePath: string;
  readonly dirPath: string;
  readonly contextMapLink: string;
  readonly allocatedId?: string;
  readonly contextLink?: string;
}

export interface ResolveDocArtifactOptions {
  readonly rootDir: string;
  readonly kind: BucketedDocKind;
  readonly slug: string;
  readonly date?: string;
  readonly taskId?: string;
  readonly adrId?: string;
  readonly contextPath?: string;
}

function parseStrictUtcDateMs(isoDate: string): number {
  if (!ISO_DATE_PATTERN.test(isoDate)) {
    throw new Error(
      `Invalid ISO date "${isoDate}". Expected YYYY-MM-DD format.`,
    );
  }
  const ms = Date.parse(`${isoDate}T00:00:00.000Z`);
  if (Number.isNaN(ms)) {
    throw new Error(`Invalid calendar date "${isoDate}".`);
  }
  const roundTrip = new Date(ms).toISOString().slice(0, 10);
  if (roundTrip !== isoDate) {
    throw new Error(`Invalid calendar date "${isoDate}".`);
  }
  return ms;
}

/**
 * Resolves the canonical `YYYY-MM/<sunday-YYYY-MM-DD>` bucket for an ISO date.
 * Weeks start on Sunday (`0`), and `monthBucket` uses the Sunday's `YYYY-MM`
 * so a week never splits across month or year boundaries.
 */
export function resolveSundayWeekBucket(isoDate: string): SundayWeekBucket {
  const utcMs = parseStrictUtcDateMs(isoDate);
  const dayOfWeek = new Date(utcMs).getUTCDay();
  const sundayMs = utcMs - dayOfWeek * MS_PER_DAY;
  const weekStart = new Date(sundayMs).toISOString().slice(0, 10);
  const monthBucket = weekStart.slice(0, 7);
  return {
    date: isoDate,
    monthBucket,
    weekStart,
    bucketRelPath: `${monthBucket}/${weekStart}`,
  };
}

/** Computes a POSIX relative Markdown link from one repo-relative file to another. */
export function computeRelativeDocLink(
  fromFileRel: string,
  toFileRel: string,
): string {
  const fromDir = path.posix.dirname(toPosix(fromFileRel));
  const rel = path.posix.relative(fromDir, toPosix(toFileRel));
  return rel.startsWith(".") ? rel : `./${rel}`;
}

/** Recursively scans `docs/tasks/` to compute the next 3-digit sequential task ID. */
export async function nextSequentialTaskId(tasksDir: string): Promise<string> {
  if (!(await pathExists(tasksDir))) {
    return "001";
  }
  const taskFiles = await walkFiles(tasksDir, (name) => name === "TASK.md");
  const ids = await Promise.all(
    taskFiles.map(async (fullPath): Promise<number> => {
      const folderMatch = /^(\d{3})-/.exec(
        path.basename(path.dirname(fullPath)),
      );
      const folderId = folderMatch?.[1] ? Number(folderMatch[1]) : 0;
      const raw = await readFile(fullPath, "utf8");
      const parsed = parseMarkdownFrontmatter(raw);
      const fmTaskId = parsed.hasFrontmatter
        ? getStringField(parsed.data, "task_id")
        : undefined;
      const fmId =
        fmTaskId !== undefined && /^\d+$/.test(fmTaskId.trim())
          ? Number(fmTaskId.trim())
          : 0;
      return Math.max(folderId, fmId);
    }),
  );
  const next = Math.max(0, ...ids) + 1;
  return String(next).padStart(3, "0");
}

/** Recursively scans `docs/adr/` to compute the next 4-digit `ADR-NNNN` ID. */
export async function nextSequentialAdrId(adrDir: string): Promise<string> {
  if (!(await pathExists(adrDir))) {
    return "ADR-0001";
  }
  const adrFiles = await walkFiles(
    adrDir,
    (name) => name.startsWith("ADR-") && name.endsWith(".md"),
  );
  const ids = adrFiles.flatMap((fullPath) => {
    const match = /^ADR-(\d{4})-/.exec(path.basename(fullPath));
    return match?.[1] ? [Number(match[1])] : [];
  });
  const next = Math.max(0, ...ids) + 1;
  return `ADR-${String(next).padStart(4, "0")}`;
}

/**
 * Resolves exact bucketed output path, next sequential ID, and relative links
 * for a new `context`, `task`, or `adr` artifact.
 */
export async function resolveDocArtifactPaths(
  options: ResolveDocArtifactOptions,
): Promise<ResolvedDocArtifactPaths> {
  if (!KEBAB_SLUG_PATTERN.test(options.slug)) {
    throw new Error(
      `slug must be lowercase kebab-case (received "${options.slug}").`,
    );
  }

  const date = options.date ?? todayIsoDate();
  const bucket = resolveSundayWeekBucket(date);
  const docsRoot = FACTORY_LAYOUT.roots.docs;
  const contextMapRel = `${docsRoot}/context/CONTEXT-MAP.md`;

  let filePath: string;
  let allocatedId: string | undefined;

  if (options.kind === "context") {
    filePath = `${docsRoot}/context/${bucket.bucketRelPath}/${options.slug}/CONTEXT.md`;
  } else if (options.kind === "task") {
    if (options.taskId !== undefined && !TASK_ID_PATTERN.test(options.taskId)) {
      throw new Error(
        `taskId must be a 3-digit string like "025" (received "${options.taskId}").`,
      );
    }
    allocatedId =
      options.taskId ??
      (await nextSequentialTaskId(
        path.resolve(options.rootDir, docsRoot, "tasks"),
      ));
    filePath = `${docsRoot}/tasks/${bucket.bucketRelPath}/${allocatedId}-${options.slug}/TASK.md`;
  } else {
    if (options.adrId !== undefined && !ADR_ID_PATTERN.test(options.adrId)) {
      throw new Error(
        `adrId must match ADR-NNNN (received "${options.adrId}").`,
      );
    }
    allocatedId =
      options.adrId ??
      (await nextSequentialAdrId(
        path.resolve(options.rootDir, docsRoot, "adr"),
      ));
    filePath = `${docsRoot}/adr/${bucket.bucketRelPath}/${allocatedId}-${options.slug}.md`;
  }

  const dirPath = path.posix.dirname(filePath);
  const contextMapLink = computeRelativeDocLink(filePath, contextMapRel);

  let contextLink: string | undefined;
  if (
    options.contextPath !== undefined &&
    options.contextPath.trim().length > 0
  ) {
    const normalizedContext = toPosix(
      path.isAbsolute(options.contextPath)
        ? path.relative(options.rootDir, options.contextPath)
        : options.contextPath,
    ).replace(/^\.\//, "");
    contextLink = computeRelativeDocLink(filePath, normalizedContext);
  }

  return {
    kind: options.kind,
    slug: options.slug,
    bucket,
    filePath,
    dirPath,
    contextMapLink,
    ...(allocatedId !== undefined ? { allocatedId } : {}),
    ...(contextLink !== undefined ? { contextLink } : {}),
  };
}
