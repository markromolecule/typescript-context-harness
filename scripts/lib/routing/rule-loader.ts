import { readFile } from "node:fs/promises";
import path from "node:path";

import { FACTORY_LAYOUT } from "../config/layout.ts";
import {
  listAgentSpecFiles,
  listFlatMarkdownFiles,
} from "../loaders/document-discovery.ts";
import { parseMarkdownFrontmatter } from "../parsers/frontmatter.ts";
import { toPosixRelative, walkFiles } from "../utils/fs.ts";
import {
  getBooleanField,
  getStringField,
  getStringListField,
} from "../utils/records.ts";

const LAZY_SPECIALIST_AGENTS = new Set([
  `${FACTORY_LAYOUT.roots.agents}/db-agent/AGENT.md`,
  `${FACTORY_LAYOUT.roots.agents}/ui-ux-agent/AGENT.md`,
  `${FACTORY_LAYOUT.roots.agents}/devops-agent/AGENT.md`,
]);

export interface LoadedRule {
  readonly relPath: string;
  readonly description: string;
  readonly domain: string | undefined;
  readonly layers: readonly string[];
  readonly appliesTo: readonly string[];
  readonly principles: readonly string[];
  readonly alwaysApply: boolean;
  readonly checklist: readonly string[];
}

export interface LoadedAgent {
  readonly relPath: string;
  readonly rules: ReadonlySet<string>;
}

export interface LoadedPlaybook {
  readonly relPath: string;
  readonly description: string;
  readonly layers: readonly string[];
  readonly rules: readonly string[];
}

const MAX_CHECKLIST_ITEMS = 6;
const MAX_CHECKLIST_ITEM_LENGTH = 160;

function condenseChecklistLine(raw: string): string {
  const withoutLinks = raw.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
  const normalized = withoutLinks.replace(/\s+/g, " ").trim();
  if (normalized.length <= MAX_CHECKLIST_ITEM_LENGTH) {
    return normalized;
  }
  const truncated = normalized.slice(0, MAX_CHECKLIST_ITEM_LENGTH - 3);
  const lastSpace = truncated.lastIndexOf(" ");
  const boundary =
    lastSpace > MAX_CHECKLIST_ITEM_LENGTH / 2
      ? truncated.slice(0, lastSpace)
      : truncated;
  return `${boundary.replace(/[.,;:!?-]+$/, "")}...`;
}

/**
 * Extracts compact actionable bullets from a rule Markdown body while skipping
 * fenced code blocks and trailing Governing Principles links.
 */
export function extractRuleChecklist(
  body: string,
  maxItems = MAX_CHECKLIST_ITEMS,
): string[] {
  const items: string[] = [];
  const seen = new Set<string>();
  let inCodeFence = false;

  for (const rawLine of body.replace(/\r\n/g, "\n").split("\n")) {
    const trimmed = rawLine.trim();
    if (trimmed.startsWith("```") || trimmed.startsWith("~~~")) {
      inCodeFence = !inCodeFence;
      continue;
    }
    if (inCodeFence) {
      continue;
    }
    if (/^##\s+governing principles\b/i.test(trimmed)) {
      break;
    }

    const bulletMatch = /^(?:[-*]|\d+\.)\s+(.+)$/.exec(rawLine);
    if (bulletMatch?.[1] === undefined) {
      continue;
    }
    const condensed = condenseChecklistLine(bulletMatch[1]);
    if (condensed.length === 0 || seen.has(condensed)) {
      continue;
    }
    seen.add(condensed);
    items.push(condensed);
    if (items.length >= maxItems) {
      break;
    }
  }

  return items;
}

export function extractTypeScriptDomain(relPath: string): string | undefined {
  const prefix = `${FACTORY_LAYOUT.roots.rules}/typescript/`;
  if (!relPath.startsWith(prefix)) {
    return undefined;
  }
  const segment = relPath.slice(prefix.length).split("/")[0];
  return segment !== undefined && segment.length > 0
    ? segment.toLowerCase()
    : undefined;
}

export async function loadRules(factoryRoot: string): Promise<LoadedRule[]> {
  const globalFiles = await listFlatMarkdownFiles(
    path.resolve(factoryRoot, FACTORY_LAYOUT.roots.rules, "global"),
  );
  const tsFiles = await walkFiles(
    path.resolve(factoryRoot, FACTORY_LAYOUT.roots.rules, "typescript"),
    (name) => name.endsWith(".md") && name !== "README.md",
  );

  const rules: LoadedRule[] = [];
  for (const fullPath of [...globalFiles, ...tsFiles]) {
    const raw = await readFile(fullPath, "utf8");
    const parsed = parseMarkdownFrontmatter(raw);
    if (!parsed.hasFrontmatter) {
      continue;
    }
    const relPath = toPosixRelative(factoryRoot, fullPath);
    rules.push({
      relPath,
      description: getStringField(parsed.data, "description") ?? "",
      domain: extractTypeScriptDomain(relPath),
      layers: getStringListField(parsed.data, "layers").map((layer) =>
        layer.toLowerCase(),
      ),
      appliesTo: getStringListField(parsed.data, "appliesTo"),
      principles: getStringListField(parsed.data, "principles"),
      alwaysApply: getBooleanField(parsed.data, "alwaysApply") ?? false,
      checklist: extractRuleChecklist(parsed.body),
    });
  }

  return rules;
}

export async function loadSpecialistAgents(
  factoryRoot: string,
): Promise<LoadedAgent[]> {
  const specFiles = await listAgentSpecFiles(
    path.resolve(factoryRoot, FACTORY_LAYOUT.roots.agents),
  );
  const specialists: LoadedAgent[] = [];

  for (const fullPath of specFiles) {
    const relPath = toPosixRelative(factoryRoot, fullPath);
    if (!LAZY_SPECIALIST_AGENTS.has(relPath)) {
      continue;
    }
    const raw = await readFile(fullPath, "utf8");
    const parsed = parseMarkdownFrontmatter(raw);
    if (!parsed.hasFrontmatter) {
      continue;
    }
    specialists.push({
      relPath,
      rules: new Set(getStringListField(parsed.data, "rules")),
    });
  }

  return specialists;
}

/** Loads all top-level playbook metadata from `playbooks/*.md` for context routing. */
export async function loadPlaybooks(
  factoryRoot: string,
): Promise<LoadedPlaybook[]> {
  const playbookFiles = await listFlatMarkdownFiles(
    path.resolve(factoryRoot, FACTORY_LAYOUT.roots.playbooks),
  );
  const loaded = await Promise.all(
    playbookFiles.map(async (fullPath): Promise<LoadedPlaybook | undefined> => {
      const raw = await readFile(fullPath, "utf8");
      const parsed = parseMarkdownFrontmatter(raw);
      if (!parsed.hasFrontmatter) {
        return undefined;
      }
      return {
        relPath: toPosixRelative(factoryRoot, fullPath),
        description: getStringField(parsed.data, "description") ?? "",
        layers: getStringListField(parsed.data, "layers").map((layer) =>
          layer.toLowerCase(),
        ),
        rules: getStringListField(parsed.data, "rules"),
      };
    }),
  );

  return loaded.filter((item): item is LoadedPlaybook => item !== undefined);
}
