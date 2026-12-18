#!/usr/bin/env node
import { access, copyFile, mkdir } from "node:fs/promises";
import { join, resolve } from "node:path";
import { loadConfig, ConfigError, findPackageRoot, resolveOutputDirectory } from "./config/load.js";
import type { OutsideInConfig } from "./config/types.js";
import { parseArguments, optionAgent, optionBoolean, optionString } from "./cli/args.js";
import { configDigest, createAnalysisState, loadAnalysisState, planIncrementalAnalysis, saveAnalysisState } from "./incremental/state.js";
import {
  doctorInstallation,
  initInstallation,
  statusInstallation,
  uninstallInstallation,
  updateInstallation
} from "./install/index.js";
import { exportStaticHtml } from "./render/html.js";
import { generateSeedDocumentation } from "./render/markdown.js";
import { exportPdf } from "./render/pdf.js";
import { generateAuditReports } from "./report/generate.js";
import { scanRepository } from "./repository/scan.js";
import { resolveInside, writeJson } from "./shared/fs.js";
import { validateMermaidBlocks, validateRelativeLinks, type ValidationIssue } from "./validation/docs.js";

const VERSION = "0.1.0";

const HELP = `Outside-In Discovery ${VERSION}

Usage:
  outside-in-discovery <command> [options]

Project lifecycle:
  init        Install configuration and agent skills
  update      Update unmodified managed files
  doctor      Validate configuration and installation
  status      Show managed-file status
  uninstall   Safely remove unmodified managed files

Discovery lifecycle:
  discover    Create a deterministic repository inventory and seed documentation
  sync        Plan an incremental analysis from content hashes and Git state
  checkpoint  Record the current repository as the completed analysis baseline
  validate    Validate config, relative links, Mermaid blocks and installation
  report      Build deterministic audit reports and a consolidated scorecard
  export      Export generated Markdown to a static offline HTML site

Options:
  --root <path>       Target repository (default: current directory)
  --agent <name>      cursor | codex | claude (default: cursor)
  --config <path>     Configuration filename (default: outside-in.yaml)
  --dry-run           Report filesystem operations without applying them
  --force             Replace or remove modified managed files
  --json              Machine-readable output
  --overwrite         Replace deterministic seed documentation
  --output <path>     HTML export directory
  --pdf               Also create a PDF using a local Chromium browser

Agent invocation after init:
  Cursor: /outside-in-full
  Codex:  $outside-in-full
  Claude: /outside-in-full
`;

async function exists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

function print(value: unknown, json: boolean): void {
  if (json) {
    process.stdout.write(`${JSON.stringify(value, null, 2)}\n`);
  } else if (typeof value === "string") {
    process.stdout.write(`${value}\n`);
  } else {
    process.stdout.write(`${JSON.stringify(value, null, 2)}\n`);
  }
}

async function ensureConfig(root: string, dryRun: boolean): Promise<{ created: boolean; path: string }> {
  const target = join(root, "outside-in.yaml");
  if (await exists(target)) return { created: false, path: target };
  if (!dryRun) {
    const packageRoot = await findPackageRoot();
    await copyFile(join(packageRoot, "content", "defaults", "outside-in.yaml"), target);
  }
  return { created: true, path: target };
}

function summarizeIssues(issues: ValidationIssue[]): string {
  if (issues.length === 0) return "Validation passed with no documentation issues.";
  return issues.map((issue) => `${issue.severity.toUpperCase()} ${issue.code} ${issue.path}: ${issue.message}`).join("\n");
}

function repositoryAnalysisIgnores(config: OutsideInConfig): string[] {
  return [...config.ignore, config.output.directory, `${config.output.directory}-html`];
}

async function main(): Promise<number> {
  const args = parseArguments(process.argv.slice(2));
  const root = resolve(optionString(args, "root", process.cwd()) ?? process.cwd());
  const json = optionBoolean(args, "json");
  const dryRun = optionBoolean(args, "dry-run");
  const force = optionBoolean(args, "force");
  const configFile = optionString(args, "config", "outside-in.yaml") ?? "outside-in.yaml";

  switch (args.command) {
    case "help":
    case "--help":
    case "-h":
      print(HELP, false);
      return 0;
    case "version":
    case "--version":
    case "-v":
      print(VERSION, json);
      return 0;
    case "init": {
      const agent = optionAgent(args);
      const config = await ensureConfig(root, dryRun);
      const result = await initInstallation({ root, agent, dryRun, force });
      print({ command: "init", config, ...result }, json);
      return result.status === "ok" ? 0 : 2;
    }
    case "update": {
      const agent = optionAgent(args);
      const result = await updateInstallation({ root, agent, dryRun, force });
      print(result, json);
      return result.status === "ok" ? 0 : 2;
    }
    case "doctor": {
      const agent = optionAgent(args);
      const loaded = await loadConfig(root, configFile);
      const result = await doctorInstallation({ root, agent, dryRun, force });
      print({ ...result, config: { valid: true, path: loaded.path, defaulted: loaded.defaulted } }, json);
      return result.healthy ? 0 : 2;
    }
    case "status": {
      const agent = optionAgent(args);
      const result = await statusInstallation({ root, agent, dryRun, force });
      print(result, json);
      return result.status === "ok" ? 0 : 2;
    }
    case "uninstall": {
      const agent = optionAgent(args);
      const result = await uninstallInstallation({ root, agent, dryRun, force });
      print(result, json);
      return result.status === "partial" ? 2 : 0;
    }
    case "discover": {
      const loaded = await loadConfig(root, configFile);
      const inventory = await scanRepository(root, repositoryAnalysisIgnores(loaded.config));
      const output = resolveOutputDirectory(root, loaded.config);
      if (!dryRun) {
        await writeJson(join(root, ".outside-in", "inventory.json"), inventory);
      }
      const docs = dryRun
        ? { created: [], preserved: [] }
        : await generateSeedDocumentation(output, loaded.config, inventory, optionBoolean(args, "overwrite"));
      const state = createAnalysisState(inventory, configDigest(loaded.config), VERSION, await loadAnalysisState(root));
      if (!dryRun) await saveAnalysisState(root, state);
      print({ command: "discover", inventory: inventory.summary, output, documentation: docs, commit: inventory.repository.commit, dryRun }, json);
      return 0;
    }
    case "sync": {
      const loaded = await loadConfig(root, configFile);
      const inventory = await scanRepository(root, repositoryAnalysisIgnores(loaded.config));
      const previous = await loadAnalysisState(root);
      const plan = planIncrementalAnalysis(previous, inventory, configDigest(loaded.config));
      if (!dryRun) {
        await writeJson(join(root, ".outside-in", "incremental-plan.json"), plan);
        await writeJson(join(root, ".outside-in", "inventory.pending.json"), inventory);
      }
      print(plan, json);
      return plan.mode === "noop" ? 0 : 3;
    }
    case "checkpoint": {
      const loaded = await loadConfig(root, configFile);
      const inventory = await scanRepository(root, repositoryAnalysisIgnores(loaded.config));
      const state = createAnalysisState(inventory, configDigest(loaded.config), VERSION, await loadAnalysisState(root));
      if (!dryRun) await saveAnalysisState(root, state);
      print({ command: "checkpoint", commit: state.headCommit, files: Object.keys(state.files).length, dryRun }, json);
      return 0;
    }
    case "validate": {
      const agent = optionAgent(args);
      const loaded = await loadConfig(root, configFile);
      const output = resolveOutputDirectory(root, loaded.config);
      const issues = await exists(output)
        ? [...await validateRelativeLinks(output), ...await validateMermaidBlocks(output)]
        : [{ code: "OUTPUT_MISSING", path: output, message: "Run discover or an agent workflow first.", severity: "warning" as const }];
      const installation = await doctorInstallation({ root, agent, dryRun, force });
      print(json ? { ok: issues.every((issue) => issue.severity !== "error") && installation.healthy, issues, installation } : summarizeIssues(issues), json);
      return issues.some((issue) => issue.severity === "error") || !installation.healthy ? 2 : 0;
    }
    case "report": {
      const loaded = await loadConfig(root, configFile);
      const output = resolveOutputDirectory(root, loaded.config);
      const result = await generateAuditReports(root, output, loaded.config);
      print(result, json);
      return 0;
    }
    case "export": {
      const loaded = await loadConfig(root, configFile);
      const markdown = resolveOutputDirectory(root, loaded.config);
      const outputOption = optionString(args, "output", `${loaded.config.output.directory}-html`) ?? `${loaded.config.output.directory}-html`;
      const output = resolveInside(root, outputOption);
      const result = dryRun ? { pages: [], outputDirectory: output, dryRun: true } : await exportStaticHtml(markdown, output);
      const wantsPdf = optionBoolean(args, "pdf") || loaded.config.output.pdf;
      const pdf = wantsPdf && !dryRun
        ? await exportPdf(join(output, "print.html"), join(output, "outside-in-discovery.pdf"))
        : null;
      print({ ...result, pdf }, json);
      return 0;
    }
    default:
      process.stderr.write(`Unknown command '${args.command}'.\n\n${HELP}`);
      return 1;
  }
}

main().then((code) => {
  process.exitCode = code;
}).catch((error: unknown) => {
  if (error instanceof ConfigError) {
    process.stderr.write(`${error.message}\n${error.issues.map((issue) => `- ${issue}`).join("\n")}\n`);
    process.exitCode = 2;
    return;
  }
  process.stderr.write(`${error instanceof Error ? error.stack ?? error.message : String(error)}\n`);
  process.exitCode = 1;
});
