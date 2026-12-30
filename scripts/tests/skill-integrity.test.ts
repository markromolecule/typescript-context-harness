import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import {
  MAX_OPENAI_DEFAULT_PROMPT_CHARS,
  MAX_OPENAI_SHORT_DESCRIPTION_CHARS,
  MAX_SKILL_LINES,
  MAX_SKILL_WORDS,
  validateSkillIntegrity,
} from "../lib/validators/skill-integrity.ts";

async function withTempSkill(
  fn: (rootDir: string, skillRelPath: string) => Promise<void>,
): Promise<void> {
  const rootDir = await mkdtemp(path.join(os.tmpdir(), "cf-skill-int-"));
  const skillRelPath = "skills/engineering/demo/SKILL.md";
  await mkdir(path.join(rootDir, "skills/engineering/demo/agents"), {
    recursive: true,
  });
  await mkdir(path.join(rootDir, "skills/engineering/demo/references"), {
    recursive: true,
  });
  await mkdir(path.join(rootDir, "agents/architect-agent"), {
    recursive: true,
  });
  await writeFile(
    path.join(rootDir, "agents/architect-agent/AGENT.md"),
    "---\nname: architect-agent\n---\n# Architect\n",
    "utf8",
  );
  try {
    await fn(rootDir, skillRelPath);
  } finally {
    await rm(rootDir, { recursive: true, force: true });
  }
}

const VALID_SKILL_MD = [
  "---",
  "name: demo",
  'description: "Run deterministic checks on demo code. Use for demo edits. Do not use for unrelated modules."',
  "tags: [demo, quality]",
  "---",
  "",
  "# Demo Skill",
  "",
  "Run crisp checks and report exact evidence.",
  "",
  "## Role & Scope",
  "",
  "- **Owner:** [`architect-agent`](../../../agents/architect-agent/AGENT.md).",
  "- **Reference:** [`references/guide.md`](./references/guide.md).",
  "",
  "## Workflow",
  "",
  "1. Run `pnpm test` and keep URLs like https://github.com/org/typescript-context-harness.git intact.",
  "2. Inline literals like `leverage` and fenced examples stay exempt:",
  "```text",
  "Example — harness leverage",
  "```",
  "",
  "## Output & Guards",
  "",
  "- **Output:** Compact verdict table.",
  "- **Guards:** Never skip failing tests.",
].join("\n");

const VALID_OPENAI_YAML = [
  "interface:",
  '  display_name: "Demo"',
  '  short_description: "Run deterministic checks on demo code"',
  '  default_prompt: "Use $demo to run checks and report a compact verdict."',
].join("\n");

test("validateSkillIntegrity passes valid canonical skill and ignores code/URL literals", async () => {
  await withTempSkill(async (rootDir, skillRelPath) => {
    await writeFile(
      path.join(rootDir, "skills/engineering/demo/references/guide.md"),
      "# Guide\n\nUse `pnpm test` directly.\n",
      "utf8",
    );
    await writeFile(
      path.join(rootDir, "skills/engineering/demo/agents/openai.yaml"),
      VALID_OPENAI_YAML,
      "utf8",
    );

    const res = await validateSkillIntegrity(
      rootDir,
      skillRelPath,
      VALID_SKILL_MD,
      { name: "demo", tags: ["demo"] },
    );

    assert.deepEqual(res.findings, []);
    assert.deepEqual(res.linkedAgents, ["agents/architect-agent/AGENT.md"]);
  });
});

test("validateSkillIntegrity rejects line/word bloat, missing sections, oversized openai.yaml, and filler prose", async () => {
  await withTempSkill(async (rootDir, skillRelPath) => {
    await writeFile(
      path.join(rootDir, "skills/engineering/demo/references/guide.md"),
      "# Guide\n\nThis reference will streamline and leverage every check.\n",
      "utf8",
    );
    await writeFile(
      path.join(rootDir, "skills/engineering/demo/agents/openai.yaml"),
      [
        "interface:",
        '  display_name: "Demo"',
        `  short_description: "${"a".repeat(MAX_OPENAI_SHORT_DESCRIPTION_CHARS + 5)}"`,
        `  default_prompt: "${"b".repeat(MAX_OPENAI_DEFAULT_PROMPT_CHARS + 5)}"`,
      ].join("\n"),
      "utf8",
    );

    const fillerLines = Array.from(
      { length: MAX_SKILL_LINES + 5 },
      (_, i) => `word${i} alpha beta gamma delta epsilon zeta`,
    ).join("\n");
    const bloatedMd = [
      "---",
      "name: demo",
      'description: "Bloated demo skill exceeding line, word, section, and copy rules."',
      "tags: [demo]",
      "---",
      "# Demo",
      "## Role & Scope",
      "- [`references/guide.md`](./references/guide.md)",
      "## Workflow",
      "In this section we leverage an em-dash — relentlessly!!",
      fillerLines,
    ].join("\n");

    const res = await validateSkillIntegrity(rootDir, skillRelPath, bloatedMd, {
      name: "demo",
      tags: ["demo"],
    });

    const messages = res.findings.map((f) => f.message);
    assert.ok(
      messages.some((m) =>
        m.includes(`exceeds budget of ${MAX_SKILL_LINES} lines`),
      ),
      "Expected line budget finding",
    );
    assert.ok(
      messages.some((m) =>
        m.includes(`exceeds budget of ${MAX_SKILL_WORDS} words`),
      ),
      "Expected word budget finding",
    );
    assert.ok(
      messages.some((m) =>
        m.includes('missing required section "## Output & Guards"'),
      ),
      "Expected missing canonical section finding",
    );
    assert.ok(
      messages.some((m) => m.includes("short_description has")),
      "Expected openai.yaml short_description cap finding",
    );
    assert.ok(
      messages.some((m) => m.includes("default_prompt has")),
      "Expected openai.yaml default_prompt cap finding",
    );
    assert.ok(
      messages.some((m) => m.includes("em-dash")),
      "Expected em-dash finding",
    );
    assert.ok(
      messages.some((m) => m.includes('"leverage"')),
      "Expected banned filler word finding in SKILL.md",
    );
    assert.ok(
      messages.some((m) => m.includes('"streamline"')),
      "Expected banned filler word finding in references/guide.md",
    );
  });
});
