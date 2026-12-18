import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { scanRepository } from "../../../src/repository/scan.js";

describe("repository inventory", () => {
  it("detects languages, manifests and excludes secret-shaped files", async () => {
    const root = await mkdtemp(join(tmpdir(), "outside-in-scan-"));
    await mkdir(join(root, "src"), { recursive: true });
    await writeFile(join(root, "package.json"), "{}\n");
    await writeFile(join(root, "src", "main.ts"), "export const answer = 42;\n");
    await writeFile(join(root, ".env"), "TOKEN=must-not-be-inventoried\n");

    const result = await scanRepository(root);
    assert.equal(result.summary.fileCount, 2);
    assert.deepEqual(result.manifests, ["package.json"]);
    assert.deepEqual(result.entrypoints, ["src/main.ts"]);
    assert.deepEqual(result.summary.languages, [{ name: "TypeScript", files: 1 }]);
    assert.ok(!result.files.some((file) => file.path === ".env"));
  });
});
