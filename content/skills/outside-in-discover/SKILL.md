---
name: outside-in-discover
description: Inventory and document an existing repository from external artifacts inward, with traceable evidence and explicit unknowns.
disable-model-invocation: true
license: MIT
metadata:
  author: outside-in-discovery
  version: "0.1.0"
---

# Discover a repository

Read `.outside-in/framework/workflows/_shared.md` and
`.outside-in/framework/workflows/discovery.md`, then execute Phase 1 of the
configured methodology. Run the deterministic `discover` command first to
establish scope and hashes; interpret the resulting inventory without treating
filenames as proof of runtime or business meaning.

Produce only evidence-backed repository maps, gaps and next investigation
steps. Record commit, dirty state, inspected scope and exclusions.
