import { access, readFile } from "node:fs/promises";
import { dirname, isAbsolute, relative, resolve } from "node:path";
import { readMarkdownTree } from "../render/markdown.js";

export interface ValidationIssue {
  code: string;
  path: string;
  message: string;
  severity: "error" | "warning";
}

async function exists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

export async function validateRelativeLinks(markdownRoot: string): Promise<ValidationIssue[]> {
  const documents = await readMarkdownTree(markdownRoot);
  const issues: ValidationIssue[] = [];
  const linkPattern = /!?(?:\[[^\]]*\])\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/gu;

  for (const document of documents) {
    for (const match of document.source.matchAll(linkPattern)) {
      const rawTarget = match[1];
      if (!rawTarget || rawTarget.startsWith("#") || /^[a-z][a-z0-9+.-]*:/iu.test(rawTarget)) continue;
      const decoded = decodeURIComponent(rawTarget.split("#", 1)[0] ?? "");
      if (decoded.length === 0) continue;
      const absolute = resolve(markdownRoot, dirname(document.path), decoded);
      const fromRoot = relative(resolve(markdownRoot), absolute);
      if (fromRoot.startsWith("..") || isAbsolute(fromRoot)) {
        issues.push({ code: "LINK_ESCAPES_ROOT", path: document.path, message: `Link escapes documentation root: ${rawTarget}`, severity: "error" });
      } else if (!(await exists(absolute))) {
        issues.push({ code: "BROKEN_LINK", path: document.path, message: `Target does not exist: ${rawTarget}`, severity: "error" });
      }
    }
  }
  return issues;
}

export async function validateMermaidBlocks(markdownRoot: string): Promise<ValidationIssue[]> {
  const documents = await readMarkdownTree(markdownRoot);
  const issues: ValidationIssue[] = [];
  const allowedStarts = /^(?:---\s*\n)?\s*(?:flowchart|graph|sequenceDiagram|classDiagram|stateDiagram(?:-v2)?|erDiagram|journey|gantt|pie|mindmap|timeline|C4Context|C4Container|C4Component|C4Deployment)\b/u;
  const { default: mermaid } = await import("mermaid");

  for (const document of documents) {
    const blocks = document.source.matchAll(/```mermaid\s*\n([\s\S]*?)```/gu);
    let index = 0;
    for (const block of blocks) {
      index += 1;
      const source = block[1]?.trim() ?? "";
      if (source.length === 0) {
        issues.push({ code: "EMPTY_MERMAID", path: document.path, message: `Mermaid block ${index} is empty.`, severity: "error" });
      } else if (!allowedStarts.test(source)) {
        issues.push({ code: "UNKNOWN_MERMAID_TYPE", path: document.path, message: `Mermaid block ${index} has an unsupported or missing diagram declaration.`, severity: "error" });
      } else {
        try {
          const parsed = await mermaid.parse(source, { suppressErrors: true });
          if (parsed === false) {
            issues.push({ code: "INVALID_MERMAID_SYNTAX", path: document.path, message: `Mermaid block ${index} contains invalid syntax.`, severity: "error" });
          }
        } catch (error) {
          const detail = error instanceof Error ? error.message.split("\n", 1)[0] : "Parser rejected the diagram.";
          issues.push({ code: "INVALID_MERMAID_SYNTAX", path: document.path, message: `Mermaid block ${index} contains invalid syntax: ${detail}`, severity: "error" });
        }
      }
      if (/\b(?:Person|System|Container|Component|Rel)\s*\([^)]*$/mu.test(source)) {
        issues.push({ code: "UNBALANCED_C4", path: document.path, message: `Mermaid block ${index} may contain an unclosed C4 declaration.`, severity: "error" });
      }
    }
  }
  return issues;
}

export async function validateEvidenceLocations(
  repositoryRoot: string,
  evidence: Array<{ id: string; location?: { path?: string; lineStart?: number; lineEnd?: number } }>
): Promise<ValidationIssue[]> {
  const issues: ValidationIssue[] = [];
  for (const item of evidence) {
    const path = item.location?.path;
    if (!path) {
      issues.push({ code: "EVIDENCE_PATH_MISSING", path: item.id, message: "Evidence has no repository path.", severity: "error" });
      continue;
    }
    const target = resolve(repositoryRoot, path);
    const root = resolve(repositoryRoot);
    if (!target.startsWith(root) || !(await exists(target))) {
      issues.push({ code: "EVIDENCE_PATH_INVALID", path: item.id, message: `Evidence path is missing or outside the repository: ${path}`, severity: "error" });
      continue;
    }
    if (item.location?.lineStart !== undefined) {
      const lines = (await readFile(target, "utf8")).split(/\r?\n/u).length;
      const start = item.location.lineStart;
      const end = item.location.lineEnd ?? start;
      if (start < 1 || end < start || end > lines) {
        issues.push({ code: "EVIDENCE_LINE_INVALID", path: item.id, message: `Evidence line range ${start}-${end} is outside ${path} (${lines} lines).`, severity: "error" });
      }
    }
  }
  return issues;
}
