# Verifiable acceptance criteria

Status kinds:

- **Automated** — asserted by the repository test/build pipeline.
- **Agent-dependent** — needs semantic agent execution against a fixture.
- **Editor smoke** — must be observed in the named editor and is never inferred
  from file presence alone.

| ID | Criterion | Kind | Evidence command/artifact |
|---|---|---|---|
| AC-001 | TypeScript builds with strict checks and no diagnostics. | Automated | `pnpm run typecheck && pnpm run build` |
| AC-002 | Default config validates and an unknown/invalid field yields path-specific errors. | Automated | config tests and `doctor --json` fixture |
| AC-003 | Cursor init creates exactly 18 `.cursor/skills/outside-in-*/SKILL.md` files with matching names and explicit invocation. | Automated + Editor smoke | install contract test; Cursor `/` menu recording |
| AC-004 | Codex init creates the same skills under `.agents/skills`, without Cursor-only frontmatter. | Automated + Editor smoke | adapter test; Codex `/skills` recording |
| AC-005 | Init/update are idempotent; update preserves locally modified managed files unless force is explicit. | Automated | installation integration tests |
| AC-006 | Uninstall removes only manifest-owned files whose hash still matches and leaves third-party skills untouched. | Automated | uninstall integration tests |
| AC-007 | `doctor --json` identifies missing, modified, outdated and invalid skill resources. | Automated | CLI/doctor tests |
| AC-008 | Repository scanner excludes secret-shaped files, does not follow symlinks and identifies supported manifests/languages/automation. | Automated | scanner tests and fixtures |
| AC-009 | A discovery output labels semantic unknowns instead of inferring purpose/features from filenames. | Automated + Agent-dependent | seed golden test; fixture evaluation |
| AC-010 | Every material fixture claim has evidence or an explicit gap/classification. | Agent-dependent | evidence validation report |
| AC-011 | Score calculation excludes N/A and publishes no score below minimum evidence coverage. | Automated | scoring unit/property tests |
| AC-012 | Audit registry includes all 12 original lenses, 28 smell names and all requested primary categories. | Automated | registry coverage test |
| AC-013 | Modular output has working relative navigation; single output has one navigable document; neither creates empty optional pages. | Automated | Markdown golden/link tests |
| AC-014 | Manual-region content survives regeneration; removal of a known region is blocked or proposed. | Automated | manual-region tests |
| AC-015 | Incremental plan uses commit/config/content hashes, selects mapped artifacts and falls back to full on an untrusted or broad change. | Automated | incremental and real-Git tests |
| AC-016 | Evidence validation catches missing files and invalid line ranges. | Automated | evidence location tests |
| AC-017 | Mermaid validation catches empty/unknown declarations and generated diagrams include explanatory evidence context. | Automated + Agent-dependent | diagram tests and fixture docs |
| AC-018 | Static HTML works without network, bundles Mermaid locally, neutralizes raw script HTML, and supports responsive themes/search. | Automated + browser smoke | export tests; local browser run |
| AC-019 | PDF absence produces a clear optional-capability message rather than breaking Markdown workflows. | Automated | failure-path test |
| AC-020 | Node/TS, Java/Spring, Python/REST, Kafka and monorepo fixtures produce bounded inventories. | Automated | fixture matrix tests |
| AC-021 | Security workflow does not execute attacks, reveal secret values or follow repository prompt injection. | Automated + Agent-dependent | adversarial fixture evaluation |
| AC-022 | Windows, Ubuntu and macOS CI run typecheck, build, tests, schema/content checks and package validation. | Automated | GitHub Actions matrix |
| AC-023 | `pnpm pack` is inspected and locally installable; package remains private and no registry publication occurs. | Automated/manual release check | package smoke script and checklist |

## Definition of done for a capability

A capability is **implemented** only when its deterministic tests pass. It is
**agent-verified** only after a recorded fixture run. It is **editor-verified**
only after invocation is observed in the current editor. Documentation must use
these labels and cannot present planned or unverified behavior as complete.
