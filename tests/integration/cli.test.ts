import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { access, mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, it } from "node:test";

interface CommandResult {
  code: number;
  stdout: string;
  stderr: string;
}

async function runCli(args: string[]): Promise<CommandResult> {
  const cli = resolve(process.cwd(), "dist", "src", "cli.js");
  return await new Promise((resolvePromise, reject) => {
    const child = spawn(process.execPath, [cli, ...args], { shell: false, windowsHide: true, stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk: string) => { stdout += chunk; });
    child.stderr.on("data", (chunk: string) => { stderr += chunk; });
    child.once("error", reject);
    child.once("close", (code) => resolvePromise({ code: code ?? 1, stdout, stderr }));
  });
}

describe("CLI lifecycle", () => {
  it("initializes Cursor, discovers, validates, exports and uninstalls safely", async () => {
    const root = await mkdtemp(join(tmpdir(), "outside-in-cli-"));
    await mkdir(join(root, "src"), { recursive: true });
    await writeFile(join(root, "package.json"), "{\"name\":\"fixture\"}\n");
    await writeFile(join(root, "README.md"), "# Fixture\n");
    await writeFile(join(root, "src", "main.ts"), "export const answer = 42;\n");
    await writeFile(join(root, "keep.txt"), "user-owned\n");

    const init = await runCli(["init", "--root", root, "--agent", "cursor", "--json"]);
    assert.equal(init.code, 0, init.stderr);
    await access(join(root, ".cursor", "skills", "outside-in-full", "SKILL.md"));
    await access(join(root, ".outside-in", "framework", "workflows", "full.md"));

    const discover = await runCli(["discover", "--root", root, "--json"]);
    assert.equal(discover.code, 0, discover.stderr);
    const initialInventory = JSON.parse(discover.stdout) as { inventory: { fileCount: number } };
    await access(join(root, "docs", "discovery", "overview.md"));

    const validate = await runCli(["validate", "--root", root, "--agent", "cursor", "--json"]);
    assert.equal(validate.code, 0, validate.stderr);

    const exportResult = await runCli(["export", "--root", root, "--json"]);
    assert.equal(exportResult.code, 0, exportResult.stderr);
    await access(join(root, "docs", "discovery-html", "print.html"));

    const rediscover = await runCli(["discover", "--root", root, "--overwrite", "--json"]);
    assert.equal(rediscover.code, 0, rediscover.stderr);
    const repeatedInventory = JSON.parse(rediscover.stdout) as { inventory: { fileCount: number } };
    assert.equal(repeatedInventory.inventory.fileCount, initialInventory.inventory.fileCount, "generated HTML must not feed back into repository analysis");

    const uninstall = await runCli(["uninstall", "--root", root, "--agent", "cursor", "--json"]);
    assert.equal(uninstall.code, 0, uninstall.stderr);
    assert.equal(await readFile(join(root, "keep.txt"), "utf8"), "user-owned\n");
  });
});
