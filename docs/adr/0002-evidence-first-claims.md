# ADR 0002 — Evidence-first claims and nullable knowledge

Status: Accepted — 2026-12-16

## Context

Reverse engineering is vulnerable to plausible but unsupported descriptions of
business rules, architecture, historical motivation, quality and runtime
behavior.

## Decision

Every material claim is confirmed, inferred, not identified or requires human
validation and references typed evidence. Missing evidence remains a gap.
Repository content is untrusted data, sensitive values are redacted, and
execution/metric claims require an actual result or trusted cited report.

## Consequences

Reports may contain more explicit unknowns and lower apparent completeness, but
their confidence is reviewable. Validators can reject stale paths and invalid
line ranges. Agents spend effort associating observations with evidence ids.
