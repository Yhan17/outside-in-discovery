import assert from "node:assert/strict";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { validateMermaidBlocks, validateRelativeLinks } from "../../../src/validation/docs.js";

describe("documentation validation", () => {
  it("finds broken relative links without rejecting valid anchors", async () => {
    const root = await mkdtemp(join(tmpdir(), "outside-in-links-"));
    await writeFile(join(root, "README.md"), "[missing](missing.md) [anchor](#ok)\n");
    const issues = await validateRelativeLinks(root);
    assert.equal(issues.length, 1);
    assert.equal(issues[0]?.code, "BROKEN_LINK");
  });

  it("accepts supported Mermaid declarations and rejects an empty block", async () => {
    const root = await mkdtemp(join(tmpdir(), "outside-in-mermaid-"));
    await writeFile(join(root, "diagram.md"), "```mermaid\nsequenceDiagram\nA->>B: evidence\n```\n\n```mermaid\n\n```\n");
    const issues = await validateMermaidBlocks(root);
    assert.equal(issues.length, 1);
    assert.equal(issues[0]?.code, "EMPTY_MERMAID");
  });

  it("uses the Mermaid parser to reject invalid diagram syntax", async () => {
    const root = await mkdtemp(join(tmpdir(), "outside-in-mermaid-invalid-"));
    await writeFile(join(root, "diagram.md"), "```mermaid\nflowchart LR\nA --> |unclosed[B\n```\n");
    const issues = await validateMermaidBlocks(root);
    assert.equal(issues.length, 1);
    assert.equal(issues[0]?.code, "INVALID_MERMAID_SYNTAX");
  });
});
