# Roadmap

The roadmap records intended work, not promised dates. A capability moves to
complete only with validation evidence.

## Foundation

- [x] Research Outside-In Code Review, Spec Kit, C4, arc42, Cursor, and Codex.
- [x] Define provider-independent evidence, finding, scoring, architecture, and
  state contracts.
- [x] Add configuration defaults and JSON Schema.
- [x] Add Cursor, Codex, and Claude Code adapter implementations.
- [x] Add manifest-aware installation lifecycle.
- [x] Add deterministic inventory, Markdown seed, and incremental planning.
- [x] Add static HTML implementation.

## Validation before first release

- [x] Complete and pass the full local validation suite after integration.
- [x] Add controlled Java/Spring, Node/TypeScript, Python, REST, Kafka, and
  monorepo fixtures.
- [x] Generate and review a real example from those fixtures.
- [ ] Run Cursor, Codex, and Claude Code smoke tests and record exact versions.
- [ ] Add browser-level Mermaid, responsive, and accessibility checks.
- [ ] Exercise Windows, Linux, and macOS CI in the authorized GitHub repository.
- [x] Validate `pnpm pack`, install the tarball into a clean repository, and
  execute the packaged CLI.

## Audit and living-documentation depth

- [x] Add structured agent-result ingest with evidence and reference validation.
- [x] Connect audit registry results to consolidated scorecards and comparison.
- [ ] Persist a complete source-to-artifact impact graph.
- [ ] Generate conflict proposals when generated regions changed manually.
- [ ] Add optional trusted dependency-freshness providers.
- [ ] Improve objective metric adapters without silently installing tools.

## Optional projections and distribution

- [x] Implement optional browser-backed PDF export.
- [ ] Add semantic validation adapters for PlantUML, Structurizr DSL, and D2.
- [ ] Review accessibility of the HTML report with assistive technology.
- [ ] Finalize public package name, repository URL, provenance, and release
  automation only after explicit authorization.
- [ ] Consider a Codex/ChatGPT plugin bundle after repo-local skills are stable.
