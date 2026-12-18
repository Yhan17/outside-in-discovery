import { lstat } from "node:fs/promises";
import { resolve } from "node:path";

import { getAgentAdapter } from "../adapters/index.js";
import { loadDesiredFiles } from "./content.js";
import { installationErrorMessage } from "./errors.js";
import { normalizeInstallationOptions } from "./runtime.js";
import { statusInstallation } from "./status.js";
import type { DoctorCheck, DoctorResult, InstallationOptions } from "./types.js";

export async function doctorInstallation(options: InstallationOptions): Promise<DoctorResult> {
  const checks: DoctorCheck[] = [];
  let root = resolve(options.root);

  try {
    const normalized = await normalizeInstallationOptions(options);
    root = normalized.root;
    const stat = await lstat(root);
    checks.push({
      id: "project-root",
      severity: stat.isDirectory() && !stat.isSymbolicLink() ? "ok" : "error",
      message: `Project root: ${root}`,
    });

    const adapter = getAgentAdapter(normalized.agent);
    const desired = await loadDesiredFiles(normalized.contentRoot, adapter);
    checks.push({
      id: "canonical-content",
      severity: "ok",
      message: `${desired.length} canonical skill resources are valid for ${adapter.displayName}.`,
    });

    const status = await statusInstallation(options);
    if (!status.installed) {
      checks.push({
        id: "installation",
        severity: "warning",
        message: `${adapter.displayName} is not installed in this project.`,
      });
    } else {
      checks.push({
        id: "installation",
        severity: status.status === "ok" ? "ok" : "warning",
        message:
          status.status === "ok"
            ? `${adapter.displayName} installation is current.`
            : `${adapter.displayName} installation has drift.`,
      });
    }

    const missing = status.files.filter((file) => file.state === "missing").length;
    const modified = status.files.filter((file) => file.state === "modified").length;
    const outdated = status.files.filter((file) => file.state === "outdated").length;
    if (missing > 0) {
      checks.push({
        id: "missing-files",
        severity: "error",
        message: `${missing} managed files are missing.`,
      });
    }
    if (modified > 0) {
      checks.push({
        id: "modified-files",
        severity: "warning",
        message: `${modified} managed files contain local modifications and will be preserved by default.`,
      });
    }
    if (outdated > 0) {
      checks.push({
        id: "outdated-files",
        severity: "warning",
        message: `${outdated} managed files differ from the current canonical content.`,
      });
    }
  } catch (error: unknown) {
    checks.push({
      id: "installation-health",
      severity: "error",
      message: installationErrorMessage(error),
    });
  }

  const healthy = !checks.some((check) => check.severity === "error");
  return {
    agent: options.agent,
    root,
    ok: checks.every((check) => check.severity === "ok"),
    healthy,
    checks,
  };
}
