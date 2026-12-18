import type { ValidationIssue } from "./evidence.js";

export interface ManualRegion {
  id: string;
  content: string;
  markerStart: number;
  contentStart: number;
  contentEnd: number;
  markerEnd: number;
}

export interface ManualRegionParseResult {
  valid: boolean;
  regions: ManualRegion[];
  issues: ValidationIssue[];
}

export interface PreserveManualRegionsOptions {
  /** Reject a generated document that would silently drop a current region. */
  requireAllCurrentRegions?: boolean;
}

export interface PreserveManualRegionsResult {
  content: string;
  preservedIds: string[];
  addedIds: string[];
  droppedIds: string[];
}

interface OpenMarker {
  id: string;
  markerStart: number;
  contentStart: number;
}

const markerPattern = /<!--\s*outside-in:manual:(start|end)\b([\s\S]*?)-->/g;
const attributesPattern = /^\s+id="([A-Za-z0-9][A-Za-z0-9._:-]{0,127})"\s*$/;

export function manualRegionStart(id: string): string {
  return `<!-- outside-in:manual:start id="${id}" -->`;
}

export function manualRegionEnd(id: string): string {
  return `<!-- outside-in:manual:end id="${id}" -->`;
}

export function parseManualRegions(document: string): ManualRegionParseResult {
  const regions: ManualRegion[] = [];
  const issues: ValidationIssue[] = [];
  const seen = new Set<string>();
  let open: OpenMarker | undefined;

  for (const match of document.matchAll(markerPattern)) {
    const markerType = match[1];
    const attributes = match[2];
    const markerStart = match.index;
    if (markerType === undefined || attributes === undefined || markerStart === undefined) {
      continue;
    }

    const idMatch = attributes.match(attributesPattern);
    if (idMatch === null || idMatch[1] === undefined) {
      issues.push({
        code: "manualRegion.marker.invalid",
        field: `offset:${markerStart}`,
        message: "Manual region marker must contain one valid quoted id attribute.",
      });
      continue;
    }
    const id = idMatch[1];
    const markerEnd = markerStart + match[0].length;

    if (markerType === "start") {
      if (open !== undefined) {
        issues.push({
          code: "manualRegion.nested",
          field: `offset:${markerStart}`,
          message: `Manual region '${id}' is nested inside '${open.id}'.`,
        });
        continue;
      }
      if (seen.has(id)) {
        issues.push({
          code: "manualRegion.id.duplicate",
          field: `offset:${markerStart}`,
          message: `Manual region id '${id}' is duplicated.`,
        });
        continue;
      }
      open = { id, markerStart, contentStart: markerEnd };
      seen.add(id);
      continue;
    }

    if (open === undefined) {
      issues.push({
        code: "manualRegion.end.orphan",
        field: `offset:${markerStart}`,
        message: `Manual region end marker '${id}' has no matching start marker.`,
      });
      continue;
    }
    if (open.id !== id) {
      issues.push({
        code: "manualRegion.end.mismatch",
        field: `offset:${markerStart}`,
        message: `Manual region '${open.id}' is closed by mismatched id '${id}'.`,
      });
      open = undefined;
      continue;
    }

    regions.push({
      id,
      content: document.slice(open.contentStart, markerStart),
      markerStart: open.markerStart,
      contentStart: open.contentStart,
      contentEnd: markerStart,
      markerEnd,
    });
    open = undefined;
  }

  if (open !== undefined) {
    issues.push({
      code: "manualRegion.start.unclosed",
      field: `offset:${open.markerStart}`,
      message: `Manual region '${open.id}' has no matching end marker.`,
    });
  }

  return { valid: issues.length === 0, regions, issues };
}

export class ManualRegionValidationError extends Error {
  readonly issues: readonly ValidationIssue[];

  constructor(issues: readonly ValidationIssue[]) {
    super(issues.map((issue) => `${issue.field}: ${issue.message}`).join("\n"));
    this.name = "ManualRegionValidationError";
    this.issues = issues;
  }
}

export class ManualRegionPreservationError extends Error {
  readonly droppedIds: readonly string[];

  constructor(droppedIds: readonly string[]) {
    super(`Generated document would drop manual regions: ${droppedIds.join(", ")}.`);
    this.name = "ManualRegionPreservationError";
    this.droppedIds = droppedIds;
  }
}

export function assertValidManualRegions(document: string): ManualRegion[] {
  const result = parseManualRegions(document);
  if (!result.valid) {
    throw new ManualRegionValidationError(result.issues);
  }
  return result.regions;
}

/**
 * Copies manual content from the current document into the corresponding
 * markers in a newly generated document. By default, dropping an existing
 * manual region is an error rather than silent data loss.
 */
export function preserveManualRegions(
  currentDocument: string,
  generatedDocument: string,
  options: PreserveManualRegionsOptions = {},
): PreserveManualRegionsResult {
  const current = assertValidManualRegions(currentDocument);
  const generated = assertValidManualRegions(generatedDocument);
  const currentById = new Map(current.map((region) => [region.id, region]));
  const generatedIds = new Set(generated.map((region) => region.id));
  const droppedIds = current.filter((region) => !generatedIds.has(region.id)).map((region) => region.id);
  const requireAll = options.requireAllCurrentRegions ?? true;
  if (requireAll && droppedIds.length > 0) {
    throw new ManualRegionPreservationError(droppedIds);
  }

  let content = generatedDocument;
  const preservedIds: string[] = [];
  const addedIds: string[] = [];
  const descending = [...generated].sort((left, right) => right.contentStart - left.contentStart);
  for (const region of descending) {
    const previous = currentById.get(region.id);
    if (previous === undefined) {
      addedIds.push(region.id);
      continue;
    }
    content = `${content.slice(0, region.contentStart)}${previous.content}${content.slice(region.contentEnd)}`;
    preservedIds.push(region.id);
  }

  return {
    content,
    preservedIds: preservedIds.reverse(),
    addedIds: addedIds.reverse(),
    droppedIds,
  };
}
