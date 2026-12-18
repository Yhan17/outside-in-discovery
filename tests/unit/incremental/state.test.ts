import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { planIncrementalAnalysis, type AnalysisState } from "../../../src/incremental/state.js";
import type { RepositoryInventory } from "../../../src/repository/scan.js";

function inventory(files: Array<[string, string]>, id = "repo"): RepositoryInventory {
  return {
    schemaVersion: 1,
    repository: { id, name: "fixture", root: ".", commit: "next", scannedAt: "2026-12-16T00:00:00.000Z" },
    summary: { fileCount: files.length, byteCount: 0, languages: [] },
    manifests: [], documentation: [], ci: [], infrastructure: [], entrypoints: [], services: [],
    files: files.map(([path, hash]) => ({ path, hash, size: 1 })),
    excludedSensitivePatterns: []
  };
}

function state(files: Array<[string, string]>): AnalysisState {
  return {
    schemaVersion: 1,
    frameworkVersion: "0.1.0",
    repositoryId: "repo",
    headCommit: "base",
    lastFullCommit: "base",
    configDigest: "config",
    updatedAt: "2026-12-16T00:00:00.000Z",
    files: Object.fromEntries(files.map(([path, contentHash]) => [path, { contentHash, lastSeenCommit: "base", evidenceIds: [] }])),
    artifacts: {
      overview: {
        path: "docs/discovery/overview.md",
        sourcePaths: ["src"],
        evidenceIds: [],
        generatedHash: "doc",
        lastGeneratedCommit: "base",
        managedRegions: []
      }
    }
  };
}

describe("incremental planning", () => {
  it("requires a full run without a baseline", () => {
    assert.equal(planIncrementalAnalysis(null, inventory([["src/a.ts", "a"]]), "config").mode, "full");
  });

  it("returns no-op when hashes are unchanged", () => {
    assert.equal(planIncrementalAnalysis(state([["src/a.ts", "a"]]), inventory([["src/a.ts", "a"]]), "config").mode, "noop");
  });

  it("maps a small source change to an artifact", () => {
    const baseline = state([["src/a.ts", "a"], ["src/b.ts", "b"], ["README.md", "r"]]);
    const plan = planIncrementalAnalysis(baseline, inventory([["src/a.ts", "changed"], ["src/b.ts", "b"], ["README.md", "r"]]), "config");
    assert.equal(plan.mode, "incremental");
    assert.deepEqual(plan.changed, ["src/a.ts"]);
    assert.deepEqual(plan.affectedArtifacts, ["docs/discovery/overview.md"]);
  });

  it("falls back to full analysis after a broad change", () => {
    const baseline = state([["a", "1"], ["b", "2"]]);
    const plan = planIncrementalAnalysis(baseline, inventory([["a", "x"], ["b", "y"]]), "config");
    assert.equal(plan.mode, "full");
  });
});
