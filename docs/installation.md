# Installation

Outside-In Discovery is not published to npm. Install and test the current
pre-release from this source checkout only.

## Requirements

- Node.js 22 or newer.
- pnpm 11.
- Git for commit-aware incremental analysis.
- Cursor, Codex, or Claude Code only when running semantic workflows.

No separate model API key, service account, backend, or database is required.

## Build the CLI

```bash
git clone <repository-url>
cd outside-in-discovery
pnpm install
pnpm validate
pnpm build
```

The destination GitHub URL is intentionally not documented yet because no
remote repository has been authorized or published.

## Initialize a target repository

Invoke the built CLI with an explicit target root:

```bash
node /path/to/outside-in-discovery/dist/src/cli.js init \
  --root /path/to/target-repository \
  --agent cursor
```

Supported agent values:

| Value | Destination |
|---|---|
| `cursor` | `.cursor/skills/outside-in-*/` |
| `codex` | `.agents/skills/outside-in-*/` |
| `claude` | `.claude/skills/outside-in-*/` |

`init` creates `outside-in.yaml` when it is missing and records managed files
in `.outside-in/installation-manifest.json`. It does not edit global editor
configuration.

Use `--dry-run` to inspect the plan without writing:

```bash
node dist/src/cli.js init --root ../target --agent cursor --dry-run --json
```

## Verify the installation

```bash
node dist/src/cli.js doctor --root ../target --agent cursor
node dist/src/cli.js status --root ../target --agent cursor --json
```

After installing new skills, restart or reload the editor session if the skill
menu does not refresh. Invoke `/outside-in-full` in Cursor or Claude Code and
`$outside-in-full` in Codex. Menu discovery remains an editor-version-specific
smoke test; `doctor` validates the files and frontmatter, not the editor UI.

## Generate the deterministic baseline

```bash
node dist/src/cli.js discover --root ../target
```

This writes local state under `.outside-in/` and Markdown under the configured
output directory. It does not execute build, test, or application commands and
does not claim semantic understanding.

## Update

```bash
node dist/src/cli.js update --root ../target --agent cursor
```

Files that still match their recorded SHA-256 are updated. Locally modified
files are preserved and reported as a partial result. `--force` explicitly
authorizes replacement; review the reported paths before using it.

## Uninstall

```bash
node dist/src/cli.js uninstall --root ../target --agent cursor --dry-run
node dist/src/cli.js uninstall --root ../target --agent cursor
```

Only files owned by that adapter and still matching the recorded hash are
removed. Modified files remain in place and ownership is released. Generated
documentation, `outside-in.yaml`, and user data are not removed by agent
uninstall.

## Monorepos

Initialize the repository root for shared workflows. If a service needs an
independent configuration and output, run the CLI with that service directory
as `--root`. Each root gets its own manifest and analysis state. Nested editor
skill discovery varies by agent and should be smoke-tested in the chosen
workspace layout.

## Future package command

The intended public UX is `npx outside-in-discovery init`, but it must not be
used or documented as available until a package is explicitly authorized and
published. The provisional registry name check does not reserve the name.
