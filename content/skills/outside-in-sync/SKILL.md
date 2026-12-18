---
name: outside-in-sync
description: Incrementally update only documentation, diagrams and audits impacted since the last trusted Git baseline.
disable-model-invocation: true
license: MIT
metadata:
  author: outside-in-discovery
  version: "0.1.0"
---

# Synchronize living documentation

Read `.outside-in/framework/workflows/_shared.md` and
`.outside-in/framework/workflows/incremental.md`. Run the deterministic `sync`
planner, inspect its changed files and impacted artifacts, and fall back to a
full run whenever the baseline is missing or untrusted.

Preserve manual regions, write conflicts as proposals and revalidate affected
claims. Advance the checkpoint only after successful validation; timestamps
alone are never a baseline.
