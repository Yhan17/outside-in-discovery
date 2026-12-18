import assert from "node:assert/strict";
import { access, mkdtemp, mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { exportStaticHtml } from "../../../src/render/html.js";

describe("static HTML export", () => {
  it("bundles responsive pages and Mermaid without a network dependency", async () => {
    const root = await mkdtemp(join(tmpdir(), "outside-in-html-"));
    const markdown = join(root, "docs");
    const output = join(root, "site");
    await mkdir(markdown, { recursive: true });
    await writeFile(join(markdown, "README.md"), "# Fixture\n\n```mermaid\nflowchart LR\nA --> B\n```\n");
    const result = await exportStaticHtml(markdown, output);
    assert.ok(result.pages.includes("README.html"));
    assert.ok(result.pages.includes("print.html"));
    const html = await readFile(join(output, "README.html"), "utf8");
    assert.match(html, /assets\/mermaid\.min\.js/u);
    assert.doesNotMatch(html, /<script[^>]+https?:/u);
    await access(join(output, "assets", "mermaid.min.js"));
  });
});
