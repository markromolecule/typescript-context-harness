import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

import { parse as parseYaml } from "yaml";

import { FACTORY_LAYOUT } from "../config/layout.ts";
import type { SchemaFinding } from "../types/validation.ts";
import { pathExists, toPosixRelative } from "../utils/fs.ts";
import { extractRelativeMarkdownLinks } from "../utils/markdown-links.ts";
import { getStringField } from "../utils/records.ts";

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
  FACTORY_LAYOUT.roots.principles,
  FACTORY_LAYOUT.roots.agents,
].join("|");

const BANNED_PROSE_WORDS = [
  "ameliorate",
  "ascertain",
  "bespoke",
  "best-in-class",
  "cognizant",
  "commence",
  "cutting-edge",
  "delve",
  "effortless",
  "elevate",
  "empower",
  "endeavor",
  "facilitate",
  "game-changing",
  "groundbreaking",
  "harness",
  "holistic",
  "industry-leading",
  "leverage",
  "next-generation",
  "orchestrate",
  "paradigm",
  "powerful",
  "realm",
  "relentlessly",
  "revolutionize",
  "robust",
  "ruthlessly",
  "seamless",
  "spearhead",
  "state-of-the-art",
  "streamline",
  "supercharge",
  "synergy",
  "tapestry",
  "unlock",
  "utilize",
  "world-class",
] as const;

const BANNED_WORD_PATTERNS: readonly {
  readonly label: string;
  readonly regex: RegExp;
}[] = BANNED_PROSE_WORDS.map((word) => ({
  label: word,
  regex: new RegExp(`\\b${word}\\b`, "i"),
}));

const BANNED_PHRASE_PATTERNS: readonly {
  readonly label: string;
  readonly regex: RegExp;
}[] = [
  { label: "in this section", regex: /\bin this section\b/i },
  { label: "it is worth noting", regex: /\bit is worth noting\b/i },
  { label: "in conclusion", regex: /\bin conclusion\b/i },
  { label: "in order to", regex: /\bin order to\b/i },
  { label: "allows you to easily", regex: /\ballows you to easily\b/i },
  { label: "designed to help you", regex: /\bdesigned to help you\b/i },
];

const BANNED_PUNCTUATION_PATTERNS: readonly {
  readonly label: string;
  readonly regex: RegExp;
}[] = [
  { label: "em-dash (—)", regex: /\u2014/ },
  { label: "spaced en-dash ( – )", regex: /\s\u2013\s/ },
  { label: "repeated exclamation (!!)", regex: /!!+/ },
];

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
export function countSkillWords(rawMarkdown: string): number {
  const trimmed = rawMarkdown.trim();
  return trimmed.length === 0 ? 0 : trimmed.split(/\s+/).length;
}

/** Collects H2 (`## `) headings outside frontmatter and fenced code blocks. */
export function extractSkillH2Headings(rawMarkdown: string): Set<string> {
  const lines = rawMarkdown.replace(/\r\n/g, "\n").split("\n");
  const headings = new Set<string>();
  let idx = 0;

  if (lines[0]?.trim() === "---") {
    idx = 1;
    while (idx < lines.length && lines[idx]?.trim() !== "---") {
      idx += 1;
    }
    idx += 1;
  }

  let inFence = false;
  for (; idx < lines.length; idx += 1) {
    const line = lines[idx] ?? "";
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) {
      continue;
    }
    const match = /^##\s+(.+?)\s*$/.exec(line);
    if (match?.[1] !== undefined) {
      headings.add(match[1]);
    }
  }

  return headings;
}

/**
 * Checks prose lines (skipping frontmatter, fenced code blocks, inline code,
 * and URLs) against plain-writing punctuation and filler bans.
 */
export function validateSkillPlainWriting(
  rawMarkdown: string,
  instancePathPrefix: string,
  findings: SchemaFinding[],
): void {
  const lines = rawMarkdown.replace(/\r\n/g, "\n").split("\n");
  let idx = 0;

  if (lines[0]?.trim() === "---") {
    idx = 1;
    while (idx < lines.length && lines[idx]?.trim() !== "---") {
      idx += 1;
    }
    idx += 1;
  }

  let inFence = false;
  for (; idx < lines.length; idx += 1) {
    const line = lines[idx] ?? "";
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) {
      continue;
    }

    const prose = line
      .replace(/`[^`]*`/g, " ")
      .replace(/https?:\/\/[^\s)>]+/g, " ");
    const lineNo = idx + 1;

    for (const rule of BANNED_PUNCTUATION_PATTERNS) {
      if (rule.regex.test(prose)) {
        findings.push({
          instancePath: `${instancePathPrefix}/plain-writing`,
          message: `Line ${lineNo} uses banned punctuation ${rule.label} (see rules/global/plain-writing.md).`,
        });
      }
    }

    for (const rule of BANNED_WORD_PATTERNS) {
      if (rule.regex.test(prose)) {
        findings.push({
          instancePath: `${instancePathPrefix}/plain-writing`,
          message: `Line ${lineNo} uses banned filler word "${rule.label}" (see rules/global/plain-writing.md).`,
        });
      }
    }

    for (const rule of BANNED_PHRASE_PATTERNS) {
      if (rule.regex.test(prose)) {
        findings.push({
          instancePath: `${instancePathPrefix}/plain-writing`,
          message: `Line ${lineNo} uses banned filler phrase "${rule.label}" (see rules/global/plain-writing.md).`,
        });
      }
    }
  }
}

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
