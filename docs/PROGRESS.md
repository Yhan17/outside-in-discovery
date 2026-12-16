# Progress

Last updated: 2026-12-16

| Milestone | Status | Evidence |
|---|---|---|
| M1 — Discovery, requirements and architecture | In progress | Research inventory and planning documents |
| M2 — Base structure and configuration | In progress | TypeScript package, schema and defaults |
| M3 — CLI and Cursor installation | In progress | Adapter and install contract |
| M4 — Discovery skills and workflows | In progress | Canonical skills and progressive references |
| M5 — Markdown and diagrams | Planned | Renderer and validators |
| M6 — Audits and scoring | In progress | Audit registry and scoring domain |
| M7 — Incremental update and validation | Planned | Git state and impact graph |
| M8 — Optional HTML export | Planned | Static offline renderer |
| M9 — Tests and examples | Planned | Automated suites and fixtures |
| M10 — Documentation and distribution readiness | Planned | Open-source documentation and package check |

## Decisions

- TypeScript ESM on Node.js 22+ for deterministic automation.
- Markdown remains the source of truth; HTML is an optional projection.
- Repository-local Agent Skills are the shared interaction primitive.
- Cursor installs `.cursor/skills`; Codex installs `.agents/skills`.
- No direct model API calls, backend, authentication layer or SaaS dependency.
- Files and claims without usable evidence are never scored as zero.
- Package remains private until publication is explicitly authorized.

## Known limitations

- Real Cursor and Codex smoke tests require those editors/CLIs and are tracked
  separately from automated adapter contract tests.
- External dependency freshness cannot be proven offline and must be reported
  as insufficient evidence unless a lockfile/report supplies it.
- PDF export depends on a locally available browser and is optional.
