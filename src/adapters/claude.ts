import { renderSkill, withoutCursorOnlyFields } from "./shared.js";
import type { AgentAdapter } from "./types.js";

export const claudeAdapter: AgentAdapter = {
  id: "claude",
  displayName: "Claude Code",
  skillsDirectory: ".claude/skills",
  invocationPrefix: "/",
  renderSkill(markdown: string, expectedName: string): string {
    return renderSkill(markdown, expectedName, withoutCursorOnlyFields);
  },
};
