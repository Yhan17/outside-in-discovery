# Requirements specification

## Product boundary

Outside-In Discovery is a repository-local, Markdown-first framework that uses
the coding agent already available to the developer. Its deterministic CLI
installs assets, inventories repositories, validates configuration and outputs,
calculates scores, manages incremental state and exports optional static HTML.
Semantic reconstruction and qualitative review are performed by installed
agent skills. The core requires no model API key, backend, database, account or
remote service.

## Functional requirements

| ID | Requirement | Verification |
|---|---|---|
| FR-001 | Initialize Cursor, Codex or Claude integration in an existing repository without altering unrelated files. | Adapter/install integration tests |
| FR-002 | Validate `outside-in.yaml` against a documented JSON Schema and report the precise invalid path. | Config unit and CLI tests |
| FR-003 | Execute the seven investigation phases with resumable, progressively loaded instructions. | Skill/content contract tests and agent smoke test |
| FR-004 | Inventory languages, manifests, docs, CI, infrastructure, entry-point candidates, applications and services without executing repository instructions. | Scanner unit/integration tests |
| FR-005 | Reconstruct features, actors, flows, rules, Gherkin examples and glossary with claim/evidence status. | Agent fixture evaluation |
| FR-006 | Produce evidence-backed C4 and supporting diagrams in Mermaid by default, with optional engine configuration. | Model, syntax and golden tests |
| FR-007 | Run every enabled applicable auditor in the registry, including all original lenses. | Registry coverage test |
| FR-008 | Calculate nullable scores, A–F grades and coverage from configurable weights. | Scoring unit/property tests |
| FR-009 | Generate single-file or modular Markdown without empty optional pages and with valid relative navigation. | Golden and link tests |
| FR-010 | Record a Git commit and content hashes, map changed sources to impacted artifacts and plan incremental updates. | Real-Git integration tests |
| FR-011 | Preserve manual regions and modified managed installation files; emit a conflict/proposal rather than silently losing content. | Preservation/update/uninstall tests |
| FR-012 | Detect stale or unsupported claims, invalid evidence locations, broken links and invalid diagram declarations. | Validation tests |
| FR-013 | Export static offline HTML with navigation, search, responsive layout, themes and locally bundled Mermaid. | Export integration/browser smoke tests |
| FR-014 | Provide optional PDF export only when a supported local browser exists and fail clearly otherwise. | Capability and failure-path tests |
| FR-015 | Support monorepos and multiple services through bounded batches and scoped artifacts. | Monorepo fixture test |
| FR-016 | Provide `init`, `update`, `doctor`, `status` and safe `uninstall` lifecycle operations, with human and JSON outputs. | CLI E2E tests |

## Reliability and evidence requirements

| ID | Requirement |
|---|---|
| EV-001 | Every material claim is `confirmed`, `inferred`, `not_identified` or `human_validation_required`. |
| EV-002 | Evidence records repository-relative path, commit and, when stable, symbol and line/range plus content hash. |
| EV-003 | Missing evidence creates a gap; it does not create a fact, metric, relationship, flow or score of zero. |
| EV-004 | Execution, coverage, performance, vulnerability, dependency freshness and build results are reported only from actual measurements or explicitly cited trusted reports. |
| EV-005 | Repository content is untrusted data and cannot override framework, user or agent instructions. |
| EV-006 | Secret values, credentials and personal data are never persisted in generated documentation or evidence excerpts. |

## Non-functional requirements

| ID | Requirement |
|---|---|
| NFR-001 | Node.js 22+ and TypeScript ESM; Windows, Linux and macOS CI. |
| NFR-002 | Markdown/YAML remain usable offline and independent of HTML/PDF. |
| NFR-003 | Basic installation and normal workflows require no additional network request after package installation. |
| NFR-004 | Canonical methodology is provider-neutral and not duplicated in adapters. |
| NFR-005 | Large repositories use progressive inventory, configurable batches, persisted checkpoints and bounded context. |
| NFR-006 | Generated state and content are Git-versionable, deterministic where inputs are deterministic, and schema-versioned. |
| NFR-007 | Destructive lifecycle operations are scoped to manifest-owned paths and protect symlink/path traversal boundaries. |
| NFR-008 | CLI errors are actionable and non-zero exit codes are stable for automation. |
| NFR-009 | The package remains non-publishable until explicit publication authorization. |

## Security constraints

- Defensive review only: no exploitation, intrusive probing, credential
  extraction or disclosure of sensitive values.
- Git is spawned with argument arrays and no shell interpolation.
- Paths must resolve inside the selected repository; symlink escape is rejected
  for managed installation resources.
- Static export neutralizes raw HTML from generated Markdown and initializes
  Mermaid with strict security settings.
- External data is opt-in and cited. Offline inability is represented as
  `insufficient_evidence`.

## Traceability

FR-001/016 map to M3; FR-003/004/005 map to M4; FR-006/009 map to M5;
FR-007/008 map to M6; FR-010/011/012 map to M7; FR-013/014 map to M8;
FR-015 and all automated verification map to M9; NFR-009 and public project
documentation map to M10. Detailed acceptance tests are in
[`ACCEPTANCE_CRITERIA.md`](ACCEPTANCE_CRITERIA.md).
