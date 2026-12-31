import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import {
  bootstrapHostRepository,
  HOST_BLOCK_START,
} from "../lib/sync/host-bootstrap.ts";
import { parseTargetList } from "../lib/targets.ts";
import { pathExists } from "../lib/utils/fs.ts";
import { extractRelativeMarkdownLinks } from "../lib/utils/markdown-links.ts";
import { resolveFactoryRoot } from "../lib/utils/paths.ts";

test("bootstrapHostRepository creates AGENTS.md, CLAUDE.md, and synced skills idempotently", async () => {
  const hostRoot = await mkdtemp(path.join(os.tmpdir(), "cf-host-boot-"));
  const factoryRoot = resolveFactoryRoot();
  try {
    const dry = await bootstrapHostRepository({
      factoryRoot,
      hostRoot,
      targets: parseTargetList("codex"),
      dryRun: true,
    });
    assert.equal(dry.agentsMd, "created");
    assert.equal(dry.claudeMd, "created");
    assert.equal(await pathExists(path.join(hostRoot, "AGENTS.md")), false);

    const first = await bootstrapHostRepository({
      factoryRoot,
      hostRoot,
      targets: parseTargetList("codex"),
    });
    assert.equal(first.agentsMd, "created");
    assert.equal(first.claudeMd, "created");
    assert.ok(first.skills.filesWritten > 0);
    const exportedToShip = path.join(
      hostRoot,
      ".agents/skills/to-ship/SKILL.md",
    );
    assert.equal(await pathExists(exportedToShip), true);
    const toShipContent = await readFile(exportedToShip, "utf8");
    const toShipLinks = extractRelativeMarkdownLinks(toShipContent);
    assert.ok(toShipLinks.includes("../context/SKILL.md"));
    assert.ok(toShipLinks.includes("../ship/SKILL.md"));
    for (const link of toShipLinks) {
      assert.equal(
        await pathExists(path.resolve(path.dirname(exportedToShip), link)),
        true,
        `Broken exported to-ship link: ${link}`,
      );
    }
    const exportedVerify = path.join(
      hostRoot,
      ".agents/skills/verify/SKILL.md",
    );
    const exportedVerifyPlaybook = path.join(
      hostRoot,
      ".agents/skills/verify/references/verification-playbook.md",
    );
    assert.equal(await pathExists(exportedVerify), true);
    assert.equal(await pathExists(exportedVerifyPlaybook), true);
    const verifyContent = await readFile(exportedVerify, "utf8");
    const verifyLinks = extractRelativeMarkdownLinks(verifyContent);
    assert.ok(verifyLinks.includes("references/verification-playbook.md"));
    for (const link of verifyLinks) {
      assert.equal(
        await pathExists(path.resolve(path.dirname(exportedVerify), link)),
        true,
        `Broken exported verify link: ${link}`,
      );
    }
    assert.equal(
      await pathExists(path.join(hostRoot, ".agents/skills/context/SKILL.md")),
      true,
    );
    assert.equal(
      await readFile(path.join(hostRoot, "CLAUDE.md"), "utf8"),
      "@AGENTS.md\n",
    );

    const second = await bootstrapHostRepository({
      factoryRoot,
      hostRoot,
      targets: parseTargetList("codex"),
    });
    assert.equal(second.agentsMd, "unchanged");
    assert.equal(second.claudeMd, "unchanged");
  } finally {
    await rm(hostRoot, { recursive: true, force: true });
  }
});

test("bootstrapHostRepository preserves custom host AGENTS.md and CLAUDE.md without overwriting", async () => {
  const hostRoot = await mkdtemp(path.join(os.tmpdir(), "cf-host-custom-"));
  const factoryRoot = resolveFactoryRoot();
  try {
    await writeFile(
      path.join(hostRoot, "AGENTS.md"),
      "# Custom Repo Rules\n\nKeep billing isolated.\n",
      "utf8",
    );
    await writeFile(
      path.join(hostRoot, "CLAUDE.md"),
      "# Custom Claude instructions\n",
      "utf8",
    );

    const res = await bootstrapHostRepository({
      factoryRoot,
      hostRoot,
      targets: parseTargetList("claude"),
    });
    assert.equal(res.agentsMd, "updated");
    assert.equal(res.claudeMd, "skipped");
    assert.equal(res.warnings.length, 1);

    const agentsContent = await readFile(
      path.join(hostRoot, "AGENTS.md"),
      "utf8",
    );
    assert.match(agentsContent, /Keep billing isolated\./);
    assert.match(agentsContent, /Mandatory `\/to-ship` 2-checkpoint loop/);
    assert.match(agentsContent, /→ verify → pre-ship/);
    assert.match(agentsContent, /Pre-PR Review Gate/);
    assert.match(agentsContent, /playbooks\/` \(what\/sequence\)/);
    assert.match(agentsContent, /resolve-context\.ts .*--checklist/);
    assert.match(agentsContent, /doc-path\.ts <context\|task\|adr>/);
    assert.match(agentsContent, /approve-task\.ts/);
    assert.match(agentsContent, /check-rules\.ts/);
    assert.equal(
      agentsContent.split(HOST_BLOCK_START).length - 1,
      1,
      "Expected exactly one managed context-factory block",
    );
    assert.equal(
      await readFile(path.join(hostRoot, "CLAUDE.md"), "utf8"),
      "# Custom Claude instructions\n",
    );
  } finally {
    await rm(hostRoot, { recursive: true, force: true });
  }
});

test("bootstrapHostRepository updates an existing marked block in place without duplicating", async () => {
  const hostRoot = await mkdtemp(path.join(os.tmpdir(), "cf-host-update-"));
  const factoryRoot = resolveFactoryRoot();
  try {
    await writeFile(
      path.join(hostRoot, "AGENTS.md"),
      [
        "# Top Custom",
        "",
        HOST_BLOCK_START,
        "stale managed content",
        "<!-- context-factory:end -->",
        "",
        "## Bottom Custom",
        "",
      ].join("\n"),
      "utf8",
    );

    const res = await bootstrapHostRepository({
      factoryRoot,
      hostRoot,
      targets: parseTargetList("codex"),
    });
    assert.equal(res.agentsMd, "updated");

    const updated = await readFile(path.join(hostRoot, "AGENTS.md"), "utf8");
    assert.match(updated, /# Top Custom/);
    assert.match(updated, /## Bottom Custom/);
    assert.doesNotMatch(updated, /stale managed content/);
    assert.equal(updated.split(HOST_BLOCK_START).length - 1, 1);
  } finally {
    await rm(hostRoot, { recursive: true, force: true });
  }
});

test("bootstrapHostRepository refuses to run against the factory repo root itself", async () => {
  const factoryRoot = resolveFactoryRoot();
  await assert.rejects(
    bootstrapHostRepository({
      factoryRoot,
      hostRoot: factoryRoot,
      targets: parseTargetList("codex"),
    }),
    /must be run from a host repository root/,
  );
});
