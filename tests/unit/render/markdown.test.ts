import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import type { OutsideInConfig } from "../../../src/config/types.js";
import { generateSeedDocumentation } from "../../../src/render/markdown.js";
import type { RepositoryInventory } from "../../../src/repository/scan.js";

const config = {
  output: { layout: "modular" }
} as OutsideInConfig;

const inventory: RepositoryInventory = {
  schemaVersion: 1,
  repository: { id: "fixture", name: "fixture", root: ".", commit: "abc123", scannedAt: "2026-12-16T00:00:00.000Z" },
  summary: { fileCount: 2, byteCount: 30, languages: [{ name: "TypeScript", files: 1 }] },
  manifests: ["package.json"], documentation: ["README.md"], ci: [], infrastructure: [], entrypoints: ["src/main.ts"],
  services: [{ path: ".", manifest: "package.json" }],
  files: [], excludedSensitivePatterns: []
};

describe("Markdown seed documentation", () => {
  it("creates navigable evidence-backed files and preserves existing content", async () => {
    const output = await mkdtemp(join(tmpdir(), "outside-in-markdown-"));
    const first = await generateSeedDocumentation(output, config, inventory);
    assert.ok(first.created.includes("README.md"));
    const overview = await readFile(join(output, "overview.md"), "utf8");
    assert.match(overview, /Evidence baseline: `abc123`/u);
    assert.doesNotMatch(overview, /[ \t]+$/mu);

    await writeFile(join(output, "overview.md"), "manual content\n");
    const second = await generateSeedDocumentation(output, config, inventory);
    assert.ok(second.preserved.includes("overview.md"));
    assert.equal(await readFile(join(output, "overview.md"), "utf8"), "manual content\n");
  });
});
