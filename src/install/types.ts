import type { AgentId } from "../adapters/index.js";

export interface InstallationOptions {
  readonly root: string;
  readonly agent: AgentId;
  readonly contentRoot?: string;
  readonly dryRun?: boolean;
  readonly force?: boolean;
}

export type InstallationOperation = "init" | "update" | "uninstall";

export type InstallationActionKind =
  | "write"
  | "remove"
  | "preserve"
  | "unchanged"
  | "adopt"
  | "missing";

export interface InstallationAction {
  readonly kind: InstallationActionKind;
  readonly path: string;
  readonly reason: string;
  readonly skill?: string;
}

export interface InstallationResult {
  readonly operation: InstallationOperation;
  readonly adapter: AgentId;
  readonly root: string;
  readonly manifestPath: string;
  readonly dryRun: boolean;
  readonly changed: boolean;
  readonly ok: boolean;
  readonly status: "ok" | "partial" | "not-installed";
  readonly actions: readonly InstallationAction[];
}

export interface ManifestFile {
  readonly path: string;
  readonly source: string;
  readonly skill: string;
  readonly sha256: string;
}

export interface AgentInstallation {
  readonly adapter: AgentId;
  readonly installedAt: string;
  readonly updatedAt: string;
  readonly files: readonly ManifestFile[];
}

export interface InstallationManifest {
  readonly schemaVersion: 1;
  readonly frameworkVersion: string;
  readonly agents: Partial<Record<AgentId, AgentInstallation>>;
}

export type InstalledFileState =
  | "current"
  | "modified"
  | "missing"
  | "outdated"
  | "stale"
  | "unmanaged"
  | "not-installed";

export interface InstalledFileStatus {
  readonly path: string;
  readonly state: InstalledFileState;
  readonly skill: string;
  readonly installedSha256?: string;
  readonly currentSha256?: string;
  readonly expectedSha256?: string;
}

export interface InstallationStatus {
  readonly agent: AgentId;
  readonly root: string;
  readonly manifestPath: string;
  readonly installed: boolean;
  readonly ok: boolean;
  readonly status: "ok" | "warning" | "not-installed";
  readonly files: readonly InstalledFileStatus[];
}

export type DoctorSeverity = "ok" | "warning" | "error";

export interface DoctorCheck {
  readonly id: string;
  readonly severity: DoctorSeverity;
  readonly message: string;
}

export interface DoctorResult {
  readonly agent: AgentId;
  readonly root: string;
  readonly ok: boolean;
  readonly healthy: boolean;
  readonly checks: readonly DoctorCheck[];
}
