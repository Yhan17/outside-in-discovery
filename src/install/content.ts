import { lstat, readFile, readdir } from "node:fs/promises";
import { basename, dirname, relative, resolve } from "node:path";

import type { AgentAdapter } from "../adapters/index.js";
import { assertSkillName, InvalidSkillError } from "../adapters/index.js";
import { InstallationError, installationErrorMessage } from "./errors.js";
import { sha256 } from "./hash.js";
import { toPosixPath } from "./paths.js";

export interface DesiredFile {
  readonly path: string;
  readonly source: string;
  readonly skill: string;
  readonly content: Buffer;
  readonly sha256: string;
}

interface SkillSource {
  readonly name: string;
  readonly root: string;
  readonly skillFile: string;
  readonly standalone: boolean;
}

async function assertSourceDirectory(contentRoot: string): Promise<string> {
  const absolute = resolve(contentRoot);
  let stat: Awaited<ReturnType<typeof lstat>>;
  try {
    stat = await lstat(absolute);
  } catch (error: unknown) {
    throw new InstallationError(
      "INVALID_CONTENT",
      `Canonical skills directory is not available: ${absolute}`,
      { cause: error },
    );
  }
  if (!stat.isDirectory() || stat.isSymbolicLink()) {
    throw new InstallationError(
      "INVALID_CONTENT",
      `Canonical skills path must be a non-symlink directory: ${absolute}`,
    );
  }
  return absolute;
}

async function walkFiles(root: string): Promise<readonly string[]> {
  const results: string[] = [];
  async function visit(directory: string): Promise<void> {
    const entries = await readdir(directory, { withFileTypes: true });
    entries.sort((left, right) => left.name.localeCompare(right.name));
    for (const entry of entries) {
      const absolute = resolve(directory, entry.name);
      if (entry.isSymbolicLink()) {
        throw new InstallationError(
          "INVALID_CONTENT",
          `Canonical skill resources cannot contain symbolic links: ${absolute}`,
        );
      }
      if (entry.isDirectory()) {
        await visit(absolute);
      } else if (entry.isFile()) {
        results.push(absolute);
      }
    }
  }
  await visit(root);
  return results;
}

async function discoverSkillSources(contentRoot: string): Promise<readonly SkillSource[]> {
  const allFiles = await walkFiles(contentRoot);
  const skillFiles = allFiles.filter((file) => basename(file) === "SKILL.md");
  const sources: SkillSource[] = skillFiles.map((skillFile) => {
    const root = dirname(skillFile);
    return {
      name: basename(root),
      root,
      skillFile,
      standalone: false,
    };
  });

  const topLevelMarkdown = allFiles.filter((file) => {
    if (dirname(file) !== contentRoot || basename(file) === "SKILL.md") {
      return false;
    }
    const name = basename(file, ".md");
    return file.endsWith(".md") && /^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(name);
  });
  for (const skillFile of topLevelMarkdown) {
    sources.push({
      name: basename(skillFile, ".md"),
      root: contentRoot,
      skillFile,
      standalone: true,
    });
  }

  if (sources.length === 0) {
    throw new InstallationError(
      "INVALID_CONTENT",
      `No canonical skills were found in ${contentRoot}. Expected <name>/SKILL.md files.`,
    );
  }

  sources.sort((left, right) => left.name.localeCompare(right.name));
  const names = new Set<string>();
  for (const source of sources) {
    try {
      assertSkillName(source.name);
    } catch (error: unknown) {
      throw new InstallationError("INVALID_CONTENT", installationErrorMessage(error), {
        cause: error,
      });
    }
    if (names.has(source.name)) {
      throw new InstallationError(
        "INVALID_CONTENT",
        `Canonical skill name is duplicated: ${source.name}`,
      );
    }
    names.add(source.name);
  }

  for (const outer of sources.filter((source) => !source.standalone)) {
    for (const inner of sources.filter((source) => !source.standalone && source !== outer)) {
      const pathFromOuter = toPosixPath(relative(outer.root, inner.root));
      if (pathFromOuter !== "" && !pathFromOuter.startsWith("../")) {
        throw new InstallationError(
          "INVALID_CONTENT",
          `Nested skill directories are ambiguous: ${outer.root} contains ${inner.root}`,
        );
      }
    }
  }

  return sources;
}

function targetPath(adapter: AgentAdapter, skill: string, relativePath: string): string {
  return `${adapter.skillsDirectory}/${skill}/${toPosixPath(relativePath)}`;
}

const SHARED_CONTENT_DIRECTORIES = [
  "auditors",
  "defaults",
  "methodology",
  "templates",
  "workflows",
] as const;

async function directoryIfPresent(path: string): Promise<boolean> {
  try {
    const stat = await lstat(path);
    if (stat.isSymbolicLink()) {
      throw new InstallationError(
        "INVALID_CONTENT",
        `Shared framework content cannot be a symbolic link: ${path}`,
      );
    }
    return stat.isDirectory();
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT") {
      return false;
    }
    throw error;
  }
}

async function loadSharedFrameworkFiles(
  contentRoot: string,
  targetPaths: Set<string>,
): Promise<DesiredFile[]> {
  const contentBase = dirname(contentRoot);
  const desired: DesiredFile[] = [];
  for (const directoryName of SHARED_CONTENT_DIRECTORIES) {
    const directory = resolve(contentBase, directoryName);
    if (!(await directoryIfPresent(directory))) {
      continue;
    }
    for (const file of await walkFiles(directory)) {
      const source = toPosixPath(relative(contentBase, file));
      const destination = `.outside-in/framework/${source}`;
      if (targetPaths.has(destination)) {
        throw new InstallationError(
          "INVALID_CONTENT",
          `Multiple canonical resources map to ${destination}.`,
        );
      }
      targetPaths.add(destination);
      const content = await readFile(file);
      desired.push({
        path: destination,
        source,
        skill: "_framework",
        content,
        sha256: sha256(content),
      });
    }
  }
  return desired;
}

export async function loadDesiredFiles(
  contentRootInput: string,
  adapter: AgentAdapter,
): Promise<readonly DesiredFile[]> {
  const contentRoot = await assertSourceDirectory(contentRootInput);
  const sources = await discoverSkillSources(contentRoot);
  const desired: DesiredFile[] = [];
  const targetPaths = new Set<string>();

  for (const source of sources) {
    const files = source.standalone ? [source.skillFile] : await walkFiles(source.root);
    for (const file of files) {
      const relativePath = source.standalone ? "SKILL.md" : toPosixPath(relative(source.root, file));
      if (relativePath === "" || relativePath.startsWith("../")) {
        throw new InstallationError(
          "INVALID_CONTENT",
          `Canonical skill resource escapes its skill directory: ${file}`,
        );
      }

      let content = await readFile(file);
      if (file === source.skillFile) {
        try {
          content = Buffer.from(adapter.renderSkill(content.toString("utf8"), source.name), "utf8");
        } catch (error: unknown) {
          if (error instanceof InvalidSkillError) {
            throw new InstallationError("INVALID_CONTENT", error.message, { cause: error });
          }
          throw error;
        }
      }

      const destination = targetPath(adapter, source.name, relativePath);
      if (targetPaths.has(destination)) {
        throw new InstallationError(
          "INVALID_CONTENT",
          `Multiple canonical resources map to ${destination}.`,
        );
      }
      targetPaths.add(destination);
      desired.push({
        path: destination,
        source: toPosixPath(relative(contentRoot, file)),
        skill: source.name,
        content,
        sha256: sha256(content),
      });
    }
  }

  desired.push(...await loadSharedFrameworkFiles(contentRoot, targetPaths));

  return desired.sort((left, right) => left.path.localeCompare(right.path));
}
