# ADR 0007 — Reference and license boundaries

Status: Accepted — 2026-12-16

## Context

Outside-In Code Review and Spec Kit are MIT. C4 reference materials are CC BY
4.0, arc42 is CC BY-SA 4.0, and the referenced smell catalog declares CC BY-SA
4.0. Copying reference templates or descriptions can impose attribution and
share-alike duties on derivative material.

## Decision

Implement original code, data models, workflow wording and templates. Retain
links and attribution in `THIRD_PARTY_NOTICES.md`. Use C4/arc42 concepts as
coverage models without bundling their example/template text. Retain standard
smell names but express review criteria in original wording. Preserve upstream
license notices if substantial code is ever incorporated.

## Consequences

The main framework can use MIT while reference provenance remains visible.
Any future derived template or copied substantial portion needs a separate
license review and, where applicable, isolated CC BY-SA distribution.
