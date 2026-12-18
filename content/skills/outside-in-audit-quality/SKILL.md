---
name: outside-in-audit-quality
description: Audit code quality and the complete preserved code-smell catalog with precise locations and contextual refactoring guidance.
disable-model-invocation: true
license: MIT
metadata:
  author: outside-in-discovery
  version: "0.1.0"
---

# Audit code quality

Read `.outside-in/framework/workflows/_shared.md`,
`.outside-in/framework/workflows/audit.md` and the `code_quality`,
`quality_metrics`, `compilation_warnings` and `hotspots` entries in
`.outside-in/framework/auditors/registry.yaml`.

Scan the named smell families systematically. Name each smell, cite its exact
context and explain impact before suggesting a language-appropriate
refactoring. Measured complexity, duplication, coverage or mutation scores must
come from executed tools or existing trusted reports.
