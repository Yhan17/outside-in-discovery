---
name: outside-in-init
description: Initialize or repair Outside-In Discovery in the current repository using the checked-in configuration and safe installer.
disable-model-invocation: true
license: MIT
metadata:
  author: outside-in-discovery
  version: "0.1.0"
---

# Initialize Outside-In Discovery

Read `.outside-in/framework/workflows/_shared.md` and
`.outside-in/framework/workflows/installation.md`. If those files are absent,
instruct the user to run `npx outside-in-discovery init --agent cursor` (or the
matching agent) and stop.

Use the deterministic CLI for filesystem changes. Detect an existing
`outside-in.yaml`, explain any conflicts, and never overwrite modified managed
files without explicit `--force`. Finish with `doctor` and report the exact
installed invocation syntax for the active agent.
