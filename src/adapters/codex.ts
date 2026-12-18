import { renderSkill, withoutCursorOnlyFields } from "./shared.js";
import type { AgentAdapter } from "./types.js";

export const codexAdapter: AgentAdapter = {
  id: "codex",
  displayName: "OpenAI Codex",
  skillsDirectory: ".agents/skills",
  invocationPrefix: "$",
  renderSkill(markdown: string, expectedName: string): string {
    return renderSkill(markdown, expectedName, withoutCursorOnlyFields);
  },
};
