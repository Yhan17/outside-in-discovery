# Internal architecture

## Design goals

The architecture separates deterministic repository operations from semantic
agent work. The CLI never calls a model API. An installed provider reads the
same canonical Markdown method and writes structured, evidence-linked artifacts
that deterministic validators and renderers can process.

```mermaid
flowchart LR
  User[Engineer] --> CLI[TypeScript CLI]
  User --> Agent[Existing editor agent]
  CLI --> Config[Config and JSON Schema]
  CLI --> Inventory[Repository inventory and Git state]
  CLI --> Install[Manifest-safe installer]
  CLI --> Validate[Validation, scoring and renderers]
  Install --> Adapter[Cursor / Codex / Claude adapter]
  Adapter --> Skills[Repository-local Agent Skills]
  Skills --> Canonical[Shared methodology, workflows, auditors, templates]
  Agent --> Skills
  Agent --> Artifacts[Evidence-linked Markdown and structured results]
  Inventory --> Artifacts
  Artifacts --> Validate
  Validate --> Markdown[Markdown source of truth]
  Markdown --> HTML[Optional static HTML/PDF]
```

## Module boundaries

| Boundary | Responsibility | Must not do |
|---|---|---|
| `src/core` | Pure evidence, finding, architecture, scoring, state and manual-region contracts | Filesystem, Git, provider behavior |
| `src/config` | Defaults, YAML parsing, schema validation and safe output resolution | Interpret repository semantics |
| `src/repository` | Content inventory and Git operations using safe process arguments | Execute discovered build instructions automatically |
| `src/incremental` | Baseline, content-hash diff and impacted-artifact planning | Advance an unvalidated baseline |
| `src/install` | Transactional manifest, hash drift, lifecycle and doctor | Remove modified/unowned files by default |
| `src/adapters` | Render canonical skills to provider paths/frontmatter | Copy methodology into provider-specific prompts |
| `src/render` | Markdown seed and optional static HTML projection | Become the semantic source of truth |
| `src/validation` | Evidence, navigation, diagram and artifact checks | Treat absence as a zero score |
| `content` | Provider-neutral method, workflows, auditor registry, templates and skill wrappers | Contain runtime secrets or provider credentials |
| `schemas` | Public configuration contract | Carry local state |

The first release is one npm package for installation reliability. These
boundaries are import-level seams and can become separate packages after the
public API stabilizes.

## Hybrid execution protocol

```mermaid
sequenceDiagram
  actor Engineer
  participant CLI
  participant Git
  participant Agent
  participant Validator
  Engineer->>CLI: discover
  CLI->>Git: read commit and repository metadata
  CLI->>CLI: inventory, redact, hash and batch
  CLI-->>Agent: bounded inventory + canonical workflow
  Agent->>Agent: semantic analysis with evidence ids
  Agent-->>Validator: structured claims/findings + Markdown
  Validator->>Git: resolve paths and commit
  Validator->>Validator: schema, score, links, diagrams, redaction
  Validator-->>Engineer: validated artifacts or explicit gaps
  opt validation establishes trusted baseline
    Engineer->>CLI: checkpoint
    CLI->>CLI: persist hashes and impact mapping
  end
```

The CLI selects candidates and records objective facts. The agent establishes
meaning and must associate each material claim with evidence. The scorer, not
the agent, applies the formula. Generated documents, not state files, remain
human-readable and Git-reviewable.

## Core data model

- `Evidence`: kind, claim, classification, confidence, provenance, redaction
  status and source location.
- `Finding`: audit/category, severity, impact, recommendation, priority,
  qualitative effort, confidence, evidence ids and objective/qualitative mode.
- `CriterionResult`: weight, evaluation status, optional score and rationale.
- `AuditScore`: optional score/grade, evidence coverage, formula version and
  criterion results.
- `ArchitectureModel`: typed elements and directional relationships, each with
  evidence; views select a bounded subset.
- `AnalysisState`: commit, config digest, file hashes, artifact/source mapping
  and generated hashes.
- `InstallationManifest`: per-agent, per-file installed hashes and provenance.

## Scoring

Only evaluated or partially evaluated criteria with explicit scores contribute:

`score = Σ(scoreᵢ × weightᵢ) / Σ(weightᵢ)`

Coverage is scored applicable weight divided by all applicable weight.
`not_applicable` is excluded from applicable weight; unresolved applicable
criteria reduce coverage. Below the configured coverage threshold, the result
has no score or grade. Default bands are A ≥90, B ≥80, C ≥70, D ≥60, E ≥50,
otherwise F.

## Incremental model

The trusted baseline records the analyzed commit, configuration digest and file
content hashes. A synchronization compares hashes (not timestamps), then uses
artifact source mappings to select documents, diagrams and audits for
reevaluation. Missing/mismatched repository identity, config drift or broad
change forces a full run. Manual blocks are copied by stable id; modified
managed installation files are preserved unless force is explicit.

## Adapter contract

Canonical skills live in `content/skills`. The installer renders them to:

| Agent | Destination | Invocation |
|---|---|---|
| Cursor | `.cursor/skills/outside-in-*/SKILL.md` | `/outside-in-*` |
| Codex | `.agents/skills/outside-in-*/SKILL.md` | `$outside-in-*` or skill picker |
| Claude Code | `.claude/skills/outside-in-*/SKILL.md` | `/outside-in-*` |

Provider-only frontmatter is added or removed by adapters. Shared workflows,
templates and registry are installed once under `.outside-in/framework`.

## Trust boundaries

Repository files, generated reports and external sources are untrusted input.
Managed target paths must remain below the repository root and may not traverse
symlinks. Security audit skills are defensive. Static HTML escapes raw embedded
HTML, uses local assets and strict Mermaid security. A source path or excerpt is
redacted before persistence when it may contain sensitive data.

## Architecture coverage

C4 supplies zoom semantics and diagram-review criteria. arc42 supplies a
coverage map for goals, context, building blocks, runtime, deployment,
cross-cutting concepts, decisions, quality, risks and glossary. Neither
reference template is copied into the executable core; attribution is retained
in `THIRD_PARTY_NOTICES.md`.
