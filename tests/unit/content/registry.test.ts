import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { join, resolve } from "node:path";
import { describe, it } from "node:test";
import { parse } from "yaml";

interface Registry {
  auditors: Array<{ id: string; smell_catalog?: Record<string, string[]> }>;
}

describe("canonical content coverage", () => {
  it("preserves every original lens and requested audit category", async () => {
    const source = await readFile(resolve("content", "auditors", "registry.yaml"), "utf8");
    const registry = parse(source) as Registry;
    const ids = new Set(registry.auditors.map((auditor) => auditor.id));
    const required = [
      "documentation", "ci_cd", "git_history", "build", "compilation_warnings",
      "code_structure", "dependencies", "dependency_freshness", "quality_metrics",
      "hotspots", "accessibility", "eco_design", "architecture", "code_quality",
      "testing", "security", "performance", "database", "resilience", "observability",
      "devops", "developer_experience", "sustainability", "business",
    ];
    for (const id of required) assert.ok(ids.has(id), `Missing auditor ${id}`);

    const catalog = registry.auditors.find((auditor) => auditor.id === "code_quality")?.smell_catalog;
    const smells = Object.values(catalog ?? {}).flat();
    assert.equal(smells.length, 28);
    assert.equal(new Set(smells).size, 28);
  });

  it("ships exactly the requested 18 canonical skills", async () => {
    const root = resolve("content", "skills");
    const directories = (await readdir(root, { withFileTypes: true })).filter((entry) => entry.isDirectory());
    assert.equal(directories.length, 18);
    for (const directory of directories) {
      const source = await readFile(join(root, directory.name, "SKILL.md"), "utf8");
      assert.match(source, new RegExp(`name: ${directory.name}(?:\\r?\\n)`));
      assert.match(source, /disable-model-invocation: true/u);
    }
  });
});
