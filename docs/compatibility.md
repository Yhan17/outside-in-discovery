# Compatibility

## Runtime platforms

The supported runtime contract is Node.js 22 or newer with ESM. CI is defined
for Ubuntu, Windows, and macOS, with Node 22 and an additional Ubuntu Node 24
job. A configured workflow is not evidence of a passing remote run until the
future GitHub repository executes it.

Filesystem behavior uses Node APIs and Git is spawned without shell
interpolation. Repository-relative path validation is designed to work with
Windows and POSIX separators.

## Agent adapters

| Agent | Mechanism | Current automated scope | Real-agent scope |
|---|---|---|---|
| Cursor | `.cursor/skills/<name>/SKILL.md` | path, frontmatter, render, manifest lifecycle | menu visibility and workflow execution pending smoke test |
| Codex | `.agents/skills/<name>/SKILL.md` | path, frontmatter, render, manifest lifecycle | `$skill` discovery and execution pending smoke test |
| Claude Code | `.claude/skills/<name>/SKILL.md` | path, frontmatter, render, manifest lifecycle | slash discovery and execution pending smoke test |

Cursor receives `disable-model-invocation: true` so each operation behaves as
an explicit slash command. Cursor legacy `.cursor/commands` files are not
installed because mixing both surfaces creates duplicate commands.

Codex custom prompts are not used; current Codex guidance prefers repo-local
Agent Skills. The framework does not modify a user's global `AGENTS.md`, Codex
home, Cursor settings, or Claude configuration.

## Repository types

The scanner is language-independent and recognizes common source extensions,
package/build manifests, CI definitions, infrastructure files, and conventional
entry-point names. Semantic support comes from the agent, so unfamiliar
languages remain analyzable when evidence can be read.

Monorepos are supported at the inventory and configuration level. Service
boundaries found from manifests are candidates, not confirmed C4 containers.

## Diagram engines

| Engine | Source selection | Built-in validation/export |
|---|---|---|
| Mermaid | implemented | basic static checks and offline HTML rendering |
| PlantUML | configurable | requires external local tooling; not bundled |
| Structurizr DSL | configurable | requires external local tooling; not bundled |
| D2 | configurable | requires external local tooling; not bundled |

## Output formats

- Markdown: primary, implemented.
- Static HTML: implemented as an optional projection.
- PDF: implemented through an optional locally installed Chromium-based
  browser; verified locally on Windows, with cross-platform CI still pending.

## Network behavior

Core scanning, installation, Markdown generation, state, validation, and HTML
export are local. Dependency installation needs network access unless a package
store is already available. Dependency freshness or external-source research
requires explicit network access and must record provenance.
