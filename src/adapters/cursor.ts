import { renderSkill } from "./shared.js";
import type { AgentAdapter } from "./types.js";

export const cursorAdapter: AgentAdapter = {
  id: "cursor",
  displayName: "Cursor",
  skillsDirectory: ".cursor/skills",
  invocationPrefix: "/",
  renderSkill(markdown: string, expectedName: string): string {
    return renderSkill(markdown, expectedName, (frontmatter) => ({
      ...frontmatter,
      "disable-model-invocation": true,
    }));
  },
};
