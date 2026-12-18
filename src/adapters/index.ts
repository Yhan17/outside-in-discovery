import { claudeAdapter } from "./claude.js";
import { codexAdapter } from "./codex.js";
import { cursorAdapter } from "./cursor.js";
import type { AgentAdapter, AgentId } from "./types.js";

export type { AgentAdapter, AgentId, SkillFrontmatter } from "./types.js";
export { claudeAdapter } from "./claude.js";
export { codexAdapter } from "./codex.js";
export { cursorAdapter } from "./cursor.js";
export { InvalidSkillError, assertSkillName, parseSkill } from "./shared.js";

const ADAPTERS: Readonly<Record<AgentId, AgentAdapter>> = Object.freeze({
  cursor: cursorAdapter,
  codex: codexAdapter,
  claude: claudeAdapter,
});

export function getAgentAdapter(agent: AgentId): AgentAdapter {
  return ADAPTERS[agent];
}

export function listAgentAdapters(): readonly AgentAdapter[] {
  return Object.values(ADAPTERS);
}
