import { parse, stringify } from "yaml";

import type { SkillFrontmatter } from "./types.js";

const FRONTMATTER_PATTERN = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/u;
const SKILL_NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;

export class InvalidSkillError extends Error {
  readonly code = "INVALID_SKILL";

  constructor(message: string) {
    super(message);
    this.name = "InvalidSkillError";
  }
}

interface ParsedSkill {
  readonly frontmatter: Record<string, unknown>;
  readonly body: string;
}

export function assertSkillName(name: string): void {
  if (name.length > 64 || !SKILL_NAME_PATTERN.test(name)) {
    throw new InvalidSkillError(
      `Invalid skill name "${name}". Use at most 64 lowercase letters, numbers, and hyphens.`,
    );
  }
}

export function parseSkill(markdown: string, expectedName: string): ParsedSkill {
  assertSkillName(expectedName);
  const match = FRONTMATTER_PATTERN.exec(markdown);
  if (match === null) {
    throw new InvalidSkillError(
      `Skill "${expectedName}" must start with a YAML frontmatter block.`,
    );
  }

  const yamlSource = match[1];
  const body = match[2];
  if (yamlSource === undefined || body === undefined) {
    throw new InvalidSkillError(`Skill "${expectedName}" has malformed frontmatter.`);
  }

  let parsed: unknown;
  try {
    parsed = parse(yamlSource);
  } catch (error: unknown) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new InvalidSkillError(`Skill "${expectedName}" has invalid YAML: ${reason}`);
  }

  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new InvalidSkillError(`Skill "${expectedName}" frontmatter must be a mapping.`);
  }

  const frontmatter = parsed as Record<string, unknown>;
  if (frontmatter.name !== expectedName) {
    throw new InvalidSkillError(
      `Skill frontmatter name must be "${expectedName}", received "${String(frontmatter.name)}".`,
    );
  }
  if (typeof frontmatter.description !== "string" || frontmatter.description.trim() === "") {
    throw new InvalidSkillError(`Skill "${expectedName}" must provide a non-empty description.`);
  }
  if (body.trim() === "") {
    throw new InvalidSkillError(`Skill "${expectedName}" must provide instructions after frontmatter.`);
  }

  return { frontmatter, body };
}

export function renderSkill(
  markdown: string,
  expectedName: string,
  transform: (frontmatter: Record<string, unknown>) => Record<string, unknown>,
): string {
  const parsed = parseSkill(markdown, expectedName);
  const transformed = transform({ ...parsed.frontmatter });
  const checked = transformed as Partial<SkillFrontmatter>;
  if (checked.name !== expectedName || typeof checked.description !== "string") {
    throw new InvalidSkillError(
      `Adapter produced invalid frontmatter for skill "${expectedName}".`,
    );
  }

  const renderedFrontmatter = stringify(transformed, { lineWidth: 0 }).trimEnd();
  return `---\n${renderedFrontmatter}\n---\n${parsed.body}`;
}

export function withoutCursorOnlyFields(
  frontmatter: Record<string, unknown>,
): Record<string, unknown> {
  const result = { ...frontmatter };
  delete result["disable-model-invocation"];
  delete result.icon;
  delete result.color;
  delete result.paths;
  return result;
}
