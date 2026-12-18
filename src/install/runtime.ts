import { lstat } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { InstallationError } from "./errors.js";
import { isNodeError } from "./paths.js";
import type { InstallationOptions } from "./types.js";

async function isRegularFile(path: string): Promise<boolean> {
  try {
    const stat = await lstat(path);
    return stat.isFile() && !stat.isSymbolicLink();
  } catch (error: unknown) {
    if (isNodeError(error) && error.code === "ENOENT") {
      return false;
    }
    throw error;
  }
}

export async function findPackageRoot(): Promise<string> {
  let current = dirname(fileURLToPath(import.meta.url));
  while (true) {
    if (await isRegularFile(resolve(current, "package.json"))) {
      return current;
    }
    const parent = dirname(current);
    if (parent === current) {
      throw new InstallationError(
        "INVALID_CONTENT",
        "Could not locate the outside-in-discovery package root.",
      );
    }
    current = parent;
  }
}

export interface NormalizedInstallationOptions {
  readonly root: string;
  readonly agent: InstallationOptions["agent"];
  readonly contentRoot: string;
  readonly packageRoot: string;
  readonly dryRun: boolean;
  readonly force: boolean;
}

export async function normalizeInstallationOptions(
  options: InstallationOptions,
): Promise<NormalizedInstallationOptions> {
  const root = resolve(options.root);
  let stat: Awaited<ReturnType<typeof lstat>>;
  try {
    stat = await lstat(root);
  } catch (error: unknown) {
    throw new InstallationError("INVALID_ROOT", `Project root does not exist: ${root}`, {
      cause: error,
    });
  }
  if (!stat.isDirectory() || stat.isSymbolicLink()) {
    throw new InstallationError(
      "INVALID_ROOT",
      `Project root must be a non-symlink directory: ${root}`,
    );
  }

  const packageRoot = await findPackageRoot();
  const contentRoot = resolve(options.contentRoot ?? resolve(packageRoot, "content", "skills"));
  return {
    root,
    agent: options.agent,
    contentRoot,
    packageRoot,
    dryRun: options.dryRun ?? false,
    force: options.force ?? false,
  };
}
