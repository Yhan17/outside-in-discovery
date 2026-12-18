export type SupportedAgent = "cursor" | "codex" | "claude-code" | "other";
export type InstallationOwnership = "created" | "managed-region" | "preexisting";

export interface InstalledFile {
  path: string;
  ownership: InstallationOwnership;
  installedHash?: string;
  previousHash?: string;
  templateId?: string;
  managedRegionIds?: string[];
}

export interface InstallationConflict {
  path: string;
  reason: "modified" | "already_exists" | "managed_region_missing" | "unsafe_path";
  message: string;
}

export interface InstallationManifest {
  schemaVersion: number;
  installationId: string;
  frameworkVersion: string;
  agent: SupportedAgent;
  installedAt: string;
  configPath: string;
  files: InstalledFile[];
  conflicts: InstallationConflict[];
}
