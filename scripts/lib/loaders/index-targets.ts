import path from "node:path";

import { FACTORY_LAYOUT } from "../config/layout.ts";
import { MONTH_BUCKET_PATTERN } from "../docs/time-buckets.ts";
import {
  listAgentSpecFiles,
  listEvalJsonFiles,
  listFlatMarkdownFiles,
  listImmediateSubdirectories,
  listSkillFiles,
} from "./document-discovery.ts";
import { pathExists, toPosixRelative, walkFiles } from "../utils/fs.ts";

/** Returns the canonical target paths covered by each repository index. */
export async function collectIndexTargets(
  rootDir: string,
): Promise<ReadonlyMap<string, readonly string[]>> {
  const roots = FACTORY_LAYOUT.roots;
  const targetsByIndex = new Map<string, string[]>();
  const add = (indexPath: string, targets: readonly string[]): void => {
    targetsByIndex.set(indexPath, [...new Set(targets)].sort());
  };

  add(roots.readme, [
    roots.agents,
    roots.evals,
    roots.githubIndex,
    roots.playbooks,
    roots.principles,
    roots.rules,
    roots.skills,
    roots.templates,
    roots.docs,
    `${roots.docs}/guide`,
    roots.schemas,
    roots.scripts,
  ]);

  const agentFiles = await listAgentSpecFiles(
    path.resolve(rootDir, roots.agents),
  );
  add(
    `${roots.agents}/README.md`,
    agentFiles.map((filePath) => toPosixRelative(rootDir, filePath)),
  );

  const evalFiles = await listEvalJsonFiles(path.resolve(rootDir, roots.evals));
  add(
    `${roots.evals}/README.md`,
    evalFiles.map((filePath) => toPosixRelative(rootDir, filePath)),
  );

  const workflowFiles = await walkFiles(
    path.resolve(rootDir, roots.github, "workflows"),
    (name) => name.endsWith(".yml") || name.endsWith(".yaml"),
  );
  const actionFiles = await walkFiles(
    path.resolve(rootDir, roots.github, "actions"),
    (name) => name === "action.yml" || name === "action.yaml",
  );
  const githubTargets = [...workflowFiles, ...actionFiles].map((filePath) =>
    toPosixRelative(rootDir, filePath),
  );
  const dependabotPath = path.resolve(rootDir, roots.github, "dependabot.yaml");
  if (await pathExists(dependabotPath)) {
    githubTargets.push(`${roots.github}/dependabot.yaml`);
  }
  add(roots.githubIndex, githubTargets);

  const playbookFiles = await listFlatMarkdownFiles(
    path.resolve(rootDir, roots.playbooks),
  );
  add(
    `${roots.playbooks}/README.md`,
    playbookFiles.map((filePath) => toPosixRelative(rootDir, filePath)),
  );

  const principleFiles = await listFlatMarkdownFiles(
    path.resolve(rootDir, roots.principles),
  );
  add(
    `${roots.principles}/README.md`,
    principleFiles.map((filePath) => toPosixRelative(rootDir, filePath)),
  );

  add(`${roots.rules}/README.md`, [
    roots.principles,
    `${roots.rules}/global`,
    `${roots.rules}/typescript`,
  ]);
  const globalRuleFiles = await listFlatMarkdownFiles(
    path.resolve(rootDir, roots.rules, "global"),
  );
  add(
    `${roots.rules}/global/README.md`,
    globalRuleFiles.map((filePath) => toPosixRelative(rootDir, filePath)),
  );

  const ruleDomains = await listImmediateSubdirectories(
    path.resolve(rootDir, roots.rules, "typescript"),
  );
  add(
    `${roots.rules}/typescript/README.md`,
    ruleDomains.map((domain) => `${roots.rules}/typescript/${domain}`),
  );
  for (const domain of ruleDomains) {
    const ruleFiles = await listFlatMarkdownFiles(
      path.resolve(rootDir, roots.rules, "typescript", domain),
    );
    add(
      `${roots.rules}/typescript/${domain}/README.md`,
      ruleFiles.map((filePath) => toPosixRelative(rootDir, filePath)),
    );
  }

  const skillCategories = await listImmediateSubdirectories(
    path.resolve(rootDir, roots.skills),
  );
  const allSkillFiles = await listSkillFiles(
    path.resolve(rootDir, roots.skills),
  );
  add(`${roots.skills}/README.md`, [
    ...skillCategories.map((category) => `${roots.skills}/${category}`),
    ...allSkillFiles.map((filePath) => toPosixRelative(rootDir, filePath)),
  ]);
  for (const category of skillCategories) {
    const skillFiles = await listSkillFiles(
      path.resolve(rootDir, roots.skills, category),
    );
    add(
      `${roots.skills}/${category}/README.md`,
      skillFiles.map((filePath) => toPosixRelative(rootDir, filePath)),
    );
  }

  const templateFiles = await listFlatMarkdownFiles(
    path.resolve(rootDir, roots.templates),
  );
  add(
    `${roots.templates}/README.md`,
    templateFiles.map((filePath) => toPosixRelative(rootDir, filePath)),
  );

  const schemaFiles = await walkFiles(
    path.resolve(rootDir, roots.schemas),
    (name) => name.endsWith(".schema.json"),
  );
  add(
    `${roots.schemas}/README.md`,
    schemaFiles.map((filePath) => toPosixRelative(rootDir, filePath)),
  );

  const scriptFiles = await walkFiles(
    path.resolve(rootDir, roots.scripts),
    (name) => name.endsWith(".ts"),
  );
  add(
    `${roots.scripts}/README.md`,
    scriptFiles.map((filePath) => toPosixRelative(rootDir, filePath)),
  );

  add(`${roots.docs}/README.md`, [
    `${roots.docs}/adr`,
    `${roots.docs}/context`,
    `${roots.docs}/guide`,
    `${roots.docs}/tasks`,
  ]);
  const adrRoot = path.resolve(rootDir, roots.docs, "adr");
  const adrMonths = (await listImmediateSubdirectories(adrRoot)).filter((dir) =>
    MONTH_BUCKET_PATTERN.test(dir),
  );
  if (adrMonths.length > 0) {
    const flatAdrs = (await listFlatMarkdownFiles(adrRoot))
      .map((filePath) => toPosixRelative(rootDir, filePath))
      .filter((filePath) => path.basename(filePath).startsWith("ADR-"));
    add(`${roots.docs}/adr/README.md`, [
      ...adrMonths.map((month) => `${roots.docs}/adr/${month}/README.md`),
      ...flatAdrs,
    ]);
    for (const month of adrMonths) {
      const monthAdrs = await walkFiles(
        path.join(adrRoot, month),
        (name) => name.startsWith("ADR-") && name.endsWith(".md"),
      );
      add(
        `${roots.docs}/adr/${month}/README.md`,
        monthAdrs.map((filePath) => toPosixRelative(rootDir, filePath)),
      );
    }
  } else {
    const adrFiles = await listFlatMarkdownFiles(adrRoot);
    add(
      `${roots.docs}/adr/README.md`,
      adrFiles
        .map((filePath) => toPosixRelative(rootDir, filePath))
        .filter((filePath) => path.basename(filePath).startsWith("ADR-")),
    );
  }

  const tasksRoot = path.resolve(rootDir, roots.docs, "tasks");
  const taskMonths = (await listImmediateSubdirectories(tasksRoot)).filter(
    (dir) => MONTH_BUCKET_PATTERN.test(dir),
  );
  if (taskMonths.length > 0) {
    const topSubdirs = await listImmediateSubdirectories(tasksRoot);
    const flatTasks: string[] = [];
    for (const subdir of topSubdirs) {
      if (MONTH_BUCKET_PATTERN.test(subdir)) {
        continue;
      }
      const candidate = path.join(tasksRoot, subdir, "TASK.md");
      if (await pathExists(candidate)) {
        flatTasks.push(toPosixRelative(rootDir, candidate));
      }
    }
    add(`${roots.docs}/tasks/README.md`, [
      ...taskMonths.map((month) => `${roots.docs}/tasks/${month}/README.md`),
      ...flatTasks,
    ]);
    for (const month of taskMonths) {
      const monthTasks = await walkFiles(
        path.join(tasksRoot, month),
        (name) => name === "TASK.md",
      );
      add(
        `${roots.docs}/tasks/${month}/README.md`,
        monthTasks.map((filePath) => toPosixRelative(rootDir, filePath)),
      );
    }
  } else {
    const taskFiles = await walkFiles(tasksRoot, (name) => name === "TASK.md");
    add(
      `${roots.docs}/tasks/README.md`,
      taskFiles.map((filePath) => toPosixRelative(rootDir, filePath)),
    );
  }

  const contextRoot = path.resolve(rootDir, roots.docs, "context");
  const contextMonths = (await listImmediateSubdirectories(contextRoot)).filter(
    (dir) => MONTH_BUCKET_PATTERN.test(dir),
  );
  const contextIndexTargets = [`${roots.docs}/context/CONTEXT-MAP.md`];
  if (await pathExists(path.join(contextRoot, "ARCHIVE.md"))) {
    contextIndexTargets.push(`${roots.docs}/context/ARCHIVE.md`);
  }
  for (const month of contextMonths) {
    contextIndexTargets.push(`${roots.docs}/context/${month}/README.md`);
    const monthContexts = await walkFiles(
      path.join(contextRoot, month),
      (name) => name === "CONTEXT.md",
    );
    add(
      `${roots.docs}/context/${month}/README.md`,
      monthContexts.map((filePath) => toPosixRelative(rootDir, filePath)),
    );
  }
  add(`${roots.docs}/context/README.md`, contextIndexTargets);
  const guideFiles = await listFlatMarkdownFiles(
    path.resolve(rootDir, roots.docs, "guide"),
  );
  add(
    `${roots.docs}/guide/README.md`,
    guideFiles.map((filePath) => toPosixRelative(rootDir, filePath)),
  );

  return targetsByIndex;
}
