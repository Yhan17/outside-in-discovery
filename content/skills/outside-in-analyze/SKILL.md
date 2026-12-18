---
name: outside-in-analyze
description: Perform a progressive technical analysis of repository structure, dependencies, implementation boundaries and high-risk areas.
disable-model-invocation: true
license: MIT
metadata:
  author: outside-in-discovery
  version: "0.1.0"
---

# Analyze implementation

Read `.outside-in/framework/workflows/_shared.md` and
`.outside-in/framework/workflows/analysis.md`. Use the current inventory and
configured depth to partition the repository before opening implementation
details. Correlate structure with manifests, tests, history and runtime entry
points.

Separate deterministic observations, qualitative analysis and measurements.
Do not claim build, coverage, performance, freshness or correctness without an
actual result or trusted report.
