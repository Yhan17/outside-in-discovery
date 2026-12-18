---
name: outside-in-onboarding
description: Create a verified developer onboarding path from repository prerequisites, build, test, run and contribution evidence.
disable-model-invocation: true
license: MIT
metadata:
  author: outside-in-discovery
  version: "0.1.0"
---

# Generate onboarding documentation

Read `.outside-in/framework/workflows/_shared.md` and
`.outside-in/framework/workflows/onboarding.md`. Reconcile existing documentation
with manifests, automation and actual command results.

Do not report a command as working unless it was executed successfully in the
current environment or a trusted CI result proves it. Record prerequisites,
environment limitations, expected outputs, common errors and contribution
checks without exposing secrets.
