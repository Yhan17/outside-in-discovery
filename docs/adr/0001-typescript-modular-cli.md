# ADR 0001 — TypeScript modular CLI

Status: Accepted — 2026-12-16

## Context

Configuration validation, installation, Git diff, hashing, scoring, rendering
and validation are deterministic and should not consume model context. The tool
must work across common developer platforms and be distributable through a
single local package.

## Decision

Use strict TypeScript ESM on Node.js 22+ in one npm package with explicit
`core`, configuration, repository, installation, adapter, rendering and
validation boundaries. Use process argument arrays rather than shell strings.
Keep the package `private` until publication is explicitly authorized.

## Consequences

The first install is simple and shares one version. Pure core contracts remain
portable and can be extracted later. Node is a prerequisite; cross-platform CI
and package-content smoke tests are mandatory.
