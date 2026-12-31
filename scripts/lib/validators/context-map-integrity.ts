import { readFile } from "node:fs/promises";
import path from "node:path";

import { FACTORY_LAYOUT } from "../config/layout.ts";
import { MONTH_BUCKET_PATTERN } from "../docs/time-buckets.ts";
import { listImmediateSubdirectories } from "../loaders/document-discovery.ts";
import { parseMarkdownFrontmatter } from "../parsers/frontmatter.ts";
import type {
  DocumentValidationResult,
  SchemaFinding,
} from "../types/validation.ts";
import { pathExists, toPosixRelative, walkFiles } from "../utils/fs.ts";
import { getStringField } from "../utils/records.ts";
import {
  collectValidatedRelativeLinks,
  recordValidationFinding,
} from "./readme-link-integrity.ts";

const DOCS_DIR = FACTORY_LAYOUT.roots.docs;
const ARCHIVED_STATUSES = new Set(["shipped", "archived"]);

async function collectAdrIndexLinks(
  rootDir: string,
  adrDir: string,
): Promise<Set<string>> {
  const indexed = new Set<string>();
  const indexCandidates: string[] = [];
  const rootAdrReadme = path.join(adrDir, "README.md");
  if (await pathExists(rootAdrReadme)) {
    indexCandidates.push(rootAdrReadme);
  }
  const subdirs = await listImmediateSubdirectories(adrDir);
  for (const subdir of subdirs) {
    if (!MONTH_BUCKET_PATTERN.test(subdir)) {
      continue;
    }
    const monthReadme = path.join(adrDir, subdir, "README.md");
    if (await pathExists(monthReadme)) {
      indexCandidates.push(monthReadme);
    }
  }

  const linkSets = await Promise.all(
    indexCandidates.map(async (fullPath) => {
      const relPath = toPosixRelative(rootDir, fullPath);
      const findings: SchemaFinding[] = [];
      return collectValidatedRelativeLinks(
        rootDir,
        relPath,
        await readFile(fullPath, "utf8"),
        "/adr-index/links",
        findings,
      );
    }),
  );
  for (const linkSet of linkSets) {
    for (const target of linkSet) {
      indexed.add(target);
    }
  }
  return indexed;
}

/**
 * Validates `docs/context/CONTEXT-MAP.md` (active contexts), `ARCHIVE.md`
 * (shipped/archived contexts), recursive `ADR-*.md` registry coverage, and
 * 1-to-1 `TASK.md -> CONTEXT.md` / `ADR -> featureContext` cross-links.
 */
export async function checkContextMapIntegrity(
  rootDir: string,
  docsByPath: ReadonlyMap<string, DocumentValidationResult>,
): Promise<void> {
  const contextIndexDoc = docsByPath.get(`${DOCS_DIR}/context/README.md`);
  if (contextIndexDoc === undefined) {
    return;
  }

  const contextMapRel = `${DOCS_DIR}/context/CONTEXT-MAP.md`;
  const contextMapFull = path.resolve(rootDir, contextMapRel);
  if (!(await pathExists(contextMapFull))) {
    recordValidationFinding(
      contextIndexDoc,
      "/context-map",
      `Missing required context map "${contextMapRel}".`,
    );
    return;
  }

  const mapFindings: SchemaFinding[] = [];
  const activeLinks = await collectValidatedRelativeLinks(
    rootDir,
    contextMapRel,
    await readFile(contextMapFull, "utf8"),
    "/context-map/links",
    mapFindings,
  );
  for (const finding of mapFindings) {
    recordValidationFinding(
      contextIndexDoc,
      finding.instancePath,
      finding.message,
    );
  }

  const archiveRel = `${DOCS_DIR}/context/ARCHIVE.md`;
  const archiveFull = path.resolve(rootDir, archiveRel);
  let archiveLinks = new Set<string>();
  if (await pathExists(archiveFull)) {
    const archiveFindings: SchemaFinding[] = [];
    archiveLinks = await collectValidatedRelativeLinks(
      rootDir,
      archiveRel,
      await readFile(archiveFull, "utf8"),
      "/context-archive/links",
      archiveFindings,
    );
    for (const finding of archiveFindings) {
      recordValidationFinding(
        contextIndexDoc,
        finding.instancePath,
        finding.message,
      );
    }
  }

  const contextFiles = await walkFiles(
    path.resolve(rootDir, DOCS_DIR, "context"),
    (name) => name === "CONTEXT.md",
  );
  const contextRecords = await Promise.all(
    contextFiles.map(async (fullPath) => {
      const relPath = toPosixRelative(rootDir, fullPath);
      const parsed = parseMarkdownFrontmatter(await readFile(fullPath, "utf8"));
      const status = parsed.hasFrontmatter
        ? getStringField(parsed.data, "status")
        : undefined;
      return { relPath, status };
    }),
  );

  for (const { relPath, status } of contextRecords) {
    const inActive = activeLinks.has(relPath);
    const inArchive = archiveLinks.has(relPath);

    if (inActive && inArchive) {
      recordValidationFinding(
        contextIndexDoc,
        "/context-map/completeness",
        `Context "${relPath}" is listed in both "${contextMapRel}" and "${archiveRel}".`,
      );
      continue;
    }

    if (status !== undefined && ARCHIVED_STATUSES.has(status)) {
      if (!inArchive && !inActive) {
        recordValidationFinding(
          contextIndexDoc,
          "/context-archive/completeness",
          `Archived context "${relPath}" (${status}) must be linked in "${archiveRel}".`,
        );
      } else if (inActive) {
        recordValidationFinding(
          contextIndexDoc,
          "/context-archive/completeness",
          `Context "${relPath}" has terminal status "${status}" and should be archived in "${archiveRel}" instead of "${contextMapRel}".`,
        );
      }
      continue;
    }

    if (!inActive && !inArchive) {
      recordValidationFinding(
        contextIndexDoc,
        "/context-map/completeness",
        `Context map "${contextMapRel}" does not link to "${relPath}".`,
      );
    }
  }

  const adrDir = path.resolve(rootDir, DOCS_DIR, "adr");
  const [adrFiles, adrIndexLinks] = await Promise.all([
    walkFiles(
      adrDir,
      (name) => name.startsWith("ADR-") && name.endsWith(".md"),
    ),
    collectAdrIndexLinks(rootDir, adrDir),
  ]);

  const adrRecords = await Promise.all(
    adrFiles.map(async (fullPath) => {
      const relPath = toPosixRelative(rootDir, fullPath);
      const parsed = parseMarkdownFrontmatter(await readFile(fullPath, "utf8"));
      const status = parsed.hasFrontmatter
        ? getStringField(parsed.data, "status")
        : undefined;
      const featureContext = parsed.hasFrontmatter
        ? getStringField(parsed.data, "featureContext")
        : undefined;
      let featureContextValid = true;
      if (featureContext !== undefined && featureContext.trim().length > 0) {
        const resolved = path.resolve(
          path.dirname(fullPath),
          featureContext.trim(),
        );
        featureContextValid = await pathExists(resolved);
      }
      return { relPath, status, featureContext, featureContextValid };
    }),
  );

  for (const {
    relPath,
    status,
    featureContext,
    featureContextValid,
  } of adrRecords) {
    if (
      status === "accepted" &&
      !activeLinks.has(relPath) &&
      !archiveLinks.has(relPath) &&
      !adrIndexLinks.has(relPath)
    ) {
      recordValidationFinding(
        contextIndexDoc,
        "/context-map/completeness",
        `Accepted ADR "${relPath}" is not linked in "${contextMapRel}", "${archiveRel}", or docs/adr indexes.`,
      );
    }
    if (!featureContextValid && featureContext !== undefined) {
      recordValidationFinding(
        contextIndexDoc,
        "/adr/traceability",
        `ADR "${relPath}" featureContext "${featureContext}" does not resolve to an existing file.`,
      );
    }
  }

  const tasksDir = path.resolve(rootDir, DOCS_DIR, "tasks");
  const taskFiles = await walkFiles(tasksDir, (name) => name === "TASK.md");
  const taskRecords = await Promise.all(
    taskFiles.map(async (fullPath) => {
      const relPath = toPosixRelative(rootDir, fullPath);
      const parsed = parseMarkdownFrontmatter(await readFile(fullPath, "utf8"));
      const contextBrief = parsed.hasFrontmatter
        ? getStringField(parsed.data, "context_brief")
        : undefined;
      let contextBriefValid = true;
      if (contextBrief !== undefined && contextBrief.trim().length > 0) {
        const resolved = path.resolve(
          path.dirname(fullPath),
          contextBrief.trim(),
        );
        contextBriefValid = await pathExists(resolved);
      }
      return { relPath, contextBrief, contextBriefValid };
    }),
  );

  const tasksIndexDoc =
    docsByPath.get(`${DOCS_DIR}/tasks/README.md`) ?? contextIndexDoc;
  for (const { relPath, contextBrief, contextBriefValid } of taskRecords) {
    if (!contextBriefValid && contextBrief !== undefined) {
      recordValidationFinding(
        tasksIndexDoc,
        "/tasks/traceability",
        `Task "${relPath}" context_brief "${contextBrief}" does not resolve to an existing file.`,
      );
    }
  }
}
