# ADR 0005 — Nullable weighted scoring with coverage

Status: Accepted — 2026-12-16

## Context

Fixed deductions and qualitative letter grades are not reproducible across
repositories. Assigning zero for non-applicability or missing evidence rewards
or punishes the wrong condition.

## Decision

Use configurable positive weights and a deterministic weighted average over
scored applicable criteria. Publish score and A–F grade only after minimum
coverage. Report status, coverage, confidence and formula version. Keep
objective measurements separate from qualitative agent assessments.

## Consequences

Two reports are comparable only when formula/config versions and coverage are
shown. Incomplete categories may intentionally have no score. Supporting
original lenses roll into primary categories to avoid double-counting.
