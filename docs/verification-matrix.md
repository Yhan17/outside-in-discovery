# Verification matrix

This matrix prevents a source file, planned workflow, or configured CI job from
being described as a proven end-to-end capability.

| Capability | Implementation state | Automated evidence | External/manual evidence |
|---|---|---|---|
| Evidence and finding contracts | Implemented | Unit tests present | None required |
| Weighted scoring and grades | Implemented | Unit tests cover N/A, coverage, validation, and missing scores | None required |
| Manual-region preservation | Implemented | Unit tests cover valid and invalid marker behavior | Review generated merge UX |
| Repository inventory | Implemented | Unit test plus Node, Java, Python, Kafka and monorepo fixture matrix | Review additional real monorepos |
| Git/hash incremental plan | Implemented | Unit tests cover full, noop, incremental, and broad-change fallback | Validate on a long-lived repository |
| Config defaults and JSON Schema | Implemented | Typecheck/schema load exercised by CLI tests when run | Review messages with users |
| Cursor adapter | Implemented | Adapter and installation tests present | Real Cursor smoke test pending |
| Codex adapter | Implemented | Adapter and installation tests present | Real Codex smoke test pending |
| Claude Code adapter | Implemented | Adapter and installation tests present | Real Claude Code smoke test pending |
| Safe update/uninstall | Implemented | Manifest/hash lifecycle tests present | Review conflict messaging |
| Markdown seed generation | Implemented | Renderer test present | Review navigation and usefulness |
| Mermaid syntax validation | Implemented | Mermaid parser tests cover valid, invalid, and empty blocks | Browser rendering and visual review remain separate checks |
| Static HTML | Implemented | Offline asset and CLI lifecycle tests pass | Browser accessibility and responsive review pending |
| PDF export | Implemented, optional | HTML/PDF path compiles; missing-browser path is explicit | Windows Chrome headless export verified; Linux/macOS pending |
| Full semantic discovery | Agent-dependent | Skill/content validation only | Real-agent execution pending |
| Audit interpretation | Agent-dependent | Registry/content validation only | Domain reviewer validation pending |
| Structured audit ingest/report | Implemented | Evidence/reference rejection and scorecard integration test pass | Agent-authored result smoke test pending |
| Local package artifact | Implemented and verified | `pnpm pack` excludes tests; clean tarball install executes `version`, and extracted artifact executes `init`/`doctor` | None required |
| Public package installation from npm | Not available | Package remains private | Publication requires explicit authorization |
| GitHub Actions CI | Configured | Workflow file reviewed locally | No remote run until repository publication |

Update this table only with reproducible evidence. A pending manual check is not
a failed automated feature, and an automated contract test is not proof of an
editor's UI behavior.
