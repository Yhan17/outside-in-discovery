import assert from "node:assert/strict";
import { test } from "node:test";

import {
  ScoringValidationError,
  calculateAuditScore,
  type CriterionResult,
} from "../../../src/core/scoring.js";

function criterion(overrides: Partial<CriterionResult> = {}): CriterionResult {
  return {
    criterionId: "criterion-1",
    weight: 1,
    status: "evaluated",
    score: 80,
    assessment: "objective",
    rationale: "Measured by a deterministic check.",
    evidenceIds: ["ev-1"],
    ...overrides,
  };
}

function unscoredCriterion(
  status: "not_applicable" | "not_identified" | "insufficient_evidence",
  overrides: Omit<Partial<CriterionResult>, "status" | "score"> = {},
): CriterionResult {
  return {
    criterionId: "criterion-1",
    weight: 1,
    status,
    assessment: "qualitative",
    rationale: "No reliable score can be calculated.",
    evidenceIds: [],
    ...overrides,
  };
}

test("calculates weighted score and excludes N/A rather than treating it as zero", () => {
  const result = calculateAuditScore("testing", [
    criterion({ criterionId: "unit", weight: 1, score: 60 }),
    criterion({ criterionId: "integration", weight: 3, score: 100 }),
    unscoredCriterion("not_applicable", {
      criterionId: "contracts",
      weight: 100,
      rationale: "No service boundary exists.",
    }),
  ]);

  assert.equal(result.status, "evaluated");
  assert.equal(result.coverage, 1);
  assert.equal(result.score, 90);
  assert.equal(result.grade, "A");
});

test("keeps insufficient evidence in coverage without adding an implicit zero", () => {
  const result = calculateAuditScore("architecture", [
    criterion({ criterionId: "boundaries", weight: 1, score: 80 }),
    unscoredCriterion("insufficient_evidence", {
      criterionId: "runtime",
      weight: 1,
      rationale: "No runtime trace was available.",
    }),
  ]);

  assert.equal(result.status, "partially_evaluated");
  assert.equal(result.coverage, 0.5);
  assert.equal(result.score, 80);
  assert.equal(result.grade, "B");
});

test("withholds score and grade below the configured coverage threshold", () => {
  const result = calculateAuditScore(
    "security",
    [
      criterion({ criterionId: "secrets", weight: 1, score: 100 }),
      unscoredCriterion("not_identified", {
        criterionId: "authorization",
        weight: 3,
        rationale: "Authorization was not identified.",
      }),
    ],
    { minimumCoverageForScore: 0.5 },
  );

  assert.equal(result.status, "partially_evaluated");
  assert.equal(result.coverage, 0.25);
  assert.equal(result.score, undefined);
  assert.equal(result.grade, undefined);
});

test("returns explicit non-scored states for N/A and insufficient evidence", () => {
  const notApplicable = calculateAuditScore("database", [
    unscoredCriterion("not_applicable", {
      rationale: "No persistence exists.",
    }),
  ]);
  assert.equal(notApplicable.status, "not_applicable");
  assert.equal(notApplicable.score, undefined);

  const insufficient = calculateAuditScore("performance", [
    unscoredCriterion("insufficient_evidence", {
      rationale: "No measurements are available.",
    }),
  ]);
  assert.equal(insufficient.status, "insufficient_evidence");
  assert.equal(insufficient.score, undefined);
});

test("supports configurable grade thresholds", () => {
  const result = calculateAuditScore(
    "documentation",
    [criterion({ score: 86 })],
    {
      gradeBoundaries: [
        { grade: "A", minimum: 95 },
        { grade: "B", minimum: 85 },
        { grade: "C", minimum: 75 },
        { grade: "D", minimum: 65 },
        { grade: "E", minimum: 50 },
        { grade: "F", minimum: 0 },
      ],
    },
  );
  assert.equal(result.grade, "B");
});

test("rejects a score for evidence-insufficient criteria", () => {
  assert.throws(
    () =>
      calculateAuditScore("quality", [
        criterion({ status: "insufficient_evidence", score: 0 }),
      ]),
    ScoringValidationError,
  );
});
