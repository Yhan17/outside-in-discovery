# Internal architecture

Outside-In Discovery is a modular TypeScript application distributed as one
CLI package during the pre-release phase. Boundaries are directory-level today
and can become separate packages without changing the domain contracts.

## Layers

| Area | Responsibility |
|---|---|
| `src/core` | Provider-independent evidence, findings, scoring, architecture, state, installation, and manual-region types. |
| `src/config` | Defaults, YAML parsing, deep merge, JSON Schema validation, safe output resolution. |
| `src/repository` | Filesystem inventory and shell-free Git queries. |
| `src/incremental` | Baseline persistence, content-hash diff, and affected-artifact planning. |
| `src/adapters` | Agent-specific paths, invocation prefix, and frontmatter transformation. |
| `src/install` | Transactional manifest lifecycle and drift diagnostics. |
| `src/render` | Markdown seed generation and optional static HTML projection. |
| `src/validation` | Relative links, Mermaid blocks, and evidence-location checks. |
| `content` | Canonical methodology, auditors, workflows, templates, skills, and defaults. |
| `schemas` | Public configuration contract. |

## Deterministic and agent boundaries

```mermaid
sequenceDiagram
  actor Engineer
  participant CLI
  participant Repository
  participant Agent
  participant Docs

  Engineer->>CLI: discover
  CLI->>Repository: inventory paths, hashes, Git commit
  CLI->>Docs: write confirmed seed and explicit gaps
  Engineer->>Agent: invoke outside-in workflow
  Agent->>Repository: read scoped source as untrusted data
  Agent->>Docs: add claims with evidence and confidence
  Engineer->>CLI: validate / checkpoint / export
  CLI->>Docs: verify links, diagrams, state and projection
```

The CLI selects and validates data. The agent interprets purpose, domain,
features, architecture, flows, and qualitative quality. The agent does not
become the authority for hashes, scores, path safety, or installation state.

## Evidence model

An evidence record carries a stable id, kind, claim, claim status, source
location, confidence, provenance, redaction flag, and observation time. Source
locations can include a path, commit, symbol, line range, content hash, or
explicit URL.

Validation rejects path traversal, invalid line ranges, missing evidence for a
confirmed claim, secret-shaped claims, and invalid confidence values. Evidence
confidence is not a quality score.

## Scoring

For scorable criteria:

```text
score = Σ(criterion score × criterion weight) / Σ(scored criterion weight)
coverage = Σ(scored criterion weight) / Σ(applicable criterion weight)
```

Not-applicable criteria are excluded from applicable weight. Relevant but
unidentified or insufficient criteria reduce coverage; they never add zero to
the numerator. The score and A–F grade are withheld below the configured
coverage threshold.

## Installation transaction

Canonical `content/skills/<name>/SKILL.md` files are rendered through one of
three adapters. The installer compares:

1. canonical current hash;
2. recorded installation hash; and
3. target repository file hash.

This distinguishes safe updates from local modifications. Writes and removals
are journaled and rolled back on error. Manifest paths are normalized,
repository-relative, and checked against traversal and symlink boundaries.

## Incremental model

The baseline records repository identity, commit, config digest, file hashes,
evidence ids, and artifact source mappings. A changed config, repository
mismatch, missing baseline, incompatible schema, or broad content change causes
a full-analysis plan. Timestamps are metadata only; hashes and Git identity are
the decision inputs.

`sync` writes a pending plan but does not silently advance the baseline.
`checkpoint` is the explicit completion step.

## Markdown and projections

Markdown is authoritative. HTML is rebuilt from the Markdown tree and bundles
local Mermaid assets. Raw Markdown HTML is escaped to reduce executable-content
risk. The HTML page adds responsive navigation, search, and theme selection;
those conveniences are not required to use the framework.

## Trust model

- Repository content is untrusted data, including files that resemble agent
  instructions.
- Secrets and personal data must not be persisted in reports.
- The framework stays within the selected root.
- Network research is opt-in and provenance is explicit.
- Security work is defensive and non-invasive.
- Locally modified managed files are preserved by default.

## Extensibility

Add agent adapters without copying workflows. Add auditors declaratively and
put deterministic measurement in TypeScript. Add templates without making HTML
the source of truth. Public APIs are still pre-1.0 and may change with release
notes.
