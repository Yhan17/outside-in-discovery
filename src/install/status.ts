import { getAgentAdapter } from "../adapters/index.js";
import { loadDesiredFiles } from "./content.js";
import { sha256 } from "./hash.js";
import {
  manifestAbsolutePath,
  readInstallationManifest,
} from "./manifest.js";
import { readManagedFile } from "./paths.js";
import { normalizeInstallationOptions } from "./runtime.js";
import type {
  InstallationOptions,
  InstallationStatus,
  InstalledFileStatus,
  ManifestFile,
} from "./types.js";

interface HashState {
  readonly exists: boolean;
  readonly sha256?: string;
}

async function currentHash(root: string, path: string): Promise<HashState> {
  const snapshot = await readManagedFile(root, path);
  if (!snapshot.exists || snapshot.content === undefined) {
    return { exists: false };
  }
  return { exists: true, sha256: sha256(snapshot.content) };
}

function fileStatus(
  path: string,
  state: InstalledFileStatus["state"],
  skill: string,
  recorded?: ManifestFile,
  current?: string,
  expected?: string,
): InstalledFileStatus {
  return {
    path,
    state,
    skill,
    ...(recorded === undefined ? {} : { installedSha256: recorded.sha256 }),
    ...(current === undefined ? {} : { currentSha256: current }),
    ...(expected === undefined ? {} : { expectedSha256: expected }),
  };
}

export async function statusInstallation(
  options: InstallationOptions,
): Promise<InstallationStatus> {
  const normalized = await normalizeInstallationOptions(options);
  const adapter = getAgentAdapter(normalized.agent);
  const desired = await loadDesiredFiles(normalized.contentRoot, adapter);
  const manifest = await readInstallationManifest(normalized.root);
  const installation = manifest?.agents[normalized.agent];
  const files: InstalledFileStatus[] = [];

  if (installation === undefined) {
    for (const expected of desired) {
      const current = await currentHash(normalized.root, expected.path);
      files.push(
        fileStatus(
          expected.path,
          current.exists ? "unmanaged" : "not-installed",
          expected.skill,
          undefined,
          current.sha256,
          expected.sha256,
        ),
      );
    }
    return {
      agent: normalized.agent,
      root: normalized.root,
      manifestPath: manifestAbsolutePath(normalized.root),
      installed: false,
      ok: false,
      status: "not-installed",
      files,
    };
  }

  const recordedByPath = new Map(installation.files.map((recorded) => [recorded.path, recorded]));
  const desiredByPath = new Map(desired.map((expected) => [expected.path, expected]));
  const allPaths = new Set([...recordedByPath.keys(), ...desiredByPath.keys()]);

  for (const path of [...allPaths].sort((left, right) => left.localeCompare(right))) {
    const recorded = recordedByPath.get(path);
    const expected = desiredByPath.get(path);
    const current = await currentHash(normalized.root, path);

    if (recorded === undefined && expected !== undefined) {
      files.push(
        fileStatus(
          path,
          current.exists ? "unmanaged" : "missing",
          expected.skill,
          undefined,
          current.sha256,
          expected.sha256,
        ),
      );
      continue;
    }

    if (recorded !== undefined && expected === undefined) {
      files.push(
        fileStatus(
          path,
          current.exists && current.sha256 !== recorded.sha256 ? "modified" : "stale",
          recorded.skill,
          recorded,
          current.sha256,
        ),
      );
      continue;
    }

    if (recorded === undefined || expected === undefined) {
      continue;
    }
    if (!current.exists) {
      files.push(fileStatus(path, "missing", recorded.skill, recorded, undefined, expected.sha256));
    } else if (current.sha256 !== recorded.sha256) {
      files.push(
        fileStatus(
          path,
          current.sha256 === expected.sha256 ? "outdated" : "modified",
          recorded.skill,
          recorded,
          current.sha256,
          expected.sha256,
        ),
      );
    } else if (recorded.sha256 !== expected.sha256) {
      files.push(
        fileStatus(path, "outdated", recorded.skill, recorded, current.sha256, expected.sha256),
      );
    } else {
      files.push(
        fileStatus(path, "current", recorded.skill, recorded, current.sha256, expected.sha256),
      );
    }
  }

  return {
    agent: normalized.agent,
    root: normalized.root,
    manifestPath: manifestAbsolutePath(normalized.root),
    installed: true,
    ok: files.every((file) => file.state === "current"),
    status: files.every((file) => file.state === "current") ? "ok" : "warning",
    files,
  };
}
