# ADR 0003 — Canonical skills with provider adapters

Status: Accepted — 2026-12-16

## Context

Cursor, Codex and Claude use different repository paths and invocation syntax.
Duplicating complete prompts causes drift, while Codex custom prompts are
deprecated and repository-distributed slash commands are not its supported
equivalent.

## Decision

Keep one provider-neutral methodology, workflow set, auditor registry and
template collection. Keep 18 small canonical skill wrappers. Adapters render
only paths and frontmatter: Cursor `.cursor/skills`, Codex `.agents/skills`,
Claude `.claude/skills`. Cursor skills are explicit slash operations; Codex uses
`$skill` or its picker.

## Consequences

Provider behavior is isolated and contract-testable. Shared content must be
installed once under `.outside-in/framework`. Legacy Cursor command wrappers are
opt-in compatibility only and cannot coexist with native skills by default.
