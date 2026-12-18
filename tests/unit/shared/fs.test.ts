import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { resolve } from "node:path";
import { normalizeRelativePath, resolveInside, sha256 } from "../../../src/shared/fs.js";

describe("filesystem safety", () => {
  it("resolves a repository-relative path", () => {
    assert.equal(resolveInside("repo", "docs/report.md"), resolve("repo", "docs/report.md"));
  });

  it("rejects traversal and absolute paths", () => {
    assert.throws(() => resolveInside("repo", "../outside"), /escapes repository root/u);
    assert.throws(() => resolveInside("repo", resolve("absolute")), /Absolute paths/u);
  });

  it("normalizes paths and hashes deterministically", () => {
    assert.equal(normalizeRelativePath(".\\src\\main.ts"), "src/main.ts");
    assert.equal(sha256("evidence"), sha256("evidence"));
    assert.notEqual(sha256("evidence"), sha256("claim"));
  });
});
