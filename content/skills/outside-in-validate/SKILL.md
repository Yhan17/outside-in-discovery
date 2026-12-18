---
name: outside-in-validate
description: Cross-check generated documentation, evidence, links, diagrams and scores against the analyzed repository commit.
disable-model-invocation: true
license: MIT
metadata:
  author: outside-in-discovery
  version: "0.1.0"
---

# Validate discovery artifacts

Read `.outside-in/framework/workflows/_shared.md` and
`.outside-in/framework/workflows/validation.md`. Run deterministic validation,
then recheck material functional, architectural and audit claims against their
evidence at the recorded commit.

Report moved or missing sources, stale documents, broken links, invalid
diagrams, unsupported claims, redaction failures and coverage gaps. Do not hide
limitations or update the trusted baseline on a failed validation.
