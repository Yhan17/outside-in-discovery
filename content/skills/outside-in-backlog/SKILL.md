---
name: outside-in-backlog
description: Generate an evidence-linked reconstructed product backlog and prioritized technical improvement backlog.
disable-model-invocation: true
license: MIT
metadata:
  author: outside-in-discovery
  version: "0.1.0"
---

# Reconstruct backlog

Read `.outside-in/framework/workflows/_shared.md` and
`.outside-in/framework/workflows/backlog.md`. Derive product stories from the
validated feature catalog and technical items from supported findings.

Use Gherkin examples that match repository behavior. Never invent product
intent, priority or benefit; mark them inferred or request validation. Link
every item to features, findings, evidence and acceptance checks.
