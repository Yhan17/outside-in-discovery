import { spawn } from "node:child_process";
import { basename, resolve } from "node:path";

export interface GitResult {
  stdout: string;
  stderr: string;
  code: number;
}

export async function runGit(root: string, args: string[]): Promise<GitResult> {
  return await new Promise((resolvePromise, reject) => {
    const child = spawn("git", ["-C", resolve(root), ...args], {
      shell: false,
      windowsHide: true,
      stdio: ["ignore", "pipe", "pipe"]
    });
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk: string) => { stdout += chunk; });
    child.stderr.on("data", (chunk: string) => { stderr += chunk; });
    child.once("error", reject);
    child.once("close", (code) => {
      resolvePromise({ stdout: stdout.trim(), stderr: stderr.trim(), code: code ?? 1 });
    });
  });
}

export async function isGitRepository(root: string): Promise<boolean> {
  try {
    return (await runGit(root, ["rev-parse", "--is-inside-work-tree"])).stdout === "true";
  } catch {
    return false;
  }
}

export async function currentCommit(root: string): Promise<string | null> {
  if (!(await isGitRepository(root))) return null;
  const result = await runGit(root, ["rev-parse", "HEAD"]);
  return result.code === 0 ? result.stdout : null;
}

export async function repositoryIdentity(root: string): Promise<string> {
  if (!(await isGitRepository(root))) return basename(resolve(root));
  const remote = await runGit(root, ["config", "--get", "remote.origin.url"]);
  if (remote.code === 0 && remote.stdout.length > 0) return remote.stdout;
  const top = await runGit(root, ["rev-parse", "--show-toplevel"]);
  return top.code === 0 ? top.stdout : basename(resolve(root));
}

export async function changedFiles(root: string, baseCommit: string): Promise<string[]> {
  const result = await runGit(root, ["diff", "--name-only", "--diff-filter=ACMRD", `${baseCommit}..HEAD`, "--"]);
  if (result.code !== 0) {
    throw new Error(`Cannot diff from ${baseCommit}: ${result.stderr || result.stdout}`);
  }
  return result.stdout.length === 0 ? [] : result.stdout.split(/\r?\n/u);
}

export async function uncommittedFiles(root: string): Promise<string[]> {
  const result = await runGit(root, ["status", "--porcelain=v1", "--untracked-files=all"]);
  if (result.code !== 0) return [];
  return result.stdout.length === 0
    ? []
    : result.stdout.split(/\r?\n/u).map((line) => line.slice(3));
}
