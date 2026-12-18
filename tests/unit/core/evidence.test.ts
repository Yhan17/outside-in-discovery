import assert from "node:assert/strict";
import { test } from "node:test";

import {
  EvidenceValidationError,
  assertValidEvidenceCollection,
  findMissingEvidenceReferences,
  validateEvidence,
  validateEvidenceCollection,
  type Evidence,
} from "../../../src/core/evidence.js";

function validEvidence(overrides: Partial<Evidence> = {}): Evidence {
  return {
    id: "ev-source-entrypoint",
    kind: "source",
    claim: "The HTTP application starts in src/server.ts.",
    status: "confirmed",
    location: {
      path: "src/server.ts",
      commit: "0123456789abcdef",
      symbol: "startServer",
      lineStart: 10,
      lineEnd: 24,
    },
    confidence: 1,
    provenance: "deterministic",
    redacted: false,
    observedAt: "2026-12-16T12:00:00.000Z",
    ...overrides,
  };
}

test("accepts traceable repository evidence", () => {
  const result = validateEvidence(validEvidence());
  assert.equal(result.valid, true);
  assert.deepEqual(result.issues, []);
});

test("rejects unsafe paths, invalid confidence, and inverted lines", () => {
  const result = validateEvidence(
    validEvidence({
      confidence: 1.1,
      location: {
        path: "../secrets.txt",
        commit: "not-a-commit",
        lineStart: 20,
        lineEnd: 10,
      },
    }),
  );

  assert.equal(result.valid, false);
  assert.deepEqual(
    new Set(result.issues.map((issue) => issue.code)),
    new Set([
      "evidence.confidence.range",
      "evidence.location.path.invalid",
      "evidence.location.commit.invalid",
      "evidence.location.lineRange.invalid",
    ]),
  );
});

test("requires an explicit HTTP(S) URL for external evidence", () => {
  const invalid = validateEvidence(
    validEvidence({ kind: "external", location: { url: "file:///tmp/report" } }),
  );
  assert.equal(invalid.valid, false);
  assert.equal(invalid.issues[0]?.code, "evidence.location.url.required");

  const valid = validateEvidence(
    validEvidence({
      kind: "external",
      location: {
        url: "https://example.com/report",
        retrievedAt: "2026-12-16T12:00:00.000Z",
      },
    }),
  );
  assert.equal(valid.valid, true);
});

test("detects duplicate ids and missing evidence references", () => {
  const first = validEvidence();
  const duplicate = validEvidence({ claim: "A different claim." });
  const result = validateEvidenceCollection([first, duplicate]);

  assert.equal(result.valid, false);
  assert.ok(result.issues.some((issue) => issue.code === "evidence.id.duplicate"));
  assert.deepEqual(findMissingEvidenceReferences([first.id, "ev-missing", "ev-missing"], [first]), [
    "ev-missing",
  ]);
  assert.throws(
    () => assertValidEvidenceCollection([first, duplicate]),
    EvidenceValidationError,
  );
});
