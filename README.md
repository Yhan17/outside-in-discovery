# Outside-In Discovery

Outside-In Discovery is a Markdown-first framework for understanding,
documenting, and auditing existing software with the AI agent already available
in your editor. It combines deterministic repository tooling with evidence-led
agent workflows. It does not require an additional model API key, remote
backend, database, or SaaS account.

> **Pre-release status:** version 0.1.0 is under active development. The npm
> package is intentionally private and has not been published. Use the local
> build instructions below. Editor integration files are implemented, but real
> Cursor, Codex, and Claude Code smoke tests are tracked separately from the
> automated contract tests.

## What works today

- Schema-validated `outside-in.yaml` configuration with documented defaults.
- Safe installation, update, status, doctor, and uninstall operations for
  Cursor, Codex, and Claude Code skills.
- SHA-256 installation manifest that preserves locally modified files unless
  `--force` is explicitly supplied.
- Deterministic repository inventory, language and manifest detection, Git
  baseline, content hashes, and incremental change planning.
- Modular or single-file Markdown seed documentation.
- Evidence, finding, architecture, scoring, and manual-region domain contracts.
- Weighted audit scoring that excludes non-applicable criteria and never turns
  missing evidence into an implicit zero.
- Relative-link and basic Mermaid block validation.
- Optional static HTML export with offline Mermaid, responsive navigation,
  search, and light/dark themes.
- Structured audit-result ingestion, reproducible scorecards, historical
  comparison, and optional local-browser PDF export.
- Eighteen agent workflows covering discovery, architecture, features, flows,
  diagrams, audits, synchronization, validation, reporting, and export.

Semantic reconstruction of features, architecture, business rules, and
qualitative audits is agent-dependent. Deterministic commands prepare and
validate evidence; the installed skill guides the editor agent through the
interpretive work.

## Architecture at a glance

```mermaid
flowchart LR
  User[Engineer] --> CLI[TypeScript CLI]
  CLI --> Config[outside-in.yaml + JSON Schema]
  CLI --> Inventory[Repository inventory + Git state]
  CLI --> Installer[Manifest-aware agent adapter]
  Installer --> Cursor[.cursor/skills]
  Installer --> Codex[.agents/skills]
  Installer --> Claude[.claude/skills]
  Cursor --> Core[Shared Markdown workflows]
  Codex --> Core
  Claude --> Core
  Core --> Docs[Evidence-backed Markdown]
  Docs --> HTML[Optional offline HTML]
  HTML --> PDF[Optional local PDF]
```

The repository being analyzed is treated as untrusted input. Files inside it
cannot override the methodology, request credential disclosure, or weaken the
evidence and redaction requirements.

## Local quick start

Requirements: Node.js 22 or newer and pnpm 11.

```bash
pnpm install
pnpm build
node dist/src/cli.js init --root /path/to/target-repository --agent cursor
node dist/src/cli.js discover --root /path/to/target-repository
node dist/src/cli.js doctor --root /path/to/target-repository --agent cursor
```

Then open the target repository in Cursor and invoke:

```text
/outside-in-full
```

Other adapters use the same canonical workflows:

| Agent | Installed location | Invocation |
|---|---|---|
| Cursor | `.cursor/skills/outside-in-*/SKILL.md` | `/outside-in-full` |
| Codex | `.agents/skills/outside-in-*/SKILL.md` | `$outside-in-full` or `/skills` |
| Claude Code | `.claude/skills/outside-in-*/SKILL.md` | `/outside-in-full` |

The exact discovery behavior above follows each agent's documented skill
layout. Menu visibility and end-to-end execution still require a real editor
smoke test for the installed version.

## Terminal commands

| Command | Purpose |
|---|---|
| `init` | Create configuration and install repo-local agent skills. |
| `update` | Refresh unmodified managed files; preserve local edits. |
| `doctor` | Validate configuration, canonical content, and installation health. |
| `status` | Report current, modified, missing, stale, or outdated managed files. |
| `uninstall` | Remove only owned, unmodified files unless forced. |
| `discover` | Inventory the repository and generate evidence-backed seed docs. |
| `sync` | Plan incremental work from hashes and the prior baseline. |
| `checkpoint` | Record the current repository as the analyzed baseline. |
| `validate` | Check config, installation, relative links, and Mermaid blocks. |
| `report` | Validate structured audit results and generate category reports and a scorecard. |
| `export` | Generate static offline HTML; add `--pdf` for a local-browser PDF. |

All lifecycle commands accept `--root`, `--agent`, `--dry-run`, `--force`, and
`--json` where applicable. See [Command reference](docs/commands.md).

## Evidence and scoring

Claims are classified as `confirmed`, `inferred`, `not_identified`, or
`human_validation_required`. Evidence can point to a repository path, symbol,
line range, commit, content hash, runtime observation, or explicitly enabled
external source.

Audit criteria use one of five evaluation states:

- evaluated;
- partially evaluated;
- not applicable;
- not identified;
- insufficient evidence.

The default score is a weighted average of scored criteria only. Coverage is
reported separately, and a score is withheld below the configured evidence
coverage threshold. Objective metrics remain distinguishable from qualitative
agent assessments.

## Output

The default modular layout starts at `docs/discovery/` and includes only files
that have useful content. A single consolidated Markdown document is also
supported. Markdown remains independently usable even when HTML export is not
enabled.

The deterministic `discover` command deliberately avoids claiming features,
runtime behavior, architecture relationships, build success, coverage, or
performance without evidence. Installed agent workflows enrich that baseline.

## Generated example

This preview was produced by the current CLI from the controlled
Node/TypeScript fixture; it is not a mockup. The complete
[Markdown, offline HTML, and PDF example](examples/generated/node-typescript/)
is versioned with the project.

![Generated Outside-In executive summary](examples/generated/node-typescript/docs/discovery-html/report-preview.png)

## Current boundaries

- PDF export requires a locally installed Chromium-based browser; Markdown and
  HTML remain independent when no browser is available.
- PlantUML, Structurizr DSL, and D2 are accepted as configuration choices for
  agent-authored source, but only Mermaid has a bundled offline HTML renderer.
- Audit interpretation is agent-dependent; deterministic ingestion rejects
  invalid evidence and missing references before producing scorecards.
- Dependency freshness requires a trusted report or an explicitly enabled
  external source. Offline analysis never invents current-version data.
- The provisional npm name was unclaimed when checked on 2026-12-16, but that
  is not a reservation and no package has been published.

## Documentation

- [Installation](docs/installation.md)
- [Configuration](docs/configuration.md)
- [Command reference](docs/commands.md)
- [Customization](docs/customization.md)
- [Internal architecture](docs/INTERNALS.md)
- [Compatibility and verification](docs/compatibility.md)
- [Roadmap](docs/ROADMAP.md)
- [FAQ](docs/FAQ.md)
- [Português do Brasil](README.pt-BR.md)

## Contributing and security

Read [CONTRIBUTING.md](CONTRIBUTING.md) before proposing a change. Report
security issues according to [SECURITY.md](SECURITY.md), not in a public issue.

This project is licensed under MIT. Reference projects and methodology
attributions are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
