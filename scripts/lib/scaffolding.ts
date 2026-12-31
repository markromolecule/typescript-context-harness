import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import { FACTORY_LAYOUT } from "./config/layout.ts";
import {
  computeRelativeDocLink,
  nextSequentialAdrId,
  resolveSundayWeekBucket,
} from "./docs/time-buckets.ts";
import { pathExists } from "./utils/fs.ts";

export type ArtifactKind =
  "playbook" | "skill" | "rule" | "agent" | "principle" | "adr";

export interface ScaffoldOptions {
  readonly rootDir: string;
  readonly kind: ArtifactKind;
  readonly slug: string;
  readonly domain?: string;
  readonly date?: string;
}

export interface ScaffoldResult {
  readonly createdPaths: readonly string[];
}

function titleFromSlug(slug: string): string {
  return slug
    .split("-")
    .map((word) => word[0]?.toUpperCase() + word.slice(1))
    .join(" ");
}

function validateSlug(slug: string, field = "name"): void {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(
      `${field} must be lowercase kebab-case (received "${slug}").`,
    );
  }
}

async function makeFiles(
  rootDir: string,
  files: ReadonlyMap<string, string>,
): Promise<ScaffoldResult> {
  const absolutePaths = [...files.keys()].map((filePath) =>
    path.resolve(rootDir, filePath),
  );
  for (const filePath of absolutePaths) {
    if (await pathExists(filePath)) {
      throw new Error(
        `Refusing to overwrite existing path: ${path.relative(rootDir, filePath)}`,
      );
    }
  }

  const created: string[] = [];
  try {
    for (const [relativePath, contents] of files) {
      const absolutePath = path.resolve(rootDir, relativePath);
      await mkdir(path.dirname(absolutePath), { recursive: true });
      await writeFile(absolutePath, contents, { encoding: "utf8", flag: "wx" });
      created.push(absolutePath);
    }
  } catch (error: unknown) {
    await Promise.all(created.map((filePath) => rm(filePath, { force: true })));
    throw error;
  }
  return { createdPaths: [...files.keys()] };
}

/** Creates one supported artifact and its required companion files. */
export async function scaffoldArtifact(
  options: ScaffoldOptions,
): Promise<ScaffoldResult> {
  const { rootDir, kind, slug } = options;
  validateSlug(slug);
  const title = titleFromSlug(slug);
  const date = options.date ?? new Date().toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error(`date must use YYYY-MM-DD format (received "${date}").`);
  }
  const roots = FACTORY_LAYOUT.roots;
  const files = new Map<string, string>();

  if (kind === "playbook") {
    files.set(
      `${roots.playbooks}/${slug}.md`,
      [
        "---",
        `name: ${slug}`,
        `title: "${title} Playbook"`,
        `description: "Sequence ${slug} work cleanly from trigger to exit and recovery."`,
        "owner: agents/architect-agent/AGENT.md",
        "layers: [common]",
        "principles:",
        "  - principles/kiss.md",
        "skills:",
        "  - skills/productivity/context/SKILL.md",
        `tags: [playbooks, ${slug}]`,
        "---",
        "",
        `# ${title} Playbook`,
        "",
        `Order ${slug} work in clear, verifiable steps.`,
        "",
        "## Trigger & Scope",
        "",
        "- **Use when:** State exact trigger conditions and exclusions.",
        "- **Owner:** [`architect-agent`](../agents/architect-agent/AGENT.md).",
        "- **Why / Judgement:** [`kiss.md`](../principles/kiss.md).",
        "",
        "## Sequence",
        "",
        "1. **Ground scope:** Run [`context`](../skills/productivity/context/SKILL.md) to verify facts before edits.",
        "",
        "## Exit & Recovery",
        "",
        "- **Done when:** State measurable exit criteria.",
        "- **Recovery:** State the stop condition and rollback step.",
        "",
      ].join("\n"),
    );
  } else if (kind === "skill") {
    const base = `${roots.skills}/productivity/${slug}`;
    files.set(
      `${base}/SKILL.md`,
      [
        "---",
        `name: ${slug}`,
        `description: "Describe what ${slug} does, when to use it, and when not to use it."`,
        `tags: [${slug}]`,
        "---",
        "",
        `# ${title}`,
        "",
        "State what this skill does in one direct sentence.",
        "",
        "## Role & Scope",
        "",
        "- **Owner:** [`architect-agent`](../../../agents/architect-agent/AGENT.md).",
        "- **Use when:** State exact trigger conditions. **Do not use for:** State explicit exclusions.",
        "",
        "## Workflow",
        "",
        "1. **Step one:** Describe the first verifiable action.",
        "",
        "## Output & Guards",
        "",
        "- **Output:** State the exact output format or artifact.",
        "- **Guards:** State non-negotiable failure and stop conditions.",
        "",
      ].join("\n"),
    );
    files.set(
      `${base}/agents/openai.yaml`,
      `interface:\n  display_name: "${title}"\n  short_description: "Describe ${slug} in under 120 characters"\n  default_prompt: "Use $${slug} to execute the verified ${slug} workflow and report the output."\n`,
    );
  } else if (kind === "rule") {
    if (options.domain !== undefined) validateSlug(options.domain, "domain");
    const isTypeScript = options.domain !== undefined;
    const base = isTypeScript
      ? `${roots.rules}/typescript/${options.domain}`
      : `${roots.rules}/global`;
    const principles = isTypeScript
      ? 'principles: ["principles/kiss.md"]\n'
      : "";
    files.set(
      `${base}/${slug}.md`,
      `---\nname: ${slug}\ndescription: TODO: Describe the rule.\nscope: TODO: State the scope.\nappliesTo: ["**/*"]\nlayers: ["common"]\n${principles}alwaysApply: false\n---\n\n# ${title}\n\nTODO: Document the rule and its actionable directives.\n`,
    );
  } else if (kind === "agent") {
    const base = `${roots.agents}/${slug}`;
    files.set(
      `${base}/AGENT.md`,
      `---\nname: ${slug}\ntitle: "${title}"\nrole: "TODO: Define the agent role."\ndescription: "TODO: Describe when this agent should be consulted."\nskills: []\nconsultedSkills: []\nrules: []\ntags: [${slug}]\n---\n\n# ${title}\n\n## Ownership\n\n- TODO: Define primary/consulted ownership.\n\n## Operating Rules\n\n- TODO: Add role guidance, boundaries, and delegation contract.\n`,
    );
  } else if (kind === "principle") {
    files.set(
      `${roots.principles}/${slug}.md`,
      `---\nid: factory.${slug}\ntitle: "${title}"\ntype: concept\nstatus: draft\nscope: [software-architecture]\nowner: TODO\nauthority: canonical\ncreated: ${date}\nlastVerified: ${date}\nreviewAfter: ${date}\nsources: ["TODO: Add an authoritative source."]\ntags: [${slug}]\n---\n\n# ${title}\n\nTODO: State the principle and explain its practical implications.\n\n## Cross-References\n\n- TODO: Link related rules and principles.\n`,
    );
  } else {
    const adrDir = path.resolve(rootDir, roots.docs, "adr");
    const adrId = await nextSequentialAdrId(adrDir);
    const bucket = resolveSundayWeekBucket(date);
    const adrPath = `${roots.docs}/adr/${bucket.bucketRelPath}/${adrId}-${slug}.md`;
    const contextMapRel = computeRelativeDocLink(
      adrPath,
      `${roots.docs}/context/CONTEXT-MAP.md`,
    );
    const template = path.resolve(rootDir, roots.templates, "ADR.md");
    const adr = (await readFile(template, "utf8"))
      .replaceAll("ADR-NNNN", adrId)
      .replaceAll("<Short Decision Title>", title)
      .replaceAll("YYYY-MM-DD", date)
      .replace(
        /\.\.\/(?:\.\.\/)*context\/<feature>-<date>\/CONTEXT\.md|\.\.\/(?:\.\.\/)*context\/YYYY-MM\/<sunday>\/<feature>\/CONTEXT\.md/,
        contextMapRel,
      );
    files.set(adrPath, adr);
  }

  return makeFiles(rootDir, files);
}
