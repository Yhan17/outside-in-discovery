import { Ajv2020, type ErrorObject } from "ajv/dist/2020.js";
import { access, readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
import { resolveInside } from "../shared/fs.js";
import type { LoadedConfig, OutsideInConfig } from "./types.js";

export class ConfigError extends Error {
  readonly issues: string[];

  constructor(message: string, issues: string[] = []) {
    super(message);
    this.name = "ConfigError";
    this.issues = issues;
  }
}

async function exists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

export async function findPackageRoot(start = dirname(fileURLToPath(import.meta.url))): Promise<string> {
  let cursor = resolve(start);
  for (;;) {
    const packagePath = join(cursor, "package.json");
    if (await exists(packagePath)) {
      const packageJson = JSON.parse(await readFile(packagePath, "utf8")) as { name?: string };
      if (packageJson.name === "outside-in-discovery") {
        return cursor;
      }
    }
    const parent = dirname(cursor);
    if (parent === cursor) {
      throw new Error("Could not locate outside-in-discovery package root.");
    }
    cursor = parent;
  }
}

function deepMerge(base: unknown, override: unknown): unknown {
  if (Array.isArray(override)) {
    return [...override];
  }
  if (override && typeof override === "object" && !Array.isArray(override)) {
    const result: Record<string, unknown> = {
      ...(base && typeof base === "object" && !Array.isArray(base)
        ? (base as Record<string, unknown>)
        : {})
    };
    for (const [key, value] of Object.entries(override as Record<string, unknown>)) {
      result[key] = deepMerge(result[key], value);
    }
    return result;
  }
  return override === undefined ? base : override;
}

function formatAjvError(error: ErrorObject): string {
  const location = error.instancePath.length > 0 ? error.instancePath : "/";
  const detail = error.message ?? "is invalid";
  const parameter = error.keyword === "additionalProperties"
    ? ` (${String(error.params.additionalProperty)})`
    : "";
  return `${location} ${detail}${parameter}`;
}

export async function loadConfig(root: string, configFile = "outside-in.yaml"): Promise<LoadedConfig> {
  const packageRoot = await findPackageRoot();
  const defaultsPath = join(packageRoot, "content", "defaults", "outside-in.yaml");
  const schemaPath = join(packageRoot, "schemas", "outside-in.schema.json");
  const userPath = resolveInside(root, configFile);

  const defaults = parse(await readFile(defaultsPath, "utf8")) as unknown;
  const hasUserConfig = await exists(userPath);
  let overrides: unknown = {};

  if (hasUserConfig) {
    try {
      overrides = parse(await readFile(userPath, "utf8")) as unknown;
    } catch (error) {
      throw new ConfigError(`Unable to parse ${configFile}: ${(error as Error).message}`);
    }
  }

  const merged = deepMerge(defaults, overrides);
  const schema = JSON.parse(await readFile(schemaPath, "utf8")) as object;
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  const validate = ajv.compile(schema);

  if (!validate(merged)) {
    const issues = (validate.errors ?? []).map(formatAjvError);
    throw new ConfigError(`Invalid configuration in ${hasUserConfig ? userPath : defaultsPath}.`, issues);
  }

  const typed = merged as OutsideInConfig;
  const gradeOrder = ["A", "B", "C", "D", "E", "F"] as const;
  const gradeValues = gradeOrder.map((grade) => typed.scoring.grades[grade]);
  if (gradeValues.some((value, index) => index > 0 && value >= (gradeValues[index - 1] ?? Number.POSITIVE_INFINITY))) {
    throw new ConfigError("Invalid scoring grade boundaries.", [
      "/scoring/grades must descend strictly from A through F",
    ]);
  }

  return {
    config: typed,
    path: hasUserConfig ? userPath : defaultsPath,
    defaulted: !hasUserConfig
  };
}

export function resolveOutputDirectory(root: string, config: OutsideInConfig): string {
  return resolveInside(root, config.output.directory);
}
