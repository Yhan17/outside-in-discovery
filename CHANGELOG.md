# Changelog

All notable changes will be documented in this file. The project follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and intends to use
Semantic Versioning after the first public release.

## [Unreleased]

### Added

- Evidence, finding, scoring, architecture, state, and installation contracts.
- Schema-validated `outside-in.yaml` defaults.
- Cursor, Codex, and Claude Code skill adapters.
- Manifest-aware init, update, doctor, status, and uninstall operations.
- Deterministic repository inventory and incremental planning.
- Markdown seed generation, documentation validation, and static HTML export.
- Real Mermaid syntax parsing and exclusion of generated Markdown/HTML
  projections from subsequent repository inventories.
- Structured audit ingestion, scorecard history, and optional browser-backed
  PDF export.
- Canonical seven-phase methodology, audit registry, workflows, and templates.
- Controlled Node, Java, Python, Kafka and monorepo fixtures with unit,
  integration and CLI lifecycle suites.

### Known limitations

- No package has been published to npm.
- Real editor smoke tests are pending.
- Mermaid syntax is parsed before export; browser-level visual, responsive and
  accessibility review remains pending.
