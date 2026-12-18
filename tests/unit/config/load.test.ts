import assert from "node:assert/strict";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { ConfigError, loadConfig } from "../../../src/config/load.js";

describe("configuration loading", () => {
  it("loads documented defaults when no repository config exists", async () => {
    const root = await mkdtemp(join(tmpdir(), "outside-in-config-"));
    const loaded = await loadConfig(root);
    assert.equal(loaded.defaulted, true);
    assert.equal(loaded.config.output.directory, "docs/discovery");
    assert.equal(loaded.config.audit.accessibility, true);
    assert.equal(loaded.config.scoring.grades.A, 90);
  });

  it("reports clear paths for invalid configuration", async () => {
    const root = await mkdtemp(join(tmpdir(), "outside-in-config-invalid-"));
    await writeFile(join(root, "outside-in.yaml"), "version: 1\noutput:\n  directory: ../outside\nunknown: true\n");
    await assert.rejects(
      () => loadConfig(root),
      (error: unknown) => error instanceof ConfigError && error.issues.some((issue) => issue.includes("unknown")),
    );
  });

  it("rejects non-descending grade boundaries", async () => {
    const root = await mkdtemp(join(tmpdir(), "outside-in-config-grades-"));
    await writeFile(join(root, "outside-in.yaml"), "version: 1\nscoring:\n  grades:\n    A: 80\n    B: 90\n    C: 70\n    D: 60\n    E: 50\n    F: 0\n");
    await assert.rejects(() => loadConfig(root), /grade boundaries/u);
  });
});
