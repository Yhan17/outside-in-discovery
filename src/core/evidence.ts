export const claimStatuses = [
  "confirmed",
  "inferred",
  "not_identified",
  "human_validation_required",
] as const;

export type ClaimStatus = (typeof claimStatuses)[number];

export const evidenceKinds = [
  "source",
  "test",
  "config",
  "documentation",
  "git",
  "runtime",
  "external",
] as const;

export type EvidenceKind = (typeof evidenceKinds)[number];

export type EvidenceProvenance = "deterministic" | "agent" | "human";

/**
 * A location is intentionally serializable and repository-relative. External
 * evidence uses `url`; repository evidence uses `path` and `commit`.
 */
export interface SourceLocation {
  path?: string;
  commit?: string;
  symbol?: string;
  lineStart?: number;
  lineEnd?: number;
  contentHash?: string;
  url?: string;
  retrievedAt?: string;
}

export interface Evidence {
  id: string;
  kind: EvidenceKind;
  claim: string;
  status: ClaimStatus;
  location: SourceLocation;
  confidence: number;
  provenance: EvidenceProvenance;
  redacted: boolean;
  observedAt: string;
}

export interface ValidationIssue {
  code: string;
  field: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
}

const commitPattern = /^(?:[0-9a-f]{7,64}|WORKTREE|UNBORN)$/i;
const sha256Pattern = /^[0-9a-f]{64}$/i;

function isNonEmpty(value: string | undefined): value is string {
  return value !== undefined && value.trim().length > 0;
}

function isIsoDate(value: string): boolean {
  return value.trim().length > 0 && !Number.isNaN(Date.parse(value));
}

function isSafeRepositoryPath(value: string): boolean {
  if (
    value.length === 0 ||
    value.includes("\0") ||
    value.startsWith("/") ||
    value.startsWith("\\") ||
    /^[a-z]:[\\/]/i.test(value)
  ) {
    return false;
  }

  const segments = value.replaceAll("\\", "/").split("/");
  return segments.every((segment) => segment !== ".." && segment.length > 0);
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function validateEvidence(evidence: Evidence): ValidationResult {
  const issues: ValidationIssue[] = [];
  const add = (code: string, field: string, message: string): void => {
    issues.push({ code, field, message });
  };

  if (!isNonEmpty(evidence.id)) {
    add("evidence.id.required", "id", "Evidence id must not be empty.");
  }
  if (!isNonEmpty(evidence.claim)) {
    add("evidence.claim.required", "claim", "Evidence claim must not be empty.");
  }
  if (!claimStatuses.includes(evidence.status)) {
    add("evidence.status.invalid", "status", "Evidence status is not supported.");
  }
  if (!evidenceKinds.includes(evidence.kind)) {
    add("evidence.kind.invalid", "kind", "Evidence kind is not supported.");
  }
  if (!Number.isFinite(evidence.confidence) || evidence.confidence < 0 || evidence.confidence > 1) {
    add(
      "evidence.confidence.range",
      "confidence",
      "Evidence confidence must be a finite number from 0 to 1.",
    );
  }
  if (!isIsoDate(evidence.observedAt)) {
    add("evidence.observedAt.invalid", "observedAt", "observedAt must be a valid date.");
  }

  const { location } = evidence;
  if (evidence.kind === "external") {
    if (!isNonEmpty(location.url) || !isHttpUrl(location.url)) {
      add(
        "evidence.location.url.required",
        "location.url",
        "External evidence requires an HTTP(S) URL.",
      );
    }
    if (location.retrievedAt !== undefined && !isIsoDate(location.retrievedAt)) {
      add(
        "evidence.location.retrievedAt.invalid",
        "location.retrievedAt",
        "retrievedAt must be a valid date when provided.",
      );
    }
  } else {
    if (!isNonEmpty(location.path) || !isSafeRepositoryPath(location.path)) {
      add(
        "evidence.location.path.invalid",
        "location.path",
        "Repository evidence requires a safe, repository-relative path.",
      );
    }
    if (!isNonEmpty(location.commit) || !commitPattern.test(location.commit)) {
      add(
        "evidence.location.commit.invalid",
        "location.commit",
        "Repository evidence requires a Git hash, WORKTREE, or UNBORN commit marker.",
      );
    }
  }

  if (location.contentHash !== undefined && !sha256Pattern.test(location.contentHash)) {
    add(
      "evidence.location.contentHash.invalid",
      "location.contentHash",
      "contentHash must be a SHA-256 hex digest.",
    );
  }

  if (location.lineStart !== undefined) {
    if (!Number.isInteger(location.lineStart) || location.lineStart < 1) {
      add(
        "evidence.location.lineStart.invalid",
        "location.lineStart",
        "lineStart must be a positive integer.",
      );
    }
  }
  if (location.lineEnd !== undefined) {
    if (!Number.isInteger(location.lineEnd) || location.lineEnd < 1) {
      add(
        "evidence.location.lineEnd.invalid",
        "location.lineEnd",
        "lineEnd must be a positive integer.",
      );
    }
    if (location.lineStart === undefined) {
      add(
        "evidence.location.lineEnd.withoutStart",
        "location.lineEnd",
        "lineEnd cannot be provided without lineStart.",
      );
    } else if (location.lineEnd < location.lineStart) {
      add(
        "evidence.location.lineRange.invalid",
        "location.lineEnd",
        "lineEnd must be greater than or equal to lineStart.",
      );
    }
  }

  return { valid: issues.length === 0, issues };
}

export function validateEvidenceCollection(evidence: readonly Evidence[]): ValidationResult {
  const issues: ValidationIssue[] = [];
  const seen = new Set<string>();

  evidence.forEach((item, index) => {
    const result = validateEvidence(item);
    for (const issue of result.issues) {
      issues.push({
        ...issue,
        field: `[${index}].${issue.field}`,
      });
    }

    if (seen.has(item.id)) {
      issues.push({
        code: "evidence.id.duplicate",
        field: `[${index}].id`,
        message: `Evidence id '${item.id}' is duplicated.`,
      });
    }
    seen.add(item.id);
  });

  return { valid: issues.length === 0, issues };
}

export class EvidenceValidationError extends Error {
  readonly issues: readonly ValidationIssue[];

  constructor(issues: readonly ValidationIssue[]) {
    super(issues.map((issue) => `${issue.field}: ${issue.message}`).join("\n"));
    this.name = "EvidenceValidationError";
    this.issues = issues;
  }
}

export function assertValidEvidenceCollection(evidence: readonly Evidence[]): void {
  const result = validateEvidenceCollection(evidence);
  if (!result.valid) {
    throw new EvidenceValidationError(result.issues);
  }
}

export function findMissingEvidenceReferences(
  evidenceIds: readonly string[],
  knownEvidence: readonly Evidence[] | ReadonlySet<string>,
): string[] {
  const isEvidenceArray = (
    value: readonly Evidence[] | ReadonlySet<string>,
  ): value is readonly Evidence[] => Array.isArray(value);
  const known: ReadonlySet<string> = isEvidenceArray(knownEvidence)
    ? new Set(knownEvidence.map((evidence) => evidence.id))
    : knownEvidence;

  return [...new Set(evidenceIds.filter((id) => !known.has(id)))];
}
