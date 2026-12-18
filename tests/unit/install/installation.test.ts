import assert from "node:assert/strict";
import { access, mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import {
  doctorInstallation,
  initInstallation,
  parseInstallationManifest,
  readInstallationManifest,
  statusInstallation,
  uninstallInstallation,
  updateInstallation,
} from "../../../src/install/index.js";

interface Fixture {
  readonly project: string;
  readonly content: string;
  readonly skillFile: string;
  readonly sharedWorkflow: string;
}

async function pathExists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

function skill(description: string): string {
  return `---
name: outside-in-test
description: ${description}
disable-model-invocation: false
metadata:
  version: "0.1.0"
---

# Test workflow

Read \`.outside-in/framework/workflows/discovery.md\` and follow it.
`;
}

async function fixture(): Promise<Fixture> {
  const root = await mkdtemp(join(tmpdir(), "outside-in-install-"));
  const project = join(root, "project");
  const contentBase = join(root, "canonical", "content");
  const content = join(contentBase, "skills");
  const skillDirectory = join(content, "outside-in-test");
  const skillFile = join(skillDirectory, "SKILL.md");
  const sharedWorkflow = join(contentBase, "workflows", "discovery.md");
  await mkdir(project, { recursive: true });
  await mkdir(skillDirectory, { recursive: true });
  await mkdir(join(contentBase, "workflows"), { recursive: true });
  await writeFile(skillFile, skill("Initial explicit test skill."));
  await writeFile(sharedWorkflow, "# Shared discovery method\n");
  return { project, content, skillFile, sharedWorkflow };
}

describe("agent installation lifecycle", () => {
  it("installs Cursor skills and shared framework content with a SHA-256 manifest", async () => {
    const setup = await fixture();
    const result = await initInstallation({
      root: setup.project,
      agent: "cursor",
      contentRoot: setup.content,
    });

    assert.equal(result.status, "ok");
    assert.equal(result.ok, true);
    const installedSkill = join(
      setup.project,
      ".cursor",
      "skills",
      "outside-in-test",
      "SKILL.md",
    );
    const installedText = await readFile(installedSkill, "utf8");
    assert.match(installedText, /disable-model-invocation: true/u);
    assert.equal(
      await readFile(
        join(setup.project, ".outside-in", "framework", "workflows", "discovery.md"),
        "utf8",
      ),
      "# Shared discovery method\n",
    );

    const manifest = await readInstallationManifest(setup.project);
    assert.equal(manifest?.agents.cursor?.files.length, 2);
    assert.ok(manifest?.agents.cursor?.files.every((file) => /^[a-f0-9]{64}$/u.test(file.sha256)));
    const status = await statusInstallation({
      root: setup.project,
      agent: "cursor",
      contentRoot: setup.content,
    });
    assert.equal(status.status, "ok");
    assert.ok(status.files.every((file) => file.state === "current"));
  });

  it("renders Codex skills without Cursor-only fields", async () => {
    const setup = await fixture();
    await initInstallation({ root: setup.project, agent: "codex", contentRoot: setup.content });
    const installed = await readFile(
      join(setup.project, ".agents", "skills", "outside-in-test", "SKILL.md"),
      "utf8",
    );
    assert.doesNotMatch(installed, /disable-model-invocation/u);
    assert.match(installed, /name: outside-in-test/u);
  });

  it("preserves local modifications by default and updates them only with force", async () => {
    const setup = await fixture();
    await initInstallation({ root: setup.project, agent: "cursor", contentRoot: setup.content });
    const installed = join(
      setup.project,
      ".cursor",
      "skills",
      "outside-in-test",
      "SKILL.md",
    );
    await writeFile(installed, "locally customized\n");
    await writeFile(setup.skillFile, skill("Updated canonical test skill."));

    const safeUpdate = await updateInstallation({
      root: setup.project,
      agent: "cursor",
      contentRoot: setup.content,
    });
    assert.equal(safeUpdate.status, "partial");
    assert.equal(await readFile(installed, "utf8"), "locally customized\n");
    assert.ok(safeUpdate.actions.some((item) => item.kind === "preserve"));

    const forced = await updateInstallation({
      root: setup.project,
      agent: "cursor",
      contentRoot: setup.content,
      force: true,
    });
    assert.equal(forced.status, "ok");
    assert.match(await readFile(installed, "utf8"), /Updated canonical test skill/u);
  });

  it("keeps shared framework files until the last adapter is uninstalled", async () => {
    const setup = await fixture();
    await initInstallation({ root: setup.project, agent: "cursor", contentRoot: setup.content });
    await initInstallation({ root: setup.project, agent: "codex", contentRoot: setup.content });
    const shared = join(
      setup.project,
      ".outside-in",
      "framework",
      "workflows",
      "discovery.md",
    );

    await uninstallInstallation({ root: setup.project, agent: "cursor", contentRoot: setup.content });
    assert.equal(await pathExists(shared), true);
    assert.equal(
      await pathExists(join(setup.project, ".cursor", "skills", "outside-in-test", "SKILL.md")),
      false,
    );

    await uninstallInstallation({ root: setup.project, agent: "codex", contentRoot: setup.content });
    assert.equal(await pathExists(shared), false);
    assert.equal(await readInstallationManifest(setup.project), null);
  });

  it("releases ownership but preserves modified files during uninstall", async () => {
    const setup = await fixture();
    await initInstallation({ root: setup.project, agent: "claude", contentRoot: setup.content });
    const installed = join(
      setup.project,
      ".claude",
      "skills",
      "outside-in-test",
      "SKILL.md",
    );
    await writeFile(installed, "manual Claude customization\n");
    const result = await uninstallInstallation({
      root: setup.project,
      agent: "claude",
      contentRoot: setup.content,
    });
    assert.equal(result.status, "partial");
    assert.equal(await readFile(installed, "utf8"), "manual Claude customization\n");
    assert.equal(await readInstallationManifest(setup.project), null);
  });

  it("supports a side-effect-free dry run", async () => {
    const setup = await fixture();
    const result = await initInstallation({
      root: setup.project,
      agent: "cursor",
      contentRoot: setup.content,
      dryRun: true,
    });
    assert.equal(result.changed, true);
    assert.equal(await pathExists(join(setup.project, ".cursor")), false);
    assert.equal(await readInstallationManifest(setup.project), null);
  });

  it("reports missing files as unhealthy", async () => {
    const setup = await fixture();
    const result = await doctorInstallation({
      root: setup.project,
      agent: "cursor",
      contentRoot: setup.content,
    });
    assert.equal(result.healthy, true);
    assert.equal(result.ok, false);
    assert.ok(result.checks.some((check) => check.id === "installation" && check.severity === "warning"));
  });
});

describe("manifest validation", () => {
  it("rejects traversal paths before any filesystem operation", () => {
    const malicious = JSON.stringify({
      schemaVersion: 1,
      frameworkVersion: "0.1.0",
      agents: {
        cursor: {
          adapter: "cursor",
          installedAt: "2026-12-17T00:00:00.000Z",
          updatedAt: "2026-12-17T00:00:00.000Z",
          files: [
            {
              path: "../outside.md",
              source: "outside-in-test/SKILL.md",
              skill: "outside-in-test",
              sha256: "a".repeat(64),
            },
          ],
        },
      },
    });
    assert.throws(() => parseInstallationManifest(malicious), /normalized project-relative path/u);
  });
});
