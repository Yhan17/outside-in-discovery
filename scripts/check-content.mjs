import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";

const root = new URL("../", import.meta.url);
const required = [
  "content/methodology/outside-in.md",
  "content/workflows/full.md",
  "content/auditors/registry.yaml",
  "schemas/outside-in.schema.json"
];

for (const relative of required) {
  await readFile(new URL(relative, root), "utf8");
}

const skillRoot = new URL("content/skills/", root);
const skills = (await readdir(skillRoot, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

if (skills.length !== 18) {
  throw new Error(`Expected 18 canonical skills, found ${skills.length}`);
}

for (const skill of skills) {
  const text = await readFile(join(skillRoot.pathname, skill, "SKILL.md"), "utf8");
  if (!text.startsWith("---\n") || !text.includes(`name: ${skill}`)) {
    throw new Error(`Invalid frontmatter for ${skill}`);
  }
}

console.log(`Content validation passed (${skills.length} skills).`);
