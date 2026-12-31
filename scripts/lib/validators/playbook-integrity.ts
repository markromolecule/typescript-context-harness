import path from "node:path";

import { FACTORY_LAYOUT } from "../config/layout.ts";
import type { SchemaFinding } from "../types/validation.ts";
import { pathExists, toPosixRelative } from "../utils/fs.ts";
import { extractRelativeMarkdownLinks } from "../utils/markdown-links.ts";
import { getStringField, getStringListField } from "../utils/records.ts";
import {
  countMarkdownWords,
  extractMarkdownH2Headings,
  validatePlainWritingProse,
} from "./plain-writing.ts";

/** Enforces ADR-0022 playbook line, word, section, triad-link, and plain-writing budgets. */
export const MAX_PLAYBOOK_LINES = 80;
export const MAX_PLAYBOOK_WORDS = 450;
export const REQUIRED_PLAYBOOK_SECTIONS = [
  "Trigger & Scope",
  "Sequence",
  "Exit & Recovery",
] as const;

const PRINCIPLES_PREFIX = `${FACTORY_LAYOUT.roots.principles}/`;
const SKILLS_PREFIX = `${FACTORY_LAYOUT.roots.skills}/`;

export interface PlaybookIntegrityResult {
  readonly findings: SchemaFinding[];
}

async function checkDeclaredPathsExist(
  rootDir: string,
  paths: readonly string[],
  instancePath: string,
  label: string,
  findings: SchemaFinding[],
): Promise<void> {
  const checks = await Promise.all(
    paths.map(async (relPath) => ({
      relPath,
      exists: await pathExists(path.resolve(rootDir, relPath)),
    })),
  );
  for (const { relPath, exists } of checks) {
    if (!exists) {
      findings.push({
        instancePath,
        message: `Declared ${label} "${relPath}" does not exist.`,
      });
    }
  }
}

/**
 * Validates a playbook Markdown document against ADR-0022 budgets, required
 * sections, plain-writing bans, declared triad paths, and frontmatter/body parity.
 */
export async function validatePlaybookIntegrity(
  rootDir: string,
  playbookRelPath: string,
  rawMarkdown: string,
  frontmatterData: unknown,
): Promise<PlaybookIntegrityResult> {
  const findings: SchemaFinding[] = [];
  const playbookDir = path.dirname(path.resolve(rootDir, playbookRelPath));

  const lineCount = rawMarkdown.replace(/\r\n/g, "\n").split("\n").length;
  if (lineCount > MAX_PLAYBOOK_LINES) {
    findings.push({
      instancePath: "/body",
      message: `Playbook has ${lineCount} lines (exceeds budget of ${MAX_PLAYBOOK_LINES} lines).`,
    });
  }

  const wordCount = countMarkdownWords(rawMarkdown);
  if (wordCount > MAX_PLAYBOOK_WORDS) {
    findings.push({
      instancePath: "/body",
      message: `Playbook has ${wordCount} words (exceeds budget of ${MAX_PLAYBOOK_WORDS} words).`,
    });
  }

  const h2Headings = extractMarkdownH2Headings(rawMarkdown);
  for (const requiredSection of REQUIRED_PLAYBOOK_SECTIONS) {
    if (!h2Headings.has(requiredSection)) {
      findings.push({
        instancePath: "/body/sections",
        message: `Playbook is missing required section "## ${requiredSection}" (see ADR-0022).`,
      });
    }
  }

  validatePlainWritingProse(rawMarkdown, "/body", findings);

  const owner = getStringField(frontmatterData, "owner");
  const principles = getStringListField(frontmatterData, "principles");
  const skills = getStringListField(frontmatterData, "skills");
  const rules = getStringListField(frontmatterData, "rules");

  await Promise.all([
    owner !== undefined
      ? checkDeclaredPathsExist(rootDir, [owner], "/owner", "owner", findings)
      : Promise.resolve(),
    checkDeclaredPathsExist(
      rootDir,
      principles,
      "/principles",
      "principle",
      findings,
    ),
    checkDeclaredPathsExist(rootDir, skills, "/skills", "skill", findings),
    checkDeclaredPathsExist(rootDir, rules, "/rules", "rule", findings),
  ]);

  const rawLinks = extractRelativeMarkdownLinks(rawMarkdown);
  const linkChecks = await Promise.all(
    rawLinks.map(async (link) => {
      const resolved = path.resolve(playbookDir, link);
      const repoRel = toPosixRelative(rootDir, resolved).replace(/\/+$/, "");
      return {
        link,
        repoRel,
        exists: await pathExists(resolved),
      };
    }),
  );

  const bodyLinks = new Set<string>();
  for (const { link, repoRel, exists } of linkChecks) {
    if (!exists) {
      findings.push({
        instancePath: "/links",
        message: `Broken link "${link}" (resolved to "${repoRel}").`,
      });
      continue;
    }
    bodyLinks.add(repoRel);
  }

  if (owner !== undefined && !bodyLinks.has(owner)) {
    findings.push({
      instancePath: "/body-links",
      message: `Frontmatter owner "${owner}" is not linked in the playbook body.`,
    });
  }

  const declaredPrinciples = new Set(principles);
  const bodyPrinciples = new Set(
    [...bodyLinks].filter(
      (link) =>
        link.startsWith(PRINCIPLES_PREFIX) &&
        link.endsWith(".md") &&
        link !== `${PRINCIPLES_PREFIX}README.md`,
    ),
  );
  for (const principlePath of declaredPrinciples) {
    if (!bodyPrinciples.has(principlePath)) {
      findings.push({
        instancePath: "/body-links",
        message: `Frontmatter principle "${principlePath}" is missing from playbook body links.`,
      });
    }
  }
  for (const principlePath of bodyPrinciples) {
    if (!declaredPrinciples.has(principlePath)) {
      findings.push({
        instancePath: "/body-links",
        message: `Playbook body links "${principlePath}" which is missing from frontmatter principles.`,
      });
    }
  }

  const declaredSkills = new Set(skills);
  const bodySkills = new Set(
    [...bodyLinks].filter(
      (link) => link.startsWith(SKILLS_PREFIX) && link.endsWith("/SKILL.md"),
    ),
  );
  for (const skillPath of declaredSkills) {
    if (!bodySkills.has(skillPath)) {
      findings.push({
        instancePath: "/body-links",
        message: `Frontmatter skill "${skillPath}" is missing from playbook body links.`,
      });
    }
  }
  for (const skillPath of bodySkills) {
    if (!declaredSkills.has(skillPath)) {
      findings.push({
        instancePath: "/body-links",
        message: `Playbook body links "${skillPath}" which is missing from frontmatter skills.`,
      });
    }
  }

  return { findings };
}
