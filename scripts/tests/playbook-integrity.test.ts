import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import {
  MAX_PLAYBOOK_LINES,
  MAX_PLAYBOOK_WORDS,
  validatePlaybookIntegrity,
} from "../lib/validators/playbook-integrity.ts";

async function withTempPlaybookRepo(
  fn: (rootDir: string, playbookRelPath: string) => Promise<void>,
): Promise<void> {
  const rootDir = await mkdtemp(path.join(os.tmpdir(), "cf-playbook-int-"));
  const playbookRelPath = "playbooks/demo.md";
  await Promise.all([
    mkdir(path.join(rootDir, "playbooks"), { recursive: true }),
    mkdir(path.join(rootDir, "agents/architect-agent"), { recursive: true }),
    mkdir(path.join(rootDir, "principles"), { recursive: true }),
    mkdir(path.join(rootDir, "skills/engineering/test"), { recursive: true }),
    mkdir(path.join(rootDir, "skills/engineering/review"), { recursive: true }),
    mkdir(path.join(rootDir, "rules/global"), { recursive: true }),
  ]);
  await Promise.all([
    writeFile(
      path.join(rootDir, "agents/architect-agent/AGENT.md"),
      "---\nname: architect-agent\n---\n# Architect\n",
      "utf8",
    ),
    writeFile(
      path.join(rootDir, "principles/kiss.md"),
      "---\nid: kiss\n---\n# KISS\n",
      "utf8",
    ),
    writeFile(
      path.join(rootDir, "principles/single-responsibility.md"),
      "---\nid: srp\n---\n# SRP\n",
      "utf8",
    ),
    writeFile(
      path.join(rootDir, "skills/engineering/test/SKILL.md"),
      "---\nname: test\n---\n# Test\n",
      "utf8",
    ),
    writeFile(
      path.join(rootDir, "skills/engineering/review/SKILL.md"),
      "---\nname: review\n---\n# Review\n",
      "utf8",
    ),
    writeFile(
      path.join(rootDir, "rules/global/git-commit.md"),
      "---\nname: git-commit\n---\n# Git Commit\n",
      "utf8",
    ),
  ]);
  try {
    await fn(rootDir, playbookRelPath);
  } finally {
    await rm(rootDir, { recursive: true, force: true });
  }
}

const VALID_PLAYBOOK_FRONTMATTER = {
  name: "demo",
  title: "Demo Playbook",
  description:
    "Sequence demo verification steps cleanly across tests and reviews.",
  owner: "agents/architect-agent/AGENT.md",
  layers: ["common"],
  principles: ["principles/kiss.md"],
  skills: ["skills/engineering/test/SKILL.md"],
  rules: ["rules/global/git-commit.md"],
  tags: ["playbooks", "demo"],
};

const VALID_PLAYBOOK_MD = [
  "---",
  "name: demo",
  'title: "Demo Playbook"',
  'description: "Sequence demo verification steps cleanly across tests and reviews."',
  "owner: agents/architect-agent/AGENT.md",
  "layers: [common]",
  "principles: [principles/kiss.md]",
  "skills: [skills/engineering/test/SKILL.md]",
  "rules: [rules/global/git-commit.md]",
  "tags: [playbooks, demo]",
  "---",
  "",
  "# Demo Playbook",
  "",
  "Order demo verification without redundant prose.",
  "",
  "## Trigger & Scope",
  "",
  "- **Owner:** [`architect-agent`](../agents/architect-agent/AGENT.md).",
  "- **Why / Judgement:** [`kiss.md`](../principles/kiss.md).",
  "- **Rules:** [`git-commit.md`](../rules/global/git-commit.md).",
  "",
  "## Sequence",
  "",
  "1. Run [`test`](../skills/engineering/test/SKILL.md) and ignore inline literals like `leverage`.",
  "```text",
  "Example — harness leverage",
  "```",
  "",
  "## Exit & Recovery",
  "",
  "- **Done when:** Checks exit 0.",
].join("\n");

test("validatePlaybookIntegrity passes valid canonical playbook with triad parity", async () => {
  await withTempPlaybookRepo(async (rootDir, playbookRelPath) => {
    const result = await validatePlaybookIntegrity(
      rootDir,
      playbookRelPath,
      VALID_PLAYBOOK_MD,
      VALID_PLAYBOOK_FRONTMATTER,
    );
    assert.deepEqual(result.findings, []);
  });
});

test("validatePlaybookIntegrity rejects line/word bloat, missing section, broken links, parity drift, and filler prose", async () => {
  await withTempPlaybookRepo(async (rootDir, playbookRelPath) => {
    const fillerLines = Array.from(
      { length: MAX_PLAYBOOK_LINES + 5 },
      (_, idx) => `step${idx} alpha beta gamma delta epsilon zeta`,
    ).join("\n");

    const badMd = [
      "---",
      "name: demo",
      'title: "Bad Playbook"',
      'description: "Bloated playbook violating every ADR-0022 quality gate."',
      "owner: agents/architect-agent/AGENT.md",
      "principles: [principles/kiss.md, principles/missing.md]",
      "skills: [skills/engineering/test/SKILL.md]",
      "rules: [rules/global/missing.md]",
      "tags: [playbooks]",
      "---",
      "# Bad Playbook",
      "## Trigger & Scope",
      "- Unlisted principle: [`srp`](../principles/single-responsibility.md)",
      "- Unlisted skill: [`review`](../skills/engineering/review/SKILL.md)",
      "- Broken link: [`nope`](../rules/global/does-not-exist.md)",
      "## Sequence",
      "In this section we leverage an em-dash — relentlessly!!",
      fillerLines,
    ].join("\n");

    const result = await validatePlaybookIntegrity(
      rootDir,
      playbookRelPath,
      badMd,
      {
        name: "demo",
        owner: "agents/architect-agent/AGENT.md",
        principles: ["principles/kiss.md", "principles/missing.md"],
        skills: ["skills/engineering/test/SKILL.md"],
        rules: ["rules/global/missing.md"],
        tags: ["playbooks"],
      },
    );

    const messages = result.findings.map((finding) => finding.message);
    assert.ok(
      messages.some((m) =>
        m.includes(`exceeds budget of ${MAX_PLAYBOOK_LINES} lines`),
      ),
      "Expected line budget finding",
    );
    assert.ok(
      messages.some((m) =>
        m.includes(`exceeds budget of ${MAX_PLAYBOOK_WORDS} words`),
      ),
      "Expected word budget finding",
    );
    assert.ok(
      messages.some((m) =>
        m.includes('missing required section "## Exit & Recovery"'),
      ),
      "Expected missing canonical section finding",
    );
    assert.ok(
      messages.some((m) =>
        m.includes('Declared principle "principles/missing.md" does not exist'),
      ),
      "Expected missing declared principle finding",
    );
    assert.ok(
      messages.some((m) =>
        m.includes('Declared rule "rules/global/missing.md" does not exist'),
      ),
      "Expected missing declared rule finding",
    );
    assert.ok(
      messages.some((m) => m.includes("Broken link")),
      "Expected broken Markdown link finding",
    );
    assert.ok(
      messages.some((m) =>
        m.includes(
          'Frontmatter owner "agents/architect-agent/AGENT.md" is not linked',
        ),
      ),
      "Expected owner body-link parity finding",
    );
    assert.ok(
      messages.some((m) =>
        m.includes(
          'Frontmatter principle "principles/kiss.md" is missing from playbook body',
        ),
      ),
      "Expected declared principle missing in body finding",
    );
    assert.ok(
      messages.some((m) =>
        m.includes(
          'Playbook body links "principles/single-responsibility.md" which is missing from frontmatter',
        ),
      ),
      "Expected undeclared body principle finding",
    );
    assert.ok(
      messages.some((m) =>
        m.includes(
          'Frontmatter skill "skills/engineering/test/SKILL.md" is missing from playbook body',
        ),
      ),
      "Expected declared skill missing in body finding",
    );
    assert.ok(
      messages.some((m) =>
        m.includes(
          'Playbook body links "skills/engineering/review/SKILL.md" which is missing from frontmatter',
        ),
      ),
      "Expected undeclared body skill finding",
    );
    assert.ok(
      messages.some((m) => m.includes("em-dash")),
      "Expected em-dash finding",
    );
    assert.ok(
      messages.some((m) => m.includes('"leverage"')),
      "Expected banned filler word finding",
    );
  });
});
