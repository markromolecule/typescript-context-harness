import assert from "node:assert/strict";
import { cp, mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import { scaffoldArtifact } from "../lib/scaffolding.ts";
import { validatePlaybookIntegrity } from "../lib/validators/playbook-integrity.ts";
import { validateSkillIntegrity } from "../lib/validators/skill-integrity.ts";

test("scaffoldArtifact creates every supported artifact with its companions", async () => {
  const rootDir = await mkdtemp(path.join(os.tmpdir(), "cf-scaffold-"));
  try {
    await cp(
      path.resolve("templates/ADR.md"),
      path.join(rootDir, "templates/ADR.md"),
      { recursive: true },
    ).catch(async () => {
      const { mkdir } = await import("node:fs/promises");
      await mkdir(path.join(rootDir, "templates"), { recursive: true });
      await cp(
        path.resolve("templates/ADR.md"),
        path.join(rootDir, "templates/ADR.md"),
      );
    });

    const skill = await scaffoldArtifact({
      rootDir,
      kind: "skill",
      slug: "new-skill",
    });
    assert.deepEqual(skill.createdPaths, [
      "skills/productivity/new-skill/SKILL.md",
      "skills/productivity/new-skill/agents/openai.yaml",
    ]);
    const skillMd = await readFile(
      path.join(rootDir, skill.createdPaths[0]!),
      "utf8",
    );
    assert.match(skillMd, /name: new-skill/);
    assert.match(skillMd, /## Role & Scope/);
    assert.match(skillMd, /## Workflow/);
    assert.match(skillMd, /## Output & Guards/);
    const { mkdir } = await import("node:fs/promises");
    await mkdir(path.join(rootDir, "agents/architect-agent"), {
      recursive: true,
    });
    const { writeFile } = await import("node:fs/promises");
    await writeFile(
      path.join(rootDir, "agents/architect-agent/AGENT.md"),
      "---\nname: architect-agent\n---\n# Architect\n",
      "utf8",
    );
    const skillCheck = await validateSkillIntegrity(
      rootDir,
      skill.createdPaths[0]!,
      skillMd,
      { name: "new-skill", tags: ["new-skill"] },
    );
    assert.deepEqual(skillCheck.findings, []);

    await mkdir(path.join(rootDir, "principles"), { recursive: true });
    await mkdir(path.join(rootDir, "skills/productivity/context"), {
      recursive: true,
    });
    await writeFile(
      path.join(rootDir, "principles/kiss.md"),
      "---\nid: kiss\n---\n# KISS\n",
      "utf8",
    );
    await writeFile(
      path.join(rootDir, "skills/productivity/context/SKILL.md"),
      "---\nname: context\n---\n# Context\n",
      "utf8",
    );
    const playbook = await scaffoldArtifact({
      rootDir,
      kind: "playbook",
      slug: "release-rollout",
    });
    assert.deepEqual(playbook.createdPaths, ["playbooks/release-rollout.md"]);
    const playbookMd = await readFile(
      path.join(rootDir, playbook.createdPaths[0]!),
      "utf8",
    );
    const playbookCheck = await validatePlaybookIntegrity(
      rootDir,
      playbook.createdPaths[0]!,
      playbookMd,
      {
        name: "release-rollout",
        owner: "agents/architect-agent/AGENT.md",
        principles: ["principles/kiss.md"],
        skills: ["skills/productivity/context/SKILL.md"],
        tags: ["playbooks", "release-rollout"],
      },
    );
    assert.deepEqual(playbookCheck.findings, []);

    const globalRule = await scaffoldArtifact({
      rootDir,
      kind: "rule",
      slug: "new-rule",
      date: "2026-12-20",
    });
    assert.equal(globalRule.createdPaths[0], "rules/global/new-rule.md");
    const typescriptRule = await scaffoldArtifact({
      rootDir,
      kind: "rule",
      slug: "new-typescript-rule",
      domain: "common",
      date: "2026-12-20",
    });
    assert.equal(
      typescriptRule.createdPaths[0],
      "rules/typescript/common/new-typescript-rule.md",
    );
    const agent = await scaffoldArtifact({
      rootDir,
      kind: "agent",
      slug: "new-agent",
    });
    assert.deepEqual(agent.createdPaths, ["agents/new-agent/AGENT.md"]);
    const principle = await scaffoldArtifact({
      rootDir,
      kind: "principle",
      slug: "new-principle",
      date: "2026-12-20",
    });
    assert.equal(principle.createdPaths[0], "principles/new-principle.md");
    const adr = await scaffoldArtifact({
      rootDir,
      kind: "adr",
      slug: "new-decision",
      date: "2026-12-20",
    });
    assert.equal(
      adr.createdPaths[0],
      "docs/adr/2026-12/2026-12-20/ADR-0001-new-decision.md",
    );
    const adrContent = await readFile(
      path.join(rootDir, adr.createdPaths[0]!),
      "utf8",
    );
    assert.match(adrContent, /ADR-0001: New Decision/);
    assert.match(
      adrContent,
      /featureContext: \.\.\/\.\.\/\.\.\/context\/CONTEXT-MAP\.md/,
    );
  } finally {
    await rm(rootDir, { recursive: true, force: true });
  }
});

test("scaffoldArtifact rejects invalid names and collisions without overwriting", async () => {
  const rootDir = await mkdtemp(path.join(os.tmpdir(), "cf-scaffold-safe-"));
  try {
    await assert.rejects(
      scaffoldArtifact({ rootDir, kind: "agent", slug: "../escape" }),
      /lowercase kebab-case/,
    );
    const first = await scaffoldArtifact({
      rootDir,
      kind: "principle",
      slug: "existing",
      date: "2026-12-20",
    });
    const original = await readFile(
      path.join(rootDir, first.createdPaths[0]!),
      "utf8",
    );
    await assert.rejects(
      scaffoldArtifact({
        rootDir,
        kind: "principle",
        slug: "existing",
        date: "2026-12-20",
      }),
      /Refusing to overwrite/,
    );
    assert.equal(
      await readFile(path.join(rootDir, first.createdPaths[0]!), "utf8"),
      original,
    );
  } finally {
    await rm(rootDir, { recursive: true, force: true });
  }
});
