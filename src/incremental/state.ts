import { access } from "node:fs/promises";
import { join } from "node:path";
import type { RepositoryInventory } from "../repository/scan.js";
import { readJson, sha256, writeJson } from "../shared/fs.js";

export interface FileState {
  contentHash: string;
  lastSeenCommit: string | null;
  evidenceIds: string[];
}

export interface ArtifactState {
  path: string;
  sourcePaths: string[];
  evidenceIds: string[];
  generatedHash: string;
  lastGeneratedCommit: string | null;
  managedRegions: string[];
}

export interface AnalysisState {
  schemaVersion: 1;
  frameworkVersion: string;
  repositoryId: string;
  headCommit: string | null;
  lastFullCommit: string | null;
  configDigest: string;
  updatedAt: string;
  files: Record<string, FileState>;
  artifacts: Record<string, ArtifactState>;
}

export interface IncrementalPlan {
  mode: "full" | "incremental" | "noop";
  reason: string;
  baseCommit: string | null;
  headCommit: string | null;
  added: string[];
  changed: string[];
  removed: string[];
  affectedArtifacts: string[];
}

export const STATE_PATH = ".outside-in/analysis-state.json";

async function pathExists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

export async function loadAnalysisState(root: string): Promise<AnalysisState | null> {
  const path = join(root, STATE_PATH);
  return await pathExists(path) ? await readJson<AnalysisState>(path) : null;
}

export async function saveAnalysisState(root: string, state: AnalysisState): Promise<void> {
  await writeJson(join(root, STATE_PATH), state);
}

export function createAnalysisState(
  inventory: RepositoryInventory,
  configDigest: string,
  frameworkVersion: string,
  previous?: AnalysisState | null
): AnalysisState {
  const files = Object.fromEntries(inventory.files.map((file) => [
    file.path,
    {
      contentHash: file.hash,
      lastSeenCommit: inventory.repository.commit,
      evidenceIds: previous?.files[file.path]?.evidenceIds ?? []
    } satisfies FileState
  ]));

  return {
    schemaVersion: 1,
    frameworkVersion,
    repositoryId: inventory.repository.id,
    headCommit: inventory.repository.commit,
    lastFullCommit: previous?.lastFullCommit ?? inventory.repository.commit,
    configDigest,
    updatedAt: new Date().toISOString(),
    files,
    artifacts: previous?.artifacts ?? {}
  };
}

function affects(sourcePath: string, changedPath: string): boolean {
  const normalizedSource = sourcePath.replaceAll("\\", "/").replace(/\/$/u, "");
  const normalizedChanged = changedPath.replaceAll("\\", "/");
  return normalizedChanged === normalizedSource || normalizedChanged.startsWith(`${normalizedSource}/`);
}

export function planIncrementalAnalysis(
  previous: AnalysisState | null,
  inventory: RepositoryInventory,
  configDigest: string
): IncrementalPlan {
  const empty = {
    baseCommit: previous?.headCommit ?? null,
    headCommit: inventory.repository.commit,
    added: [],
    changed: [],
    removed: [],
    affectedArtifacts: []
  };

  if (!previous) {
    return { mode: "full", reason: "No reliable incremental baseline exists.", ...empty };
  }
  if (previous.schemaVersion !== 1 || previous.repositoryId !== inventory.repository.id) {
    return { mode: "full", reason: "The baseline belongs to another repository or schema.", ...empty };
  }
  if (previous.configDigest !== configDigest) {
    return { mode: "full", reason: "Analysis configuration changed.", ...empty };
  }

  const current = new Map(inventory.files.map((file) => [file.path, file.hash]));
  const added: string[] = [];
  const changed: string[] = [];
  const removed: string[] = [];

  for (const [path, hash] of current) {
    const old = previous.files[path];
    if (!old) added.push(path);
    else if (old.contentHash !== hash) changed.push(path);
  }
  for (const path of Object.keys(previous.files)) {
    if (!current.has(path)) removed.push(path);
  }

  const allChanged = [...added, ...changed, ...removed].sort();
  if (allChanged.length === 0) {
    return { mode: "noop", reason: "No content hashes changed.", ...empty };
  }

  const affectedArtifacts = Object.values(previous.artifacts)
    .filter((artifact) => artifact.sourcePaths.some((source) => allChanged.some((path) => affects(source, path))))
    .map((artifact) => artifact.path)
    .sort();

  const baselineSize = Math.max(Object.keys(previous.files).length, 1);
  if (allChanged.length / baselineSize > 0.4) {
    return {
      mode: "full",
      reason: "More than 40% of the baseline changed; a full analysis is safer.",
      ...empty,
      added,
      changed,
      removed,
      affectedArtifacts
    };
  }

  return {
    mode: "incremental",
    reason: affectedArtifacts.length > 0
      ? "Content changes were mapped to existing documentation artifacts."
      : "Content changed, but no prior artifact mapping exists for the changed paths.",
    ...empty,
    added,
    changed,
    removed,
    affectedArtifacts
  };
}

export function configDigest(config: unknown): string {
  return sha256(JSON.stringify(config));
}
