---
name: outside-in-export
description: Export validated Markdown documentation to optional static offline HTML or locally supported PDF without changing the source of truth.
disable-model-invocation: true
license: MIT
metadata:
  author: outside-in-discovery
  version: "0.1.0"
---

# Export documentation

Read `.outside-in/framework/workflows/_shared.md` and
`.outside-in/framework/workflows/export.md`. Validate Markdown first, then use the
deterministic export command. Markdown remains authoritative.

HTML must be static, offline, responsive and safe for untrusted repository
content. Produce PDF only when a supported local browser is available; report a
clear optional-dependency limitation otherwise.
