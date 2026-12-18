import fg from "fast-glob";
import { stat } from "node:fs/promises";
import { basename, dirname, extname, join, relative, resolve } from "node:path";
import { hashFile, normalizeRelativePath } from "../shared/fs.js";
import { currentCommit, repositoryIdentity } from "./git.js";

const DEFAULT_IGNORES = [
  ".git/**", "node_modules/**", "dist/**", "build/**", "vendor/**",
  "coverage/**", ".next/**", ".nuxt/**", "target/**", "bin/**", "obj/**",
  ".outside-in/**", ".cursor/skills/outside-in-*/**", ".agents/skills/outside-in-*/**",
  ".claude/skills/outside-in-*/**", "docs/discovery/**"
];

const SENSITIVE_PATTERNS = [
  "**/.env", "**/.env.*", "**/*.pem", "**/*.key", "**/*.p12", "**/*.pfx",
  "**/id_rsa", "**/id_ed25519", "**/*secret*", "**/*credential*"
];

const LANGUAGE_BY_EXTENSION: Record<string, string> = {
  ".ts": "TypeScript", ".tsx": "TypeScript", ".js": "JavaScript", ".jsx": "JavaScript",
  ".java": "Java", ".kt": "Kotlin", ".kts": "Kotlin", ".py": "Python",
  ".cs": "C#", ".fs": "F#", ".go": "Go", ".rs": "Rust", ".rb": "Ruby",
  ".php": "PHP", ".swift": "Swift", ".scala": "Scala", ".c": "C",
  ".h": "C/C++", ".cpp": "C++", ".hpp": "C++", ".sql": "SQL",
  ".ex": "Elixir", ".exs": "Elixir", ".dart": "Dart", ".vue": "Vue",
  ".svelte": "Svelte", ".sh": "Shell", ".ps1": "PowerShell"
};

const MANIFEST_NAMES = new Set([
  "package.json", "pom.xml", "build.gradle", "build.gradle.kts", "settings.gradle",
  "settings.gradle.kts", "requirements.txt", "pyproject.toml", "poetry.lock", "Pipfile",
  "go.mod", "Cargo.toml", "Gemfile", "composer.json", "*.csproj", "*.sln"
]);

const ENTRYPOINT_NAMES = new Set([
  "main.ts", "main.js", "index.ts", "index.js", "app.ts", "app.js", "server.ts",
  "server.js", "main.py", "app.py", "manage.py", "Program.cs", "Application.java"
]);

export interface InventoryFile {
  path: string;
  size: number;
  hash: string;
  language?: string;
}

export interface RepositoryInventory {
  schemaVersion: 1;
  repository: {
    id: string;
    name: string;
    root: string;
    commit: string | null;
    scannedAt: string;
  };
  summary: {
    fileCount: number;
    byteCount: number;
    languages: Array<{ name: string; files: number }>;
  };
  manifests: string[];
  documentation: string[];
  ci: string[];
  infrastructure: string[];
  entrypoints: string[];
  services: Array<{ path: string; manifest: string }>;
  files: InventoryFile[];
  excludedSensitivePatterns: string[];
}

function isManifest(path: string): boolean {
  const name = basename(path);
  return MANIFEST_NAMES.has(name) || name.endsWith(".csproj") || name.endsWith(".sln");
}

function isDocumentation(path: string): boolean {
  const lower = path.toLowerCase();
  return lower.endsWith(".md") || lower.startsWith("docs/") || lower.includes("/docs/");
}

function isCi(path: string): boolean {
  const lower = path.toLowerCase();
  return lower.startsWith(".github/workflows/") || lower.includes(".gitlab-ci") ||
    lower.includes("azure-pipelines") || lower.includes("jenkinsfile") || lower.includes("circleci");
}

function isInfrastructure(path: string): boolean {
  const lower = path.toLowerCase();
  return lower.includes("dockerfile") || lower.endsWith("docker-compose.yml") ||
    lower.endsWith("docker-compose.yaml") || lower.endsWith(".tf") ||
    lower.includes("/k8s/") || lower.startsWith("k8s/") || lower.includes("/helm/") ||
    lower.startsWith("helm/") || lower.endsWith("serverless.yml");
}

export async function scanRepository(root: string, ignores: string[] = []): Promise<RepositoryInventory> {
  const absoluteRoot = resolve(root);
  const configuredIgnores = ignores.flatMap((item) => {
    const normalized = item.replace(/\\/gu, "/").replace(/^\.\//u, "").replace(/\/$/u, "");
    return normalized.endsWith("/**") ? [normalized] : [normalized, `${normalized}/**`];
  });
  const paths = await fg("**/*", {
    cwd: absoluteRoot,
    onlyFiles: true,
    dot: true,
    followSymbolicLinks: false,
    unique: true,
    ignore: [...DEFAULT_IGNORES, ...configuredIgnores, ...SENSITIVE_PATTERNS]
  });

  const files: InventoryFile[] = [];
  const languages = new Map<string, number>();
  let byteCount = 0;

  for (const rawPath of paths.sort()) {
    const path = normalizeRelativePath(rawPath);
    const absolute = join(absoluteRoot, path);
    const metadata = await stat(absolute);
    const extension = extname(path).toLowerCase();
    const language = LANGUAGE_BY_EXTENSION[extension];
    byteCount += metadata.size;
    if (language) languages.set(language, (languages.get(language) ?? 0) + 1);

    const file: InventoryFile = { path, size: metadata.size, hash: await hashFile(absolute) };
    if (language) file.language = language;
    files.push(file);
  }

  const manifests = paths.filter(isManifest).map(normalizeRelativePath).sort();
  const services = manifests
    .map((manifest) => ({ path: normalizeRelativePath(dirname(manifest)), manifest }))
    .filter((service, index, list) => index === list.findIndex((candidate) => candidate.path === service.path));
  const entrypoints = paths.filter((path) => ENTRYPOINT_NAMES.has(basename(path))).map(normalizeRelativePath).sort();

  return {
    schemaVersion: 1,
    repository: {
      id: await repositoryIdentity(absoluteRoot),
      name: basename(absoluteRoot),
      root: normalizeRelativePath(relative(process.cwd(), absoluteRoot) || "."),
      commit: await currentCommit(absoluteRoot),
      scannedAt: new Date().toISOString()
    },
    summary: {
      fileCount: files.length,
      byteCount,
      languages: [...languages.entries()]
        .map(([name, count]) => ({ name, files: count }))
        .sort((left, right) => right.files - left.files || left.name.localeCompare(right.name))
    },
    manifests,
    documentation: paths.filter(isDocumentation).map(normalizeRelativePath).sort(),
    ci: paths.filter(isCi).map(normalizeRelativePath).sort(),
    infrastructure: paths.filter(isInfrastructure).map(normalizeRelativePath).sort(),
    entrypoints,
    services,
    files,
    excludedSensitivePatterns: [...SENSITIVE_PATTERNS]
  };
}
