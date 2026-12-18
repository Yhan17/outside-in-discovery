# Command reference

Outside-In Discovery has two command surfaces:

1. terminal commands for deterministic, local operations; and
2. editor skills for semantic investigation by the user's existing agent.

They are intentionally separate. Typing `/outside-in-discover` in a shell is
not supported, and running `discover` in the shell does not perform semantic
feature reconstruction.

## Common terminal options

| Option | Meaning |
|---|---|
| `--root <path>` | Target repository; defaults to the current directory. |
| `--agent cursor\|codex\|claude` | Adapter; defaults to Cursor. |
| `--config <path>` | Config filename; defaults to `outside-in.yaml`. |
| `--dry-run` | Calculate actions without applying writes. |
| `--force` | Explicitly replace or remove conflicting managed files. |
| `--json` | Emit structured output for CI or scripts. |
| `--overwrite` | Regenerate deterministic seed docs on `discover`. |
| `--output <path>` | Destination for HTML export. |

## Lifecycle commands

### `init`

Creates the default configuration if missing, renders canonical skills for the
chosen adapter, and records hashes in `.outside-in/installation-manifest.json`.
Conflicting unowned files are preserved unless forced.

### `update`

Compares installed, recorded, and current canonical hashes. It updates only
unmodified managed files, removes obsolete unmodified files, and reports local
conflicts as partial.

### `doctor`

Validates config, target root, canonical skill content, manifest, missing
files, local modifications, and version drift. It does not launch the editor.

### `status`

Reports `current`, `modified`, `missing`, `outdated`, `stale`, `unmanaged`, or
`not-installed` for each expected file.

### `uninstall`

Removes files owned by the selected adapter when their current hashes still
match the manifest. Other adapters, modified files, generated docs, and user
configuration remain untouched.

## Discovery commands

### `discover`

Scans repository metadata without executing repository code. It writes:

- `.outside-in/inventory.json`;
- `.outside-in/analysis-state.json`; and
- seed Markdown in `output.directory`.

The result contains confirmed inventory signals and explicit gaps. It does not
invent application behavior.

### `sync`

Compares content hashes with the prior baseline and writes an incremental plan
plus a pending inventory. Modes are `noop`, `incremental`, or `full`. A broad
change, changed configuration, missing baseline, or repository mismatch falls
back to full analysis.

Exit code `3` means analysis work is planned; it is not a process failure.

### `checkpoint`

Records the current inventory as the completed baseline. Run it only after the
corresponding documentation update has been reviewed, otherwise later changes
may be hidden from the incremental plan.

### `validate`

Checks configuration, installation health, relative links, supported Mermaid
declarations, empty diagrams, and basic C4 delimiter structure. Browser-level
rendering and semantic architecture validation are separate concerns.

### `report`

Reads structured JSON results from `.outside-in/results/audits/`, validates
evidence records and references, calculates scores with the configured
coverage threshold and grade bands, and writes category reports plus
`audits/scorecard.md`. A timestamped local snapshot supports comparison with
the previous audit.

### `export`

Converts all Markdown under the configured output directory into a static HTML
site. It bundles local Mermaid, CSS, and JavaScript; raw Markdown HTML is
escaped. Add `--pdf` (or set `output.pdf: true`) to print the combined offline
report with a locally installed Chromium-based browser. Missing browser support
is reported as an optional-capability error and does not affect Markdown.

## Exit codes

| Code | Meaning |
|---:|---|
| 0 | Completed successfully or `sync` found no changes. |
| 1 | Usage or unexpected runtime error. |
| 2 | Invalid config, unhealthy installation, validation failure, or partial managed-file operation. |
| 3 | `sync` created an incremental or full analysis plan. |

## Agent skills

The installed editor surface contains the following canonical operations:

| Skill | Purpose |
|---|---|
| `outside-in-init` | Guide initial configuration and deterministic setup. |
| `outside-in-discover` | Perform full outside-in discovery. |
| `outside-in-analyze` | Deep technical analysis. |
| `outside-in-architecture` | Architecture documentation and evidence-backed C4. |
| `outside-in-features` | Feature, actor, use-case, and business-rule catalog. |
| `outside-in-flow` | Trace a selected feature end to end. |
| `outside-in-diagrams` | Generate or update supported diagrams. |
| `outside-in-audit` | Run enabled audit categories. |
| `outside-in-audit-quality` | Focus code-quality review. |
| `outside-in-audit-architecture` | Focus architecture review. |
| `outside-in-audit-security` | Defensive security review only. |
| `outside-in-backlog` | Reconstruct stories, Gherkin, and technical backlog. |
| `outside-in-onboarding` | Produce evidence-backed onboarding guidance. |
| `outside-in-sync` | Apply the deterministic incremental plan. |
| `outside-in-validate` | Cross-check docs and evidence against source. |
| `outside-in-report` | Consolidate results and scorecards. |
| `outside-in-export` | Guide optional export. |
| `outside-in-full` | Run the seven phases with checkpoints. |

Cursor and Claude use `/outside-in-*`. Codex uses `$outside-in-*` or its skill
picker. Exact editor presentation is not asserted until smoke-tested.
