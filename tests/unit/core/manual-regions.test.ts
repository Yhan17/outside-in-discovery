import assert from "node:assert/strict";
import { test } from "node:test";

import {
  ManualRegionPreservationError,
  ManualRegionValidationError,
  assertValidManualRegions,
  parseManualRegions,
  preserveManualRegions,
} from "../../../src/core/manual-regions.js";

const current = `# Overview

<!-- outside-in:manual:start id="team-notes" -->
Keep this carefully written note.
<!-- outside-in:manual:end id="team-notes" -->
`;

test("parses valid, named manual regions", () => {
  const result = parseManualRegions(current);
  assert.equal(result.valid, true);
  assert.equal(result.regions.length, 1);
  assert.equal(result.regions[0]?.id, "team-notes");
  assert.match(result.regions[0]?.content ?? "", /carefully written note/);
});

test("preserves current manual content in newly generated output", () => {
  const generated = `# Updated Overview

<!-- outside-in:manual:start id="team-notes" -->
Generated placeholder.
<!-- outside-in:manual:end id="team-notes" -->

<!-- outside-in:manual:start id="new-region" -->
New placeholder.
<!-- outside-in:manual:end id="new-region" -->
`;

  const result = preserveManualRegions(current, generated);
  assert.match(result.content, /Keep this carefully written note/);
  assert.doesNotMatch(result.content, /Generated placeholder/);
  assert.match(result.content, /New placeholder/);
  assert.deepEqual(result.preservedIds, ["team-notes"]);
  assert.deepEqual(result.addedIds, ["new-region"]);
  assert.deepEqual(result.droppedIds, []);
});

test("blocks generation that would silently drop a manual region", () => {
  assert.throws(
    () => preserveManualRegions(current, "# Generated without the region\n"),
    ManualRegionPreservationError,
  );
});

test("reports malformed and mismatched markers", () => {
  const malformed = `
<!-- outside-in:manual:start id="outer" -->
<!-- outside-in:manual:start id="inner" -->
<!-- outside-in:manual:end id="wrong" -->
`;
  const result = parseManualRegions(malformed);
  assert.equal(result.valid, false);
  assert.ok(result.issues.some((issue) => issue.code === "manualRegion.nested"));
  assert.ok(result.issues.some((issue) => issue.code === "manualRegion.end.mismatch"));
  assert.throws(() => assertValidManualRegions(malformed), ManualRegionValidationError);
});
