export type AnalysisRunStatus = "prepared" | "running" | "completed" | "failed" | "cancelled";
export type AnalysisMode = "full" | "incremental";

export interface RunCheckpoint {
  runId: string;
  workflowId: string;
  mode: AnalysisMode;
  status: AnalysisRunStatus;
  baseCommit?: string;
  targetCommit: string;
  preparedAt: string;
  completedAt?: string;
  completedTaskIds: string[];
  pendingTaskIds: string[];
  failure?: string;
}

export type ImpactNodeKind =
  | "file"
  | "feature"
  | "component"
  | "audit"
  | "diagram"
  | "document";

export interface ImpactNode {
  id: string;
  kind: ImpactNodeKind;
  label: string;
}

export type ImpactRelation =
  | "evidences"
  | "implements"
  | "depends_on"
  | "documents"
  | "renders"
  | "evaluates";

export interface ImpactEdge {
  sourceId: string;
  targetId: string;
  relation: ImpactRelation;
  evidenceIds: string[];
}

export interface SourceFileState {
  contentHash: string;
  lastSeenCommit: string;
  evidenceIds: string[];
}

export interface ArtifactState {
  path: string;
  sourcePaths: string[];
  evidenceIds: string[];
  generatedHash: string;
  lastGeneratedCommit: string;
  managedRegionIds: string[];
  manualRegionIds: string[];
}

export interface DiscoveryState {
  schemaVersion: number;
  frameworkVersion: string;
  repositoryId: string;
  headCommit: string;
  lastFullCommit?: string;
  configDigest: string;
  runs: RunCheckpoint[];
  files: Record<string, SourceFileState>;
  artifacts: Record<string, ArtifactState>;
  impactGraph: {
    nodes: ImpactNode[];
    edges: ImpactEdge[];
  };
}
