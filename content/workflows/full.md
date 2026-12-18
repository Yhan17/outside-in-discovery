# Full workflow

Use this workflow for `/outside-in-full`. Read `_shared.md`, then execute all
seven phases in `../methodology/outside-in.md` in order.

1. Validate configuration and installation; stop only on unsafe or invalid
   state.
2. Run `discovery.md`, `features.md`, `architecture.md` and `flow.md`.
3. Run every enabled auditor through `audit.md`.
4. Generate documentation through `reporting.md` and diagrams through
   `diagrams.md`.
5. Run `validation.md`; produce optional exports only after Markdown exists.
6. Persist a trusted baseline only when validation establishes the analyzed
   commit, evidence index and generated-file manifest.

Best effort does not mean silent omission: incomplete phases remain visible as
gaps with scope, reason and recovery action.
