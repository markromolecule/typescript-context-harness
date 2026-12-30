import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { parseMarkdownFrontmatter } from "../parsers/frontmatter.ts";
import { pathExists, toPosixRelative } from "../utils/fs.ts";
import { extractRelativeMarkdownLinks } from "../utils/markdown-links.ts";
import { getStringField } from "../utils/records.ts";

const PHASE_FILENAME_PATTERN = /^\d{2}-[a-z0-9-]+\.md$/i;
const FRONTMATTER_BLOCK_PATTERN = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/;

const VOLATILE_TASK_FRONTMATTER_KEYS = new Set([
  "status",
  "approved_plan_hash",
  "approved_at",
  "approved_by",
  "approval_hmac",
]);
const VOLATILE_PHASE_FRONTMATTER_KEYS = new Set(["status", "commit"]);
const VOLATILE_CONTEXT_FRONTMATTER_KEYS = new Set(["status"]);

export interface ComputePlanHashOptions {
  readonly contextPath: string;
  readonly taskPath: string;
  readonly phasePaths: readonly string[];
}

export interface ApprovalStampOptions {
  readonly cwd: string;
  readonly taskPath: string;
  readonly approvedBy?: string | undefined;
  readonly approvedAt?: string | undefined;
  readonly secret?: string | undefined;
}

export interface ApprovalStampResult {
  readonly taskPath: string;
  readonly taskBranch: string;
  readonly planHash: string;
  readonly approvedBy: string;
  readonly approvedAt: string;
  readonly hmacSigned: boolean;
}

/**
 * Extracts unique declared phase file paths (`01-*.md`, `02-*.md`, ...) linked
 * from a `TASK.md` body in document order.
 */
export function extractDeclaredPhasePaths(
  taskDir: string,
  taskBody: string,
): string[] {
  const seen = new Set<string>();
  const resolvedPaths: string[] = [];

  for (const link of extractRelativeMarkdownLinks(taskBody)) {
    const resolved = path.resolve(taskDir, link);
    const baseName = path.basename(resolved);
    if (!PHASE_FILENAME_PATTERN.test(baseName) || seen.has(resolved)) {
      continue;
    }
    seen.add(resolved);
    resolvedPaths.push(resolved);
  }

  return resolvedPaths;
}

function stripFrontmatterKeys(
  raw: string,
  volatileKeys: ReadonlySet<string>,
): { readonly frontmatterLines: readonly string[]; readonly body: string } {
  const normalized = raw.replace(/\r\n/g, "\n");
  const match = FRONTMATTER_BLOCK_PATTERN.exec(normalized);
  if (match === null) {
    return { frontmatterLines: [], body: normalized };
  }
  const fmRaw = match[1] ?? "";
  const body = match[2] ?? "";
  const keptLines = fmRaw
    .split("\n")
    .filter((line) => {
      const keyMatch = /^([a-zA-Z0-9_-]+)\s*:/.exec(line.trim());
      if (keyMatch?.[1] === undefined) {
        return true;
      }
      return !volatileKeys.has(keyMatch[1]);
    })
    .map((line) => line.replace(/\s+/g, " ").trim());

  return { frontmatterLines: keptLines, body };
}

function normalizeBodyLines(
  body: string,
  stripPhaseTableProgress: boolean,
): string {
  return body
    .split("\n")
    .map((rawLine) => {
      let line = rawLine.replace(/^(\s*-\s*)\[[xX ]\]/, "$1[ ]");
      if (stripPhaseTableProgress && line.trim().startsWith("|")) {
        const cells = line.split("|").map((cell) => cell.trim());
        // Phase rows have 7 columns: Phase | File | Goal | Depends On | Verification | Commit | Status
        // Leading and trailing empty strings around outer pipes yield length >= 9.
        if (cells.length >= 9 && /^`?\d{2}`?$/.test(cells[1] ?? "")) {
          cells[cells.length - 3] = "-";
          cells[cells.length - 2] = "planned";
          line = cells.join(" | ");
        }
      }
      return line.replace(/\s+/g, " ").trim();
    })
    .filter((line) => line.length > 0 && !/^[|\s:-]+$/.test(line))
    .join("\n");
}

function canonicalizeDocument(
  raw: string,
  volatileKeys: ReadonlySet<string>,
  stripPhaseTableProgress: boolean,
): string {
  const { frontmatterLines, body } = stripFrontmatterKeys(raw, volatileKeys);
  const fmPart = frontmatterLines.filter((line) => line.length > 0).join("\n");
  const bodyPart = normalizeBodyLines(body, stripPhaseTableProgress);
  return `${fmPart}\n---\n${bodyPart}`;
}

/**
 * Computes a deterministic SHA-256 digest covering `CONTEXT.md`, `TASK.md`,
 * and every declared phase file while ignoring volatile execution progress
 * (`status`, `commit`, checkbox ticks, and approval stamp metadata).
 */
export async function computePlanHash(
  options: ComputePlanHashOptions,
): Promise<string> {
  const [contextRaw, taskRaw, ...phaseRaws] = await Promise.all([
    readFile(options.contextPath, "utf8"),
    readFile(options.taskPath, "utf8"),
    ...options.phasePaths.map((phasePath) => readFile(phasePath, "utf8")),
  ]);

  const hash = createHash("sha256");
  hash.update("CONTEXT\n");
  hash.update(
    canonicalizeDocument(contextRaw, VOLATILE_CONTEXT_FRONTMATTER_KEYS, false),
  );
  hash.update("\nTASK\n");
  hash.update(
    canonicalizeDocument(taskRaw, VOLATILE_TASK_FRONTMATTER_KEYS, true),
  );

  for (let i = 0; i < options.phasePaths.length; i += 1) {
    const phasePath = options.phasePaths[i];
    const phaseRaw = phaseRaws[i];
    if (phasePath === undefined || phaseRaw === undefined) {
      continue;
    }
    hash.update(`\nPHASE:${path.basename(phasePath)}\n`);
    hash.update(
      canonicalizeDocument(phaseRaw, VOLATILE_PHASE_FRONTMATTER_KEYS, false),
    );
  }

  return hash.digest("hex");
}

/**
 * Computes an HMAC-SHA256 signature binding `planHash` and `taskBranch` to an
 * external human-held secret (`CONTEXT_FACTORY_APPROVAL_SECRET`).
 */
export function computeApprovalHmac(
  planHash: string,
  taskBranch: string,
  secret: string,
): string {
  return createHmac("sha256", secret)
    .update(`${planHash}:${taskBranch}`)
    .digest("hex");
}

/**
 * Constant-time verification for an approval HMAC digest.
 */
export function verifyApprovalHmac(
  providedHmac: string,
  planHash: string,
  taskBranch: string,
  secret: string,
): boolean {
  const expected = computeApprovalHmac(planHash, taskBranch, secret);
  const providedBuf = Buffer.from(providedHmac.trim(), "utf8");
  const expectedBuf = Buffer.from(expected, "utf8");
  if (providedBuf.length !== expectedBuf.length) {
    return false;
  }
  return timingSafeEqual(providedBuf, expectedBuf);
}

function upsertFrontmatterFields(
  raw: string,
  updates: Readonly<Record<string, string | undefined>>,
): string {
  const normalized = raw.replace(/\r\n/g, "\n");
  const match = FRONTMATTER_BLOCK_PATTERN.exec(normalized);
  if (match === null) {
    throw new Error(
      "Cannot stamp approval: TASK.md is missing YAML frontmatter.",
    );
  }

  const lines = (match[1] ?? "").split("\n");
  const body = match[2] ?? "";
  const handled = new Set<string>();
  const outLines: string[] = [];

  for (const line of lines) {
    const keyMatch = /^([a-zA-Z0-9_-]+)\s*:/.exec(line);
    const key = keyMatch?.[1];
    if (key !== undefined && Object.hasOwn(updates, key)) {
      handled.add(key);
      const nextVal = updates[key];
      if (nextVal !== undefined) {
        outLines.push(`${key}: ${nextVal}`);
      }
      continue;
    }
    outLines.push(line);
  }

  for (const [key, nextVal] of Object.entries(updates)) {
    if (!handled.has(key) && nextVal !== undefined) {
      outLines.push(`${key}: ${nextVal}`);
    }
  }

  return `---\n${outLines.join("\n")}\n---\n${body}`;
}

/**
 * Stamps `TASK.md` with `status: approved`, `approved_plan_hash`, `approved_at`,
 * `approved_by`, and optional `approval_hmac` after validating linked context
 * and phase files exist on disk.
 */
export async function stampTaskApproval(
  options: ApprovalStampOptions,
): Promise<ApprovalStampResult> {
  const fullTaskPath = path.resolve(options.cwd, options.taskPath);
  const relTaskPath = toPosixRelative(options.cwd, fullTaskPath);
  if (!(await pathExists(fullTaskPath))) {
    throw new Error(`TASK.md not found at "${relTaskPath}".`);
  }

  const raw = await readFile(fullTaskPath, "utf8");
  const parsed = parseMarkdownFrontmatter(raw);
  if (!parsed.hasFrontmatter) {
    throw new Error(`TASK.md is missing YAML frontmatter at "${relTaskPath}".`);
  }

  const taskBranch = getStringField(parsed.data, "task_branch");
  if (taskBranch === undefined || taskBranch.trim().length === 0) {
    throw new Error(`TASK.md is missing required "task_branch" frontmatter.`);
  }

  const contextBrief = getStringField(parsed.data, "context_brief");
  if (contextBrief === undefined || contextBrief.trim().length === 0) {
    throw new Error(`TASK.md is missing required "context_brief" frontmatter.`);
  }

  const taskDir = path.dirname(fullTaskPath);
  const contextPath = path.resolve(taskDir, contextBrief);
  if (!(await pathExists(contextPath))) {
    throw new Error(
      `Linked context_brief "${contextBrief}" does not exist on disk.`,
    );
  }

  const phasePaths = extractDeclaredPhasePaths(taskDir, parsed.body);
  if (phasePaths.length === 0) {
    throw new Error(
      `TASK.md declares zero phase files (expected links like 01-<slug>.md).`,
    );
  }

  for (const phasePath of phasePaths) {
    if (!(await pathExists(phasePath))) {
      throw new Error(
        `Declared phase file "${toPosixRelative(options.cwd, phasePath)}" does not exist.`,
      );
    }
  }

  const planHash = await computePlanHash({
    contextPath,
    taskPath: fullTaskPath,
    phasePaths,
  });
  const approvedBy = (
    options.approvedBy ??
    process.env["USER"] ??
    "maintainer"
  ).trim();
  const approvedAt = (
    options.approvedAt ?? new Date().toISOString().slice(0, 10)
  ).trim();
  const secret = options.secret?.trim();
  const approvalHmac =
    secret !== undefined && secret.length > 0
      ? computeApprovalHmac(planHash, taskBranch.trim(), secret)
      : undefined;

  const updated = upsertFrontmatterFields(raw, {
    status: "approved",
    approved_plan_hash: `"${planHash}"`,
    approved_at: `"${approvedAt}"`,
    approved_by: `"${approvedBy}"`,
    approval_hmac: approvalHmac !== undefined ? `"${approvalHmac}"` : undefined,
  });

  await writeFile(fullTaskPath, updated, "utf8");

  return {
    taskPath: relTaskPath,
    taskBranch: taskBranch.trim(),
    planHash,
    approvedBy,
    approvedAt,
    hmacSigned: approvalHmac !== undefined,
  };
}
