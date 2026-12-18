# ADR 0004 — Markdown as source of truth

Status: Accepted — 2026-12-16

## Context

Documentation must work in Git, offline and without an export stack. The
reference project is HTML-first, which makes textual review and incremental
merges harder.

## Decision

Markdown with embedded Mermaid is authoritative. Support single and modular
layouts with relative navigation. HTML and PDF are optional static projections
produced only after validation. Generated/manual region markers protect human
content.

## Consequences

Teams can use the framework without HTML/PDF dependencies. Exporters must not
introduce semantic content. Advanced visual interaction is limited by the
static/offline constraint, and raw HTML must be neutralized for safety.
