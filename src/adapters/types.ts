export type AgentId = "cursor" | "codex" | "claude";

export interface AgentAdapter {
  readonly id: AgentId;
  readonly displayName: string;
  readonly skillsDirectory: string;
  readonly invocationPrefix: "/" | "$";
  renderSkill(markdown: string, expectedName: string): string;
}

export interface SkillFrontmatter {
  readonly name: string;
  readonly description: string;
  readonly [key: string]: unknown;
}
