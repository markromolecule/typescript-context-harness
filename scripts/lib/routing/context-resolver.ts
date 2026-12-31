import path from "node:path";

import { FACTORY_LAYOUT } from "../config/layout.ts";
import { toPosix } from "../utils/fs.ts";
import { matchesGlob, normalizeGlobTarget } from "./glob.ts";
import {
  loadPlaybooks,
  loadRules,
  loadSpecialistAgents,
} from "./rule-loader.ts";

const TS_OR_JS_EXTENSION = /\.(?:[cm]?tsx?|[cm]?jsx?)$/;

const DEVOPS_TRIGGER_PATTERNS = [
  ".github/workflows/**",
  ".github/actions/**",
  ".github/dependabot.*",
  "**/Dockerfile*",
  "**/docker-compose*",
  "vercel.json",
  "railway.*",
  ".env*",
  "infra/**",
  "terraform/**",
  "k8s/**",
  "helm/**",
] as const;

const BASELINE_PRINCIPLES = [
  `${FACTORY_LAYOUT.roots.principles}/kiss.md`,
  `${FACTORY_LAYOUT.roots.principles}/single-responsibility.md`,
] as const;

export interface ResolveContextOptions {
  readonly factoryRoot: string;
  readonly cwd?: string;
  readonly files: readonly string[];
  readonly layers?: readonly string[];
  readonly includeAlways?: boolean;
  readonly allPrinciples?: boolean;
}

export interface ResolvedContext {
  readonly files: readonly string[];
  readonly layers: readonly string[];
  readonly rules: readonly string[];
  readonly directDomainRules: readonly string[];
  readonly ruleDescriptions: Readonly<Record<string, string>>;
  readonly ruleChecklists: Readonly<Record<string, readonly string[]>>;
  readonly principles: readonly string[];
  readonly playbooks: readonly string[];
  readonly playbookDescriptions: Readonly<Record<string, string>>;
  readonly specialists: readonly string[];
}

function formatFactoryAssetPath(
  factoryRoot: string,
  cwd: string | undefined,
  relPath: string,
): string {
  if (cwd === undefined) {
    return relPath;
  }
  const relFactory = toPosix(path.relative(cwd, factoryRoot));
  if (
    relFactory === "" ||
    relFactory.startsWith("..") ||
    path.isAbsolute(relFactory)
  ) {
    return relPath;
  }
  return `${relFactory}/${relPath}`;
}

/**
 * Deterministically resolves the minimal set of `rules/`, governing
 * `principles/`, and lazy specialist `agents/` matching `options.files`
 * and/or `options.layers`.
 */
export async function resolveContextForFiles(
  options: ResolveContextOptions,
): Promise<ResolvedContext> {
  const normalizedFiles = options.files
    .map((file) => normalizeGlobTarget(file))
    .filter((file) => file.length > 0);
  const normalizedLayers = [
    ...new Set(
      (options.layers ?? [])
        .map((layer) => layer.trim().toLowerCase())
        .filter((layer) => layer.length > 0),
    ),
  ].sort();
  const includeAlways = options.includeAlways ?? true;
  const hasTsOrJsFiles = normalizedFiles.some((file) =>
    TS_OR_JS_EXTENSION.test(file),
  );
  const shouldIncludeAlways =
    includeAlways &&
    (normalizedFiles.length === 0 ||
      hasTsOrJsFiles ||
      normalizedLayers.length > 0);

  const [rules, specialists, playbooks] = await Promise.all([
    loadRules(options.factoryRoot),
    loadSpecialistAgents(options.factoryRoot),
    loadPlaybooks(options.factoryRoot),
  ]);

  if (normalizedLayers.length > 0) {
    const validLayers = new Set<string>();
    for (const rule of rules) {
      if (rule.domain !== undefined) {
        validLayers.add(rule.domain);
      }
      for (const layer of rule.layers) {
        validLayers.add(layer);
      }
    }
    const unknownLayers = normalizedLayers.filter(
      (layer) => !validLayers.has(layer),
    );
    if (unknownLayers.length > 0) {
      throw new Error(
        `Unknown layer(s): ${unknownLayers.join(", ")}. Valid layers: ${[...validLayers].sort().join(", ")}.`,
      );
    }
  }

  const requestedLayerSet = new Set(normalizedLayers);
  const matchedRuleSet = new Set<string>();
  const layerMatchedRuleSet = new Set<string>();
  const directDomains = new Set<string>();
  const domainPrinciples = new Set<string>();
  const allMatchedPrinciples = new Set<string>();
  const descriptionByRelPath = new Map<string, string>();
  const checklistByRelPath = new Map<string, readonly string[]>();

  for (const rule of rules) {
    const matchedByGlob =
      normalizedFiles.length > 0 &&
      rule.appliesTo.some((glob) =>
        normalizedFiles.some((file) => matchesGlob(file, glob)),
      );
    const matchedByLayer =
      requestedLayerSet.size > 0 &&
      ((rule.domain !== undefined && requestedLayerSet.has(rule.domain)) ||
        rule.layers.some((layer) => requestedLayerSet.has(layer)));
    const matchedByAlways = shouldIncludeAlways && rule.alwaysApply;

    if (matchedByGlob || matchedByLayer || matchedByAlways) {
      matchedRuleSet.add(rule.relPath);
      descriptionByRelPath.set(rule.relPath, rule.description);
      checklistByRelPath.set(rule.relPath, rule.checklist);
      const isDirectDomainMatch =
        (matchedByGlob || matchedByLayer) && !rule.alwaysApply;
      if (isDirectDomainMatch) {
        layerMatchedRuleSet.add(rule.relPath);
        if (rule.domain !== undefined) {
          directDomains.add(rule.domain);
        }
      }
      for (const principle of rule.principles) {
        allMatchedPrinciples.add(principle);
        if (isDirectDomainMatch) {
          domainPrinciples.add(principle);
        }
      }
    }
  }

  let matchedPrinciples: ReadonlySet<string>;
  if (options.allPrinciples === true) {
    matchedPrinciples = allMatchedPrinciples;
  } else if (domainPrinciples.size > 0) {
    matchedPrinciples = domainPrinciples;
  } else {
    matchedPrinciples = new Set(
      BASELINE_PRINCIPLES.filter((p) => allMatchedPrinciples.has(p)),
    );
  }

  const triggeredSpecialists = new Set<string>();
  for (const agent of specialists) {
    if (
      agent.relPath === `${FACTORY_LAYOUT.roots.agents}/devops-agent/AGENT.md`
    ) {
      const touchesDevops = normalizedFiles.some((file) =>
        DEVOPS_TRIGGER_PATTERNS.some((pattern) => matchesGlob(file, pattern)),
      );
      if (touchesDevops) {
        triggeredSpecialists.add(agent.relPath);
      }
      continue;
    }

    for (const rulePath of layerMatchedRuleSet) {
      if (agent.rules.has(rulePath)) {
        triggeredSpecialists.add(agent.relPath);
        break;
      }
    }
  }

  const activePlaybookLayers = new Set<string>([
    ...requestedLayerSet,
    ...directDomains,
  ]);
  if (
    activePlaybookLayers.size === 0 &&
    shouldIncludeAlways &&
    (normalizedFiles.length === 0 || hasTsOrJsFiles)
  ) {
    activePlaybookLayers.add("common");
  }

  const matchedPlaybookSet = new Set<string>();
  const playbookDescByRelPath = new Map<string, string>();
  for (const playbook of playbooks) {
    const matchedByLayer = playbook.layers.some((layer) =>
      activePlaybookLayers.has(layer),
    );
    const matchedByRule = playbook.rules.some((rulePath) =>
      layerMatchedRuleSet.has(rulePath),
    );
    if (matchedByLayer || matchedByRule) {
      matchedPlaybookSet.add(playbook.relPath);
      playbookDescByRelPath.set(playbook.relPath, playbook.description);
    }
  }

  const fmt = (relPath: string): string =>
    formatFactoryAssetPath(options.factoryRoot, options.cwd, relPath);

  const sortedRelRules = [...matchedRuleSet].sort();
  const formattedRules: string[] = [];
  const ruleDescriptions: Record<string, string> = {};
  const ruleChecklists: Record<string, readonly string[]> = {};
  for (const relPath of sortedRelRules) {
    const formatted = fmt(relPath);
    formattedRules.push(formatted);
    const description = descriptionByRelPath.get(relPath);
    if (description !== undefined && description.length > 0) {
      ruleDescriptions[formatted] = description;
    }
    const checklist = checklistByRelPath.get(relPath);
    if (checklist !== undefined && checklist.length > 0) {
      ruleChecklists[formatted] = checklist;
    }
  }

  const formattedPlaybooks: string[] = [];
  const playbookDescriptions: Record<string, string> = {};
  for (const relPath of [...matchedPlaybookSet].sort()) {
    const formatted = fmt(relPath);
    formattedPlaybooks.push(formatted);
    const description = playbookDescByRelPath.get(relPath);
    if (description !== undefined && description.length > 0) {
      playbookDescriptions[formatted] = description;
    }
  }

  return {
    files: normalizedFiles,
    layers: normalizedLayers,
    rules: formattedRules,
    directDomainRules: [...layerMatchedRuleSet].sort().map(fmt),
    ruleDescriptions,
    ruleChecklists,
    principles: [...matchedPrinciples].sort().map(fmt),
    playbooks: formattedPlaybooks,
    playbookDescriptions,
    specialists: [...triggeredSpecialists].sort().map(fmt),
  };
}

/**
 * Formats a `ResolvedContext` as a compact plain-text block with 1-line rule
 * descriptions for skill invocations.
 */
export function formatResolvedContextCompact(
  resolved: ResolvedContext,
): string {
  return formatResolvedContext(resolved, false);
}

/**
 * Formats a `ResolvedContext` with inline actionable checklist bullets under
 * each matched rule so agents read constraints before writing code.
 */
export function formatResolvedContextChecklist(
  resolved: ResolvedContext,
): string {
  return formatResolvedContext(resolved, true);
}

function formatResolvedContext(
  resolved: ResolvedContext,
  includeChecklist: boolean,
): string {
  const lines: string[] = ["RULES:"];
  if (resolved.rules.length === 0) {
    lines.push("- (none)");
  } else {
    for (const rule of resolved.rules) {
      const description = resolved.ruleDescriptions[rule];
      lines.push(
        description !== undefined && description.length > 0
          ? `- ${rule} - ${description}`
          : `- ${rule}`,
      );
      if (includeChecklist) {
        for (const item of resolved.ruleChecklists[rule] ?? []) {
          lines.push(`  * ${item}`);
        }
      }
    }
  }

  lines.push("PRINCIPLES:");
  if (resolved.principles.length === 0) {
    lines.push("- (none)");
  } else {
    for (const principle of resolved.principles) {
      lines.push(`- ${principle}`);
    }
  }

  lines.push("PLAYBOOKS:");
  if (resolved.playbooks.length === 0) {
    lines.push("- (none)");
  } else {
    for (const playbook of resolved.playbooks) {
      const description = resolved.playbookDescriptions[playbook];
      lines.push(
        description !== undefined && description.length > 0
          ? `- ${playbook} - ${description}`
          : `- ${playbook}`,
      );
    }
  }

  lines.push("SPECIALISTS:");
  if (resolved.specialists.length === 0) {
    lines.push("- (none)");
  } else {
    for (const specialist of resolved.specialists) {
      lines.push(`- ${specialist}`);
    }
  }

  return lines.join("\n");
}
