import type { ClaimStatus } from "./evidence.js";

export type AssessmentKind = "objective" | "qualitative";
export type FindingDisposition = "positive" | "issue" | "observation" | "gap";
export type FindingSeverity = "info" | "low" | "medium" | "high" | "critical";
export type FindingPriority = "low" | "medium" | "high" | "urgent";
export type FindingEffort = "small" | "medium" | "large" | "unknown";

export interface Finding {
  id: string;
  auditId: string;
  category: string;
  scope: string;
  title: string;
  description: string;
  disposition: FindingDisposition;
  severity: FindingSeverity;
  impact: string;
  recommendation?: string;
  priority: FindingPriority;
  effort: FindingEffort;
  confidence: number;
  evidenceIds: string[];
  status: ClaimStatus;
  assessment: AssessmentKind;
}

export interface AuditNarrative {
  auditId: string;
  summary: string;
  positiveFindingIds: string[];
  problemFindingIds: string[];
  limitationFindingIds: string[];
}
