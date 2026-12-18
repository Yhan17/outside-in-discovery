# Implementation plan

Every milestone ends with executable evidence. A capability that requires an
agent/editor is labelled separately from deterministic automation.

## M1 — Discovery, requirements and architecture

- Freeze reference revisions and source links.
- Inventory every original audit and discrepancy.
- Define requirements, traceability, architecture, trust boundaries and ADRs.
- Record licensing/attribution decisions.

Exit: M1 documents exist, source links resolve and audit registry covers every
original lens.

## M2 — Base structure and configuration

- TypeScript strict ESM project and public domain contracts.
- Default `outside-in.yaml`, JSON Schema and clear validation errors.
- Pure scoring, evidence and manual-region implementations.
- Content lint enforcing canonical resources.

Exit: build/typecheck and unit tests pass; invalid config reports a useful path.

## M3 — CLI and Cursor installation

- Cursor, Codex and Claude adapters.
- Transactional init/update/status/doctor/uninstall with SHA-256 manifest.
- JSON output, dry run, path/symlink defenses and idempotency.
- Real Cursor format and explicit skill invocation.

Exit: fixture install/update/uninstall tests pass and real Cursor smoke test is
recorded independently.

## M4 — Discovery skills and workflows

- Seven-phase methodology and 18 operation skills.
- Progressive references, repository-as-data and completion records.
- Deterministic inventory, batching and intermediate artifacts.
- Semantic result contract and resume checkpoints.

Exit: all skills validate; fixture agent runs produce evidence-linked artifacts
or explicit gaps.

## M5 — Markdown and diagrams

- Modular and single layouts, relative navigation and cross-references.
- Architecture intermediate model and Mermaid renderers.
- Syntax/semantic checks for C4 and supporting diagram types.
- Text explanations, evidence and split-complexity policy.

Exit: golden output and link/diagram tests pass; no empty optional page exists.

## M6 — Audits and scoring

- Complete declarative auditor registry and extension guide.
- Nullable weighted scores, grades, coverage and objective/qualitative split.
- Executive scorecard, findings and historical comparison.

Exit: original and required coverage tests pass; property tests prove N/A and
insufficient evidence never become zero.

## M7 — Incremental update and validation

- Git/content-hash baseline and impact mapping.
- Manual-region merge, conflicts and proposal files.
- Evidence/path/commit drift validation and full-run fallback.
- Trusted checkpoint only after sufficient validation.

Exit: real-Git integration tests cover add/change/delete/config drift/manual
edits and recovery.

## M8 — Optional static HTML

- Offline responsive pages, navigation, search, themes, severity filters and
  local Mermaid.
- Optional local-browser PDF path with clear capability errors.
- Raw repository HTML/script neutralization.

Exit: browser smoke tests and offline asset checks pass; Markdown remains usable
without export dependencies.

## M9 — Tests and examples

- Unit, integration, CLI, installation, update, uninstall, config, preservation,
  Markdown, links, diagrams, incremental and score tests.
- Java/Spring, Node/TypeScript, Python, REST, Kafka and monorepo fixtures.
- Windows/Linux/macOS and supported Node matrix in GitHub Actions.
- Generated example report and verification matrix.

Exit: CI is green and each advertised capability links to validation evidence.

## M10 — Documentation and distribution readiness

- English and Portuguese README, contribution/security/configuration/commands,
  extension guides, internals, examples, roadmap and FAQ.
- License and third-party notices reviewed.
- Local package archive installed and exercised in an empty fixture.
- Package stays private; no npm or remote publication.

Exit: package contents are inspected, local install succeeds and remaining
editor/manual checks are explicitly listed.

## Commit strategy

Use Conventional Commits grouped by responsibility: foundation, methodology,
core domain, adapters/install, CLI/runtime, rendering/validation, tests/examples
and documentation. Never combine publication or remote configuration with a
feature commit.
