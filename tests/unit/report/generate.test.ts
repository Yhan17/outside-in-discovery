import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { loadConfig } from "../../../src/config/load.js";
import { generateAuditReports, type AuditInput } from "../../../src/report/generate.js";

describe("audit report generation", () => {
  it("calculates reproducible scores and writes a scorecard", async () => {
    const root = await mkdtemp(join(tmpdir(), "outside-in-report-"));
    const results = join(root, ".outside-in", "results", "audits");
    const output = join(root, "docs", "discovery");
    await mkdir(results, { recursive: true });
    await writeFile(join(root, "README.md"), "# Fixture\n");
    const input: AuditInput = {
      auditId: "documentation",
      title: "Documentation",
      criteria: [{
        criterionId: "readme",
        weight: 1,
        status: "evaluated",
        score: 80,
        assessment: "qualitative",
        rationale: "README exists and states the fixture purpose.",
        evidenceIds: ["ev-readme"],
      }],
      evidence: [{
        id: "ev-readme",
        kind: "documentation",
        claim: "A README is present.",
        status: "confirmed",
        location: { path: "README.md", commit: "WORKTREE", lineStart: 1, lineEnd: 1 },
        confidence: 1,
        provenance: "deterministic",
        redacted: false,
        observedAt: "2026-12-17T00:00:00.000Z",
      }],
      findings: [{
        id: "finding-readme",
        auditId: "documentation",
        category: "documentation",
        scope: "README.md",
        title: "README present",
        description: "The repository contains a top-level README.",
        disposition: "positive",
        severity: "info",
        impact: "Provides a discoverable starting point.",
        priority: "low",
        effort: "small",
        confidence: 1,
        evidenceIds: ["ev-readme"],
        status: "confirmed",
        assessment: "qualitative",
      }],
    };
    await writeFile(join(results, "documentation.json"), `${JSON.stringify(input, null, 2)}\n`);
    const { config } = await loadConfig(root);
    const result = await generateAuditReports(root, output, config);
    assert.equal(result.overallScore, 80);
    assert.equal(result.overallGrade, "B");
    assert.match(await readFile(result.scorecardPath, "utf8"), /documentation.*80.*B/u);
  });
});
