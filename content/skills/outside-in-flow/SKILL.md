---
name: outside-in-flow
description: Trace one named feature end to end across components, state changes, persistence, integrations, tests and failure paths.
disable-model-invocation: true
license: MIT
metadata:
  author: outside-in-discovery
  version: "0.1.0"
---

# Trace a feature flow

Read `.outside-in/framework/workflows/_shared.md` and
`.outside-in/framework/workflows/flow.md`. Use the text following the skill
invocation as the feature selector. If it is absent or ambiguous, ask only for
that selector before continuing.

Trace trigger to observable result, citing every component hop, validation,
mapping, state transition, persistence action, external call, event, side
effect and test. Cover success and failure, and keep sequence diagrams bounded.
