import type { AssessmentKind } from "./findings.js";

export const evaluationStatuses = [
  "evaluated",
  "partially_evaluated",
  "not_applicable",
  "not_identified",
  "insufficient_evidence",
] as const;

export type EvaluationStatus = (typeof evaluationStatuses)[number];
export type Grade = "A" | "B" | "C" | "D" | "E" | "F";

export interface CriterionResult {
  criterionId: string;
  weight: number;
  status: EvaluationStatus;
  score?: number;
  assessment: AssessmentKind;
  rationale: string;
  evidenceIds: string[];
}

export interface GradeBoundary {
  grade: Grade;
  minimum: number;
}

export interface ScoringConfig {
  gradeBoundaries: readonly GradeBoundary[];
  minimumCoverageForScore: number;
  roundingPrecision: number;
  formulaVersion: string;
}

export interface AuditScore {
  auditId: string;
  status: EvaluationStatus;
  score?: number;
  grade?: Grade;
  /** Ratio from 0 to 1 of scored weight over applicable weight. */
  coverage: number;
  formulaVersion: string;
  criteria: CriterionResult[];
}

export const defaultScoringConfig: Readonly<ScoringConfig> = {
  gradeBoundaries: [
    { grade: "A", minimum: 90 },
    { grade: "B", minimum: 80 },
    { grade: "C", minimum: 70 },
    { grade: "D", minimum: 60 },
    { grade: "E", minimum: 50 },
    { grade: "F", minimum: 0 },
  ],
  minimumCoverageForScore: 0.5,
  roundingPrecision: 2,
  formulaVersion: "weighted-average/v1",
};

export class ScoringValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ScoringValidationError";
  }
}

function round(value: number, precision: number): number {
  const factor = 10 ** precision;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

function resolveConfig(overrides: Partial<ScoringConfig>): ScoringConfig {
  const config: ScoringConfig = {
    gradeBoundaries: overrides.gradeBoundaries ?? defaultScoringConfig.gradeBoundaries,
    minimumCoverageForScore:
      overrides.minimumCoverageForScore ?? defaultScoringConfig.minimumCoverageForScore,
    roundingPrecision: overrides.roundingPrecision ?? defaultScoringConfig.roundingPrecision,
    formulaVersion: overrides.formulaVersion ?? defaultScoringConfig.formulaVersion,
  };

  if (
    !Number.isFinite(config.minimumCoverageForScore) ||
    config.minimumCoverageForScore < 0 ||
    config.minimumCoverageForScore > 1
  ) {
    throw new ScoringValidationError("minimumCoverageForScore must be between 0 and 1.");
  }
  if (
    !Number.isInteger(config.roundingPrecision) ||
    config.roundingPrecision < 0 ||
    config.roundingPrecision > 6
  ) {
    throw new ScoringValidationError("roundingPrecision must be an integer from 0 to 6.");
  }
  if (config.formulaVersion.trim().length === 0) {
    throw new ScoringValidationError("formulaVersion must not be empty.");
  }

  validateGradeBoundaries(config.gradeBoundaries);
  return config;
}

function validateGradeBoundaries(boundaries: readonly GradeBoundary[]): void {
  const gradeOrder: readonly Grade[] = ["A", "B", "C", "D", "E", "F"];
  if (boundaries.length !== gradeOrder.length) {
    throw new ScoringValidationError("gradeBoundaries must define A, B, C, D, E, and F exactly once.");
  }

  const byGrade = new Map(boundaries.map((boundary) => [boundary.grade, boundary.minimum]));
  if (byGrade.size !== gradeOrder.length || gradeOrder.some((grade) => !byGrade.has(grade))) {
    throw new ScoringValidationError("gradeBoundaries must define A, B, C, D, E, and F exactly once.");
  }

  const minimums = gradeOrder.map((grade) => byGrade.get(grade));
  if (minimums.some((minimum) => minimum === undefined || !Number.isFinite(minimum))) {
    throw new ScoringValidationError("Every grade boundary must have a finite minimum.");
  }

  const definedMinimums = minimums as number[];
  if (definedMinimums.some((minimum) => minimum < 0 || minimum > 100)) {
    throw new ScoringValidationError("Grade boundaries must be between 0 and 100.");
  }
  for (let index = 1; index < definedMinimums.length; index += 1) {
    const previous = definedMinimums[index - 1];
    const current = definedMinimums[index];
    if (previous === undefined || current === undefined || previous <= current) {
      throw new ScoringValidationError("Grade boundaries must descend strictly from A through F.");
    }
  }
  if (byGrade.get("F") !== 0) {
    throw new ScoringValidationError("The F grade boundary must start at 0.");
  }
}

function validateCriteria(criteria: readonly CriterionResult[]): void {
  const ids = new Set<string>();
  for (const criterion of criteria) {
    if (criterion.criterionId.trim().length === 0) {
      throw new ScoringValidationError("criterionId must not be empty.");
    }
    if (ids.has(criterion.criterionId)) {
      throw new ScoringValidationError(`Duplicate criterionId '${criterion.criterionId}'.`);
    }
    ids.add(criterion.criterionId);

    if (!Number.isFinite(criterion.weight) || criterion.weight <= 0) {
      throw new ScoringValidationError(
        `Criterion '${criterion.criterionId}' must have a finite weight greater than zero.`,
      );
    }
    if (!evaluationStatuses.includes(criterion.status)) {
      throw new ScoringValidationError(
        `Criterion '${criterion.criterionId}' has an unsupported evaluation status.`,
      );
    }

    const shouldHaveScore =
      criterion.status === "evaluated" || criterion.status === "partially_evaluated";
    if (shouldHaveScore && criterion.score === undefined) {
      throw new ScoringValidationError(
        `Criterion '${criterion.criterionId}' requires a score for status '${criterion.status}'.`,
      );
    }
    if (!shouldHaveScore && criterion.score !== undefined) {
      throw new ScoringValidationError(
        `Criterion '${criterion.criterionId}' cannot have a score for status '${criterion.status}'.`,
      );
    }
    if (
      criterion.score !== undefined &&
      (!Number.isFinite(criterion.score) || criterion.score < 0 || criterion.score > 100)
    ) {
      throw new ScoringValidationError(
        `Criterion '${criterion.criterionId}' score must be between 0 and 100.`,
      );
    }
  }
}

function resolveStatus(criteria: readonly CriterionResult[], applicableWeight: number): EvaluationStatus {
  if (criteria.length === 0) {
    return "not_identified";
  }
  if (applicableWeight === 0) {
    return "not_applicable";
  }

  const applicable = criteria.filter((criterion) => criterion.status !== "not_applicable");
  if (applicable.every((criterion) => criterion.status === "evaluated")) {
    return "evaluated";
  }
  if (
    applicable.some(
      (criterion) =>
        criterion.status === "evaluated" || criterion.status === "partially_evaluated",
    )
  ) {
    return "partially_evaluated";
  }
  if (applicable.some((criterion) => criterion.status === "insufficient_evidence")) {
    return "insufficient_evidence";
  }
  return "not_identified";
}

function gradeFor(score: number, boundaries: readonly GradeBoundary[]): Grade {
  const sorted = [...boundaries].sort((left, right) => right.minimum - left.minimum);
  const boundary = sorted.find((candidate) => score >= candidate.minimum);
  if (boundary === undefined) {
    throw new ScoringValidationError("No grade boundary matches the calculated score.");
  }
  return boundary.grade;
}

/**
 * Calculates a weighted score over scorable criteria only. Not-applicable
 * criteria are excluded from applicable weight; unidentified and insufficient
 * evidence remain in applicable weight but never contribute an implicit zero.
 */
export function calculateAuditScore(
  auditId: string,
  criteria: readonly CriterionResult[],
  overrides: Partial<ScoringConfig> = {},
): AuditScore {
  if (auditId.trim().length === 0) {
    throw new ScoringValidationError("auditId must not be empty.");
  }
  validateCriteria(criteria);
  const config = resolveConfig(overrides);

  const applicable = criteria.filter((criterion) => criterion.status !== "not_applicable");
  const scorable = applicable.filter(
    (criterion) =>
      criterion.status === "evaluated" || criterion.status === "partially_evaluated",
  );
  const applicableWeight = applicable.reduce((total, criterion) => total + criterion.weight, 0);
  const scorableWeight = scorable.reduce((total, criterion) => total + criterion.weight, 0);
  const rawCoverage = applicableWeight === 0 ? 0 : scorableWeight / applicableWeight;
  const coverage = round(rawCoverage, 6);
  const status = resolveStatus(criteria, applicableWeight);
  const copiedCriteria = criteria.map((criterion) => ({
    ...criterion,
    evidenceIds: [...criterion.evidenceIds],
  }));

  if (scorableWeight === 0 || rawCoverage < config.minimumCoverageForScore) {
    return {
      auditId,
      status,
      coverage,
      formulaVersion: config.formulaVersion,
      criteria: copiedCriteria,
    };
  }

  const weightedTotal = scorable.reduce((total, criterion) => {
    if (criterion.score === undefined) {
      // validateCriteria makes this unreachable; keeping the guard prevents a
      // future refactor from ever converting missing evidence into zero.
      throw new ScoringValidationError(
        `Criterion '${criterion.criterionId}' is scorable but has no score.`,
      );
    }
    return total + criterion.score * criterion.weight;
  }, 0);
  const score = round(weightedTotal / scorableWeight, config.roundingPrecision);
  return {
    auditId,
    status,
    score,
    grade: gradeFor(score, config.gradeBoundaries),
    coverage,
    formulaVersion: config.formulaVersion,
    criteria: copiedCriteria,
  };
}
