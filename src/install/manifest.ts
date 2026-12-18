import { readFile } from "node:fs/promises";

import type { AgentId } from "../adapters/index.js";
import { InstallationError } from "./errors.js";
import { isSha256 } from "./hash.js";
import { readManagedFile, resolveManagedPath, toPosixPath } from "./paths.js";
import type {
  AgentInstallation,
  InstallationManifest,
  ManifestFile,
} from "./types.js";

export const MANIFEST_RELATIVE_PATH = ".outside-in/installation-manifest.json";
const VALID_AGENTS: readonly AgentId[] = ["cursor", "codex", "claude"];

function isAgentId(value: unknown): value is AgentId {
  return typeof value === "string" && VALID_AGENTS.includes(value as AgentId);
}

function parseManifestFile(value: unknown, agent: AgentId): ManifestFile {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new InstallationError("INVALID_MANIFEST", `Manifest file entry for ${agent} is invalid.`);
  }
  const record = value as Record<string, unknown>;
  if (
    typeof record.path !== "string" ||
    typeof record.source !== "string" ||
    typeof record.skill !== "string" ||
    !isSha256(record.sha256)
  ) {
    throw new InstallationError(
      "INVALID_MANIFEST",
      `Manifest file entry for ${agent} is missing path, source, skill, or SHA-256.`,
    );
  }
  const normalizedPath = toPosixPath(record.path);
  if (
    normalizedPath !== record.path ||
    normalizedPath.startsWith("/") ||
    normalizedPath.split("/").some((segment) => segment === "" || segment === "." || segment === "..")
  ) {
    throw new InstallationError(
      "INVALID_MANIFEST",
      `Manifest path must be a normalized project-relative path: ${record.path}`,
    );
  }
  return {
    path: record.path,
    source: record.source,
    skill: record.skill,
    sha256: record.sha256,
  };
}

function parseAgentInstallation(value: unknown, agent: AgentId): AgentInstallation {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new InstallationError("INVALID_MANIFEST", `Manifest agent entry for ${agent} is invalid.`);
  }
  const record = value as Record<string, unknown>;
  if (
    record.adapter !== agent ||
    typeof record.installedAt !== "string" ||
    typeof record.updatedAt !== "string" ||
    !Array.isArray(record.files)
  ) {
    throw new InstallationError(
      "INVALID_MANIFEST",
      `Manifest agent entry for ${agent} has invalid metadata.`,
    );
  }
  const files = record.files.map((file) => parseManifestFile(file, agent));
  const paths = new Set<string>();
  for (const file of files) {
    if (paths.has(file.path)) {
      throw new InstallationError(
        "INVALID_MANIFEST",
        `Manifest contains duplicate managed path: ${file.path}`,
      );
    }
    paths.add(file.path);
  }
  return {
    adapter: agent,
    installedAt: record.installedAt,
    updatedAt: record.updatedAt,
    files,
  };
}

export function parseInstallationManifest(source: string): InstallationManifest {
  let parsed: unknown;
  try {
    parsed = JSON.parse(source) as unknown;
  } catch (error: unknown) {
    throw new InstallationError("INVALID_MANIFEST", "Installation manifest is not valid JSON.", {
      cause: error,
    });
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new InstallationError("INVALID_MANIFEST", "Installation manifest must be an object.");
  }
  const record = parsed as Record<string, unknown>;
  if (
    record.schemaVersion !== 1 ||
    typeof record.frameworkVersion !== "string" ||
    typeof record.agents !== "object" ||
    record.agents === null ||
    Array.isArray(record.agents)
  ) {
    throw new InstallationError(
      "INVALID_MANIFEST",
      "Installation manifest has an unsupported schema or missing metadata.",
    );
  }

  const rawAgents = record.agents as Record<string, unknown>;
  const agents: Partial<Record<AgentId, AgentInstallation>> = {};
  for (const [key, value] of Object.entries(rawAgents)) {
    if (!isAgentId(key)) {
      throw new InstallationError("INVALID_MANIFEST", `Manifest contains unknown agent: ${key}`);
    }
    agents[key] = parseAgentInstallation(value, key);
  }
  return { schemaVersion: 1, frameworkVersion: record.frameworkVersion, agents };
}

export async function readInstallationManifest(root: string): Promise<InstallationManifest | null> {
  const snapshot = await readManagedFile(root, MANIFEST_RELATIVE_PATH);
  if (!snapshot.exists) {
    return null;
  }
  const content = snapshot.content;
  if (content === undefined) {
    throw new InstallationError("INVALID_MANIFEST", "Installation manifest could not be read.");
  }
  return parseInstallationManifest(content.toString("utf8"));
}

export function serializeInstallationManifest(manifest: InstallationManifest): Buffer {
  return Buffer.from(`${JSON.stringify(manifest, null, 2)}\n`, "utf8");
}

export function emptyInstallationManifest(frameworkVersion: string): InstallationManifest {
  return { schemaVersion: 1, frameworkVersion, agents: {} };
}

export function manifestAbsolutePath(root: string): string {
  return resolveManagedPath(root, MANIFEST_RELATIVE_PATH);
}

export async function readFrameworkVersion(packageRoot: string): Promise<string> {
  try {
    const source = await readFile(resolveManagedPath(packageRoot, "package.json"), "utf8");
    const parsed = JSON.parse(source) as unknown;
    if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
      const version = (parsed as Record<string, unknown>).version;
      if (typeof version === "string" && version !== "") {
        return version;
      }
    }
  } catch {
    // A development checkout without readable package metadata remains installable.
  }
  return "0.0.0-dev";
}
