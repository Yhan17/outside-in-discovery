# ADR 0006 — Git and content-hash incremental state

Status: Accepted — 2026-12-16

## Context

Timestamps are unstable across clones and do not prove content changes.
Reprocessing a large repository on every documentation update is expensive, but
an unreliable baseline can propagate stale claims.

## Decision

Persist repository identity, analyzed commit, configuration digest, file hashes
and artifact/source mappings. Plan updates from content differences and Git
context. Fall back to full analysis for missing/mismatched baselines, config
changes or broad changes. Advance the checkpoint only after validation.

## Consequences

Incremental scope is explainable and reproducible. Renames and semantic impact
still require agent interpretation. State is local/versionable metadata, not a
database, and manual changes generate conflicts/proposals rather than loss.
