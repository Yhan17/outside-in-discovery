---
name: outside-in-full
description: Execute the complete seven-phase Outside-In workflow from repository inventory through documentation, audits and validation.
disable-model-invocation: true
license: MIT
metadata:
  author: outside-in-discovery
  version: "0.1.0"
---

# Run full Outside-In discovery

Read `.outside-in/framework/workflows/_shared.md` and
`.outside-in/framework/workflows/full.md`. Execute every enabled phase in order,
persisting checkpoints and keeping incomplete work visible as gaps rather than
silently reducing scope.

For large repositories, partition by application, service, package or domain.
Finish with validation, an evidence coverage summary and a completion record;
advance the incremental baseline only when it is trustworthy.
