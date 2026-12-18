---
name: outside-in-audit
description: Run all enabled and applicable repository audits with transparent criteria, nullable scores, coverage and evidence.
disable-model-invocation: true
license: MIT
metadata:
  author: outside-in-discovery
  version: "0.1.0"
---

# Run enabled audits

Read `.outside-in/framework/workflows/_shared.md`,
`.outside-in/framework/workflows/audit.md` and
`.outside-in/framework/auditors/registry.yaml`. Evaluate every enabled applicable
auditor, including the original Outside-In lenses.

Keep objective metrics separate from qualitative judgments. Never turn not
applicable, not identified or insufficient evidence into zero. Report criteria,
weights, evidence, strengths, findings, impact, recommendation, priority,
effort, confidence, score coverage and formula version.
