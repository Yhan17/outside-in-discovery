import { getAgentAdapter } from "../adapters/index.js";
import { loadDesiredFiles, type DesiredFile } from "./content.js";
import { InstallationError, installationErrorMessage } from "./errors.js";
import { sha256 } from "./hash.js";
import {
  emptyInstallationManifest,
  MANIFEST_RELATIVE_PATH,
  manifestAbsolutePath,
  readFrameworkVersion,
  readInstallationManifest,
  serializeInstallationManifest,
} from "./manifest.js";
import { readManagedFile, removeEmptyParents } from "./paths.js";
import { normalizeInstallationOptions } from "./runtime.js";
import { FileTransaction } from "./transaction.js";
import type {
  AgentInstallation,
  InstallationAction,
  InstallationManifest,
  InstallationOperation,
  InstallationOptions,
  InstallationResult,
  ManifestFile,
} from "./types.js";

interface ProjectFileState {
  readonly exists: boolean;
  readonly sha256?: string;
}

interface PlannedWrite {
  readonly file: DesiredFile;
}

function cleanupBoundary(path: string, adapterSkillsDirectory: string): string {
  return path.startsWith(".outside-in/framework/")
    ? ".outside-in/framework"
    : adapterSkillsDirectory;
}

async function inspectProjectFile(root: string, path: string): Promise<ProjectFileState> {
  const snapshot = await readManagedFile(root, path);
  if (!snapshot.exists) {
    return { exists: false };
  }
  if (snapshot.content === undefined) {
    throw new InstallationError("FILESYSTEM_ERROR", `Could not read managed file: ${path}`);
  }
  return { exists: true, sha256: sha256(snapshot.content) };
}

function manifestFileFromDesired(file: DesiredFile): ManifestFile {
  return {
    path: file.path,
    source: file.source,
    skill: file.skill,
    sha256: file.sha256,
  };
}

function compareManifestFiles(
  left: readonly ManifestFile[],
  right: readonly ManifestFile[],
): boolean {
  if (left.length !== right.length) {
    return false;
  }
  return left.every((file, index) => {
    const candidate = right[index];
    return (
      candidate !== undefined &&
      file.path === candidate.path &&
      file.source === candidate.source &&
      file.skill === candidate.skill &&
      file.sha256 === candidate.sha256
    );
  });
}

function action(
  kind: InstallationAction["kind"],
  path: string,
  reason: string,
  skill?: string,
): InstallationAction {
  return skill === undefined ? { kind, path, reason } : { kind, path, reason, skill };
}

async function rollbackAndWrap(transaction: FileTransaction, error: unknown): Promise<never> {
  try {
    await transaction.rollback();
  } catch (rollbackError: unknown) {
    throw new InstallationError(
      "FILESYSTEM_ERROR",
      `${installationErrorMessage(error)} Rollback also failed: ${installationErrorMessage(rollbackError)}`,
      { cause: new AggregateError([error, rollbackError]) },
    );
  }
  if (error instanceof InstallationError) {
    throw error;
  }
  throw new InstallationError("FILESYSTEM_ERROR", installationErrorMessage(error), { cause: error });
}

async function reconcileInstallation(
  operation: Exclude<InstallationOperation, "uninstall">,
  options: InstallationOptions,
): Promise<InstallationResult> {
  const normalized = await normalizeInstallationOptions(options);
  const adapter = getAgentAdapter(normalized.agent);
  const desiredFiles = await loadDesiredFiles(normalized.contentRoot, adapter);
  const existingManifest = await readInstallationManifest(normalized.root);
  const frameworkVersion = await readFrameworkVersion(normalized.packageRoot);
  const baseManifest = existingManifest ?? emptyInstallationManifest(frameworkVersion);
  const previous = baseManifest.agents[normalized.agent];
  if (operation === "update" && previous === undefined) {
    throw new InstallationError(
      "NOT_INSTALLED",
      `${adapter.displayName} is not installed in this project. Run init first.`,
    );
  }

  const previousByPath = new Map(previous?.files.map((file) => [file.path, file]));
  const desiredPaths = new Set(desiredFiles.map((file) => file.path));
  const pathsOwnedByOtherAgents = new Set(
    Object.entries(baseManifest.agents)
      .filter(([agent]) => agent !== normalized.agent)
      .flatMap(([, installation]) => installation?.files.map((file) => file.path) ?? []),
  );
  const nextFiles: ManifestFile[] = [];
  const actions: InstallationAction[] = [];
  const writes: PlannedWrite[] = [];
  const removals: string[] = [];

  for (const desired of desiredFiles) {
    const recorded = previousByPath.get(desired.path);
    const current = await inspectProjectFile(normalized.root, desired.path);

    if (recorded === undefined) {
      if (!current.exists) {
        writes.push({ file: desired });
        nextFiles.push(manifestFileFromDesired(desired));
        actions.push(action("write", desired.path, "Install canonical skill resource.", desired.skill));
      } else if (current.sha256 === desired.sha256) {
        nextFiles.push(manifestFileFromDesired(desired));
        actions.push(
          action("adopt", desired.path, "Existing file already matches canonical content.", desired.skill),
        );
      } else if (normalized.force) {
        writes.push({ file: desired });
        nextFiles.push(manifestFileFromDesired(desired));
        actions.push(
          action("write", desired.path, "Replace conflicting unowned file because force is enabled.", desired.skill),
        );
      } else {
        actions.push(
          action("preserve", desired.path, "Unowned file conflicts with canonical content.", desired.skill),
        );
      }
      continue;
    }

    previousByPath.delete(desired.path);
    if (!current.exists) {
      writes.push({ file: desired });
      nextFiles.push(manifestFileFromDesired(desired));
      actions.push(action("write", desired.path, "Restore missing managed file.", desired.skill));
    } else if (current.sha256 === desired.sha256) {
      nextFiles.push(manifestFileFromDesired(desired));
      actions.push(
        action(
          recorded.sha256 === desired.sha256 ? "unchanged" : "adopt",
          desired.path,
          recorded.sha256 === desired.sha256
            ? "Managed file is current."
            : "File already matches the new canonical content.",
          desired.skill,
        ),
      );
    } else if (current.sha256 === recorded.sha256) {
      writes.push({ file: desired });
      nextFiles.push(manifestFileFromDesired(desired));
      actions.push(action("write", desired.path, "Update unmodified managed file.", desired.skill));
    } else if (normalized.force) {
      writes.push({ file: desired });
      nextFiles.push(manifestFileFromDesired(desired));
      actions.push(
        action("write", desired.path, "Replace locally modified file because force is enabled.", desired.skill),
      );
    } else {
      nextFiles.push(recorded);
      actions.push(
        action("preserve", desired.path, "Preserve locally modified managed file.", desired.skill),
      );
    }
  }

  for (const recorded of previousByPath.values()) {
    if (desiredPaths.has(recorded.path)) {
      continue;
    }
    if (pathsOwnedByOtherAgents.has(recorded.path)) {
      actions.push(
        action(
          "unchanged",
          recorded.path,
          "Release this adapter's ownership while another adapter retains the file.",
          recorded.skill,
        ),
      );
      continue;
    }
    const current = await inspectProjectFile(normalized.root, recorded.path);
    if (!current.exists) {
      actions.push(action("missing", recorded.path, "Forget stale manifest entry.", recorded.skill));
    } else if (current.sha256 === recorded.sha256 || normalized.force) {
      removals.push(recorded.path);
      actions.push(
        action(
          "remove",
          recorded.path,
          current.sha256 === recorded.sha256
            ? "Remove obsolete managed file."
            : "Remove obsolete modified file because force is enabled.",
          recorded.skill,
        ),
      );
    } else {
      actions.push(
        action("preserve", recorded.path, "Preserve modified obsolete file and release ownership.", recorded.skill),
      );
    }
  }

  nextFiles.sort((left, right) => left.path.localeCompare(right.path));
  const now = new Date().toISOString();
  const agentChanged = previous === undefined || !compareManifestFiles(previous.files, nextFiles);
  const nextInstallation: AgentInstallation = {
    adapter: normalized.agent,
    installedAt: previous?.installedAt ?? now,
    updatedAt: agentChanged ? now : (previous?.updatedAt ?? now),
    files: nextFiles,
  };
  const agents = { ...baseManifest.agents, [normalized.agent]: nextInstallation };
  const nextManifest: InstallationManifest = {
    schemaVersion: 1,
    frameworkVersion,
    agents,
  };
  const previousSerialized =
    existingManifest === null ? null : serializeInstallationManifest(existingManifest).toString("utf8");
  const nextSerialized = serializeInstallationManifest(nextManifest);
  const manifestChanged = previousSerialized !== nextSerialized.toString("utf8");
  const changed = writes.length > 0 || removals.length > 0 || manifestChanged;
  const partial = actions.some((item) => item.kind === "preserve");

  if (!normalized.dryRun && changed) {
    const transaction = new FileTransaction(normalized.root);
    try {
      for (const path of removals) {
        await transaction.remove(path);
      }
      for (const planned of writes) {
        await transaction.write(planned.file.path, planned.file.content);
      }
      if (manifestChanged) {
        await transaction.write(MANIFEST_RELATIVE_PATH, nextSerialized);
      }
      transaction.commit();
    } catch (error: unknown) {
      await rollbackAndWrap(transaction, error);
    }

    for (const path of removals) {
      try {
        await removeEmptyParents(
          normalized.root,
          path,
          cleanupBoundary(path, adapter.skillsDirectory),
        );
      } catch {
        // Empty-directory cleanup is cosmetic and never justifies undoing a valid install.
      }
    }
  }

  return {
    operation,
    adapter: normalized.agent,
    root: normalized.root,
    manifestPath: manifestAbsolutePath(normalized.root),
    dryRun: normalized.dryRun,
    changed,
    ok: !partial,
    status: partial ? "partial" : "ok",
    actions,
  };
}

export async function initInstallation(options: InstallationOptions): Promise<InstallationResult> {
  return reconcileInstallation("init", options);
}

export async function updateInstallation(options: InstallationOptions): Promise<InstallationResult> {
  return reconcileInstallation("update", options);
}

export async function uninstallInstallation(
  options: InstallationOptions,
): Promise<InstallationResult> {
  const normalized = await normalizeInstallationOptions(options);
  const adapter = getAgentAdapter(normalized.agent);
  const manifest = await readInstallationManifest(normalized.root);
  const previous = manifest?.agents[normalized.agent];
  if (manifest === null || previous === undefined) {
    return {
      operation: "uninstall",
      adapter: normalized.agent,
      root: normalized.root,
      manifestPath: manifestAbsolutePath(normalized.root),
      dryRun: normalized.dryRun,
      changed: false,
      ok: true,
      status: "not-installed",
      actions: [],
    };
  }

  const actions: InstallationAction[] = [];
  const removals: string[] = [];
  const pathsOwnedByOtherAgents = new Set(
    Object.entries(manifest.agents)
      .filter(([agent]) => agent !== normalized.agent)
      .flatMap(([, installation]) => installation?.files.map((file) => file.path) ?? []),
  );
  for (const recorded of previous.files) {
    if (pathsOwnedByOtherAgents.has(recorded.path)) {
      actions.push(
        action(
          "unchanged",
          recorded.path,
          "Retain file because another installed agent adapter still owns it.",
          recorded.skill,
        ),
      );
      continue;
    }
    const current = await inspectProjectFile(normalized.root, recorded.path);
    if (!current.exists) {
      actions.push(action("missing", recorded.path, "Managed file is already absent.", recorded.skill));
    } else if (current.sha256 === recorded.sha256 || normalized.force) {
      removals.push(recorded.path);
      actions.push(
        action(
          "remove",
          recorded.path,
          current.sha256 === recorded.sha256
            ? "Remove unmodified managed file."
            : "Remove modified managed file because force is enabled.",
          recorded.skill,
        ),
      );
    } else {
      actions.push(
        action("preserve", recorded.path, "Preserve locally modified file and release ownership.", recorded.skill),
      );
    }
  }

  const agents = { ...manifest.agents };
  delete agents[normalized.agent];
  const remainingAgents = Object.keys(agents);
  const nextManifest: InstallationManifest = { ...manifest, agents };
  const partial = actions.some((item) => item.kind === "preserve");

  if (!normalized.dryRun) {
    const transaction = new FileTransaction(normalized.root);
    try {
      for (const path of removals) {
        await transaction.remove(path);
      }
      if (remainingAgents.length === 0) {
        await transaction.remove(MANIFEST_RELATIVE_PATH);
      } else {
        await transaction.write(
          MANIFEST_RELATIVE_PATH,
          serializeInstallationManifest(nextManifest),
        );
      }
      transaction.commit();
    } catch (error: unknown) {
      await rollbackAndWrap(transaction, error);
    }

    for (const path of removals) {
      try {
        await removeEmptyParents(
          normalized.root,
          path,
          cleanupBoundary(path, adapter.skillsDirectory),
        );
      } catch {
        // Do not fail an uninstall solely because an empty parent could not be removed.
      }
    }
    if (remainingAgents.length === 0) {
      try {
        await removeEmptyParents(
          normalized.root,
          MANIFEST_RELATIVE_PATH,
          ".outside-in",
        );
      } catch {
        // Analysis state may legitimately keep .outside-in non-empty.
      }
    }
  }

  return {
    operation: "uninstall",
    adapter: normalized.agent,
    root: normalized.root,
    manifestPath: manifestAbsolutePath(normalized.root),
    dryRun: normalized.dryRun,
    changed: true,
    ok: !partial,
    status: partial ? "partial" : "ok",
    actions,
  };
}
