import { lstat, mkdir, readFile, rmdir } from "node:fs/promises";
import { dirname, isAbsolute, relative, resolve, sep } from "node:path";

import { InstallationError } from "./errors.js";

export function toPosixPath(path: string): string {
  return path.replaceAll("\\", "/");
}

export function resolveManagedPath(root: string, projectRelativePath: string): string {
  const normalized = toPosixPath(projectRelativePath);
  if (
    normalized === "" ||
    normalized.startsWith("/") ||
    isAbsolute(projectRelativePath) ||
    normalized.split("/").some((segment) => segment === "" || segment === "." || segment === "..")
  ) {
    throw new InstallationError(
      "UNSAFE_PATH",
      `Managed path must be a normalized project-relative path: ${projectRelativePath}`,
    );
  }

  const absoluteRoot = resolve(root);
  const target = resolve(absoluteRoot, ...normalized.split("/"));
  const relativeTarget = relative(absoluteRoot, target);
  if (
    relativeTarget === "" ||
    relativeTarget === ".." ||
    relativeTarget.startsWith(`..${sep}`) ||
    isAbsolute(relativeTarget)
  ) {
    throw new InstallationError(
      "UNSAFE_PATH",
      `Managed path escapes the project root: ${projectRelativePath}`,
    );
  }
  return target;
}

async function lstatIfPresent(path: string): Promise<Awaited<ReturnType<typeof lstat>> | null> {
  try {
    return await lstat(path);
  } catch (error: unknown) {
    if (isNodeError(error) && error.code === "ENOENT") {
      return null;
    }
    throw error;
  }
}

export async function assertSafeManagedPath(
  root: string,
  projectRelativePath: string,
  includeLeaf = true,
): Promise<string> {
  const absoluteRoot = resolve(root);
  const target = resolveManagedPath(absoluteRoot, projectRelativePath);
  const rootStat = await lstatIfPresent(absoluteRoot);
  if (rootStat === null || !rootStat.isDirectory() || rootStat.isSymbolicLink()) {
    throw new InstallationError(
      "INVALID_ROOT",
      `Project root must be an existing, non-symlink directory: ${absoluteRoot}`,
    );
  }

  const relativeTarget = relative(absoluteRoot, target);
  const segments = relativeTarget.split(sep);
  const count = includeLeaf ? segments.length : Math.max(0, segments.length - 1);
  let cursor = absoluteRoot;
  for (let index = 0; index < count; index += 1) {
    const segment = segments[index];
    if (segment === undefined) {
      break;
    }
    cursor = resolve(cursor, segment);
    const stat = await lstatIfPresent(cursor);
    if (stat === null) {
      break;
    }
    if (stat.isSymbolicLink()) {
      throw new InstallationError(
        "UNSAFE_PATH",
        `Refusing to operate through symbolic link: ${cursor}`,
      );
    }
    if (index < segments.length - 1 && !stat.isDirectory()) {
      throw new InstallationError(
        "UNSAFE_PATH",
        `Managed path has a non-directory ancestor: ${cursor}`,
      );
    }
  }
  return target;
}

export async function ensureSafeParent(root: string, projectRelativePath: string): Promise<string> {
  const target = await assertSafeManagedPath(root, projectRelativePath, false);
  await mkdir(dirname(target), { recursive: true });
  await assertSafeManagedPath(root, projectRelativePath, false);
  return target;
}

export interface ManagedFileSnapshot {
  readonly exists: boolean;
  readonly content?: Buffer;
}

export async function readManagedFile(
  root: string,
  projectRelativePath: string,
): Promise<ManagedFileSnapshot> {
  const target = await assertSafeManagedPath(root, projectRelativePath);
  const stat = await lstatIfPresent(target);
  if (stat === null) {
    return { exists: false };
  }
  if (!stat.isFile()) {
    throw new InstallationError(
      "UNSAFE_PATH",
      `Managed file destination is not a regular file: ${target}`,
    );
  }
  return { exists: true, content: await readFile(target) };
}

export async function removeEmptyParents(
  root: string,
  fromProjectRelativePath: string,
  stopAtProjectRelativePath: string,
): Promise<void> {
  const absoluteRoot = resolve(root);
  const stopAt = resolveManagedPath(absoluteRoot, stopAtProjectRelativePath);
  let current = dirname(resolveManagedPath(absoluteRoot, fromProjectRelativePath));

  while (current.startsWith(`${stopAt}${sep}`) || current === stopAt) {
    try {
      await rmdir(current);
    } catch (error: unknown) {
      if (isNodeError(error) && (error.code === "ENOENT" || error.code === "ENOTEMPTY")) {
        return;
      }
      throw error;
    }
    if (current === stopAt) {
      return;
    }
    current = dirname(current);
  }
}

export function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && "code" in error;
}
