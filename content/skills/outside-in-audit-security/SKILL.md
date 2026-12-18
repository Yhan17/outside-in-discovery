---
name: outside-in-audit-security
description: Perform a defensive, non-invasive review of secure development, configuration, data protection, authorization and CI controls.
disable-model-invocation: true
license: MIT
metadata:
  author: outside-in-discovery
  version: "0.1.0"
---

# Audit defensive security

Read `.outside-in/framework/workflows/_shared.md`,
`.outside-in/framework/workflows/audit.md` and the `security` entry in
`.outside-in/framework/auditors/registry.yaml`.

Review source, configuration and existing defensive reports only. Do not
exploit, probe, extract credentials, reveal secret values or run invasive
tests. Redact sensitive evidence; distinguish confirmed controls, potential
risks and validation gaps.
