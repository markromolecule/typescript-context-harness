import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

import { parse as parseYaml } from "yaml";

import { FACTORY_LAYOUT } from "../config/layout.ts";
import type { SchemaFinding } from "../types/validation.ts";
import { pathExists, toPosixRelative } from "../utils/fs.ts";
import { extractRelativeMarkdownLinks } from "../utils/markdown-links.ts";
import { getStringField } from "../utils/records.ts";
import {
  countMarkdownWords,
  extractMarkdownH2Headings,
  validatePlainWritingProse,
} from "./plain-writing.ts";

/** Enforces ADR-0021 skill line, word, section, openai.yaml, and plain-writing budgets. */
export const MAX_SKILL_LINES = 80;
export const MAX_SKILL_WORDS = 450;
export const MAX_OPENAI_SHORT_DESCRIPTION_CHARS = 120;
export const MAX_OPENAI_DEFAULT_PROMPT_CHARS = 220;
export const REQUIRED_SKILL_SECTIONS = [
  "Role & Scope",
  "Workflow",
  "Output & Guards",
] as const;

export interface SkillIntegrityResult {
  readonly findings: SchemaFinding[];
  readonly linkedAgents: string[];
}

const COMPATIBILITY_ROOTS = [
  FACTORY_LAYOUT.roots.templates,
  FACTORY_LAYOUT.roots.rules,
  FACTORY_LAYOUT.roots.skills,
  FACTORY_LAYOUT.roots.playbooks,
  FACTORY_LAYOUT.roots.principles,
  FACTORY_LAYOUT.roots.agents,
].join("|");

/** Extracts canonical factory paths referenced in skill compatibility text. */
export function extractCompatibilityPaths(compatibility: string): string[] {
  const pattern = new RegExp(
    `(?<![A-Za-z0-9._/-])(?:${COMPATIBILITY_ROOTS})/[A-Za-z0-9._/-]+`,
    "g",
  );
  const results = new Set<string>();

  for (const match of compatibility.matchAll(pattern)) {
    const candidate = match[0].replace(/[.,;:]+$/, "");
    if (candidate.length > 0) {
      results.add(candidate);
    }
  }

  return [...results];
}

/** Counts whitespace-delimited words across a Markdown document. */
export const countSkillWords = countMarkdownWords;

/** Collects H2 (`## `) headings outside frontmatter and fenced code blocks. */
export const extractSkillH2Headings = extractMarkdownH2Headings;

/** Checks skill prose against plain-writing punctuation and filler bans. */
export const validateSkillPlainWriting = validatePlainWritingProse;

async function validateOpenAiAgentMetadata(
  skillDir: string,
  findings: SchemaFinding[],
): Promise<void> {
  const metadataPath = path.join(skillDir, "agents", "openai.yaml");
  if (!(await pathExists(metadataPath))) {
    return;
  }

  try {
    const raw = await readFile(metadataPath, "utf8");
    const parsed: unknown = parseYaml(raw);
    if (typeof parsed !== "object" || parsed === null) {
      findings.push({
        instancePath: "/agents/openai.yaml",
        message: "agents/openai.yaml must parse to a YAML object.",
      });
      return;
    }

    const ifaceEntry = Object.entries(parsed).find(
      ([entryKey]) => entryKey === "interface",
    );
    const iface = ifaceEntry?.[1];
    if (typeof iface !== "object" || iface === null) {
      findings.push({
        instancePath: "/agents/openai.yaml",
        message: 'agents/openai.yaml must define an "interface" object.',
      });
      return;
    }

    for (const requiredKey of [
      "display_name",
      "short_description",
      "default_prompt",
    ] as const) {
      const value = getStringField(iface, requiredKey);
      if (value === undefined || value.trim().length === 0) {
        findings.push({
          instancePath: `/agents/openai.yaml/interface/${requiredKey}`,
          message: `agents/openai.yaml interface.${requiredKey} must be a non-empty string.`,
        });
      }
    }

    const shortDesc = getStringField(iface, "short_description");
    if (
      shortDesc !== undefined &&
      shortDesc.length > MAX_OPENAI_SHORT_DESCRIPTION_CHARS
    ) {
      findings.push({
        instancePath: "/agents/openai.yaml/interface/short_description",
        message: `agents/openai.yaml short_description has ${shortDesc.length} chars (exceeds ${MAX_OPENAI_SHORT_DESCRIPTION_CHARS}).`,
      });
    }

    const defaultPrompt = getStringField(iface, "default_prompt");
    if (
      defaultPrompt !== undefined &&
      defaultPrompt.length > MAX_OPENAI_DEFAULT_PROMPT_CHARS
    ) {
      findings.push({
        instancePath: "/agents/openai.yaml/interface/default_prompt",
        message: `agents/openai.yaml default_prompt has ${defaultPrompt.length} chars (exceeds ${MAX_OPENAI_DEFAULT_PROMPT_CHARS}).`,
      });
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    findings.push({
      instancePath: "/agents/openai.yaml",
      message: `Failed to parse agents/openai.yaml: ${message}`,
    });
  }
}

async function validateSkillReferences(
  rootDir: string,
  skillDir: string,
  linkedFromSkill: ReadonlySet<string>,
  findings: SchemaFinding[],
): Promise<void> {
  const referencesDir = path.join(skillDir, "references");
  if (!(await pathExists(referencesDir))) {
    return;
  }

  const entries = await readdir(referencesDir, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith(".md")) {
      continue;
    }

    const refFullPath = path.join(referencesDir, entry.name);
    const refRepoRel = toPosixRelative(rootDir, refFullPath);

    if (!linkedFromSkill.has(refRepoRel)) {
      findings.push({
        instancePath: "/references",
        message: `Orphaned reference "${refRepoRel}" is not linked from SKILL.md.`,
      });
    }

    const refRaw = await readFile(refFullPath, "utf8");
    validateSkillPlainWriting(refRaw, `/references/${entry.name}`, findings);

    for (const refLink of extractRelativeMarkdownLinks(refRaw)) {
      const resolved = path.resolve(referencesDir, refLink);
      if (!(await pathExists(resolved))) {
        findings.push({
          instancePath: `/references/${entry.name}`,
          message: `Broken link "${refLink}" in "${refRepoRel}" (resolved to "${toPosixRelative(rootDir, resolved)}").`,
        });
      }
    }
  }
}

/**
 * Validates a `SKILL.md` against ADR-0021 budgets, required sections, plain
 * writing, `compatibility` paths, Markdown links, `references/`, and `openai.yaml`.
 */
export async function validateSkillIntegrity(
  rootDir: string,
  skillRelPath: string,
  rawMarkdown: string,
  frontmatterData: unknown,
): Promise<SkillIntegrityResult> {
  const findings: SchemaFinding[] = [];
  const linkedAgents = new Set<string>();
  const skillDir = path.dirname(path.resolve(rootDir, skillRelPath));

  const lineCount = rawMarkdown.replace(/\r\n/g, "\n").split("\n").length;
  if (lineCount > MAX_SKILL_LINES) {
    findings.push({
      instancePath: "/body",
      message: `SKILL.md has ${lineCount} lines (exceeds budget of ${MAX_SKILL_LINES} lines).`,
    });
  }

  const wordCount = countSkillWords(rawMarkdown);
  if (wordCount > MAX_SKILL_WORDS) {
    findings.push({
      instancePath: "/body",
      message: `SKILL.md has ${wordCount} words (exceeds budget of ${MAX_SKILL_WORDS} words).`,
    });
  }

  const h2Headings = extractSkillH2Headings(rawMarkdown);
  for (const requiredSection of REQUIRED_SKILL_SECTIONS) {
    if (!h2Headings.has(requiredSection)) {
      findings.push({
        instancePath: "/body/sections",
        message: `SKILL.md is missing required section "## ${requiredSection}" (see ADR-0021).`,
      });
    }
  }

  validateSkillPlainWriting(rawMarkdown, "/body", findings);

  const compatibility = getStringField(frontmatterData, "compatibility");
  if (compatibility !== undefined) {
    for (const reqPath of extractCompatibilityPaths(compatibility)) {
      if (!(await pathExists(path.resolve(rootDir, reqPath)))) {
        findings.push({
          instancePath: "/compatibility",
          message: `Required compatibility path "${reqPath}" does not exist.`,
        });
      }
    }
  }

  const linkedRelPaths = new Set<string>();
  for (const link of extractRelativeMarkdownLinks(rawMarkdown)) {
    const resolved = path.resolve(skillDir, link);
    const repoRel = toPosixRelative(rootDir, resolved);
    if (!(await pathExists(resolved))) {
      findings.push({
        instancePath: "/links",
        message: `Broken link "${link}" (resolved to "${repoRel}").`,
      });
      continue;
    }
    linkedRelPaths.add(repoRel);
    if (
      repoRel.startsWith(`${FACTORY_LAYOUT.roots.agents}/`) &&
      repoRel.endsWith("/AGENT.md")
    ) {
      linkedAgents.add(repoRel);
    }
  }

  await validateSkillReferences(rootDir, skillDir, linkedRelPaths, findings);
  await validateOpenAiAgentMetadata(skillDir, findings);

  return {
    findings,
    linkedAgents: [...linkedAgents].sort(),
  };
}
