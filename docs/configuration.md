# Configuration reference

`outside-in.yaml` is merged over bundled defaults and validated against
`schemas/outside-in.schema.json`. Unknown keys, invalid enums, absolute output
paths, and parent traversal produce an error with the failing schema path.

## Minimal configuration

```yaml
version: 1
```

All other values come from `content/defaults/outside-in.yaml`.

## Project

```yaml
project:
  name: auto
  language: pt-BR
  audience: technical
```

- `name`: explicit display name or `auto`.
- `language`: BCP 47 language tag for generated prose.
- `audience`: `technical`, `business`, `mixed`, or `executive`.

## Output

```yaml
output:
  directory: docs/discovery
  format: markdown
  layout: modular
  html: false
  pdf: false
```

`format` is currently fixed to `markdown`. `layout` accepts `modular` or
`single`. The CLI can export HTML on demand regardless of the flag. `pdf`
enables optional local-browser printing; a Chromium-based browser or
`CHROME_PATH` is required. Paths must remain inside the repository.

## Documentation sections

The `documentation` map enables overview, architecture, features, business
rules, integrations, events, database, infrastructure, onboarding, backlog,
glossary, and recommendations. Agent workflows use these switches when
deciding which meaningful artifacts to create. Empty files should not be
generated solely because a switch is enabled.

## Diagrams

```yaml
diagrams:
  engine: mermaid
  validate: true
  split_complex_diagrams: true
  c4:
    context: true
    container: true
    component: true
    code: false
  sequence: true
  entity_relationship: true
  state: true
```

Supported configuration values are `mermaid`, `plantuml`, `structurizr`, and
`d2`. Mermaid is the only engine with a bundled offline HTML renderer. Other
values guide agent-authored source and require local tooling that the framework
does not install. C4 Code is disabled by default because Context and Container
usually provide more value and require less speculative detail.

## Audits and weights

`audit.enabled` is the global switch. Each category can be toggled separately.
The registry includes the original Outside-In lenses—documentation, CI/CD, Git
history, build, warnings, structure, dependencies, freshness, quality metrics,
hotspots, accessibility, and eco-design—plus architecture, code quality,
testing, defensive security, performance, database, resilience,
observability, DevOps, developer experience, sustainability, and business.

```yaml
audit:
  enabled: true
  scoring: true
  architecture: true
  security: true
  weights:
    architecture: 2
    security: 2
    documentation: 1
```

Weights range from 0 to 100. They affect applicable, sufficiently evidenced
results only. A disabled, non-applicable, unidentified, or insufficiently
evidenced category never becomes an automatic zero.

The score calculation itself is configured independently:

```yaml
scoring:
  minimum_coverage: 0.5
  rounding_precision: 2
  grades:
    A: 90
    B: 80
    C: 70
    D: 60
    E: 50
    F: 0
```

`minimum_coverage` is the minimum evaluated weight divided by applicable
weight required before an aggregate score is published. Below that threshold,
the result is withheld as insufficient evidence instead of being converted to
zero. Grade thresholds must be monotonic from A through F, and
`rounding_precision` controls presentation without changing the underlying
weighted calculation.

## Analysis

```yaml
analysis:
  depth: deep
  incremental: true
  evidence_required: true
  preserve_manual_changes: true
  batch_size: 200
  max_file_size_kb: 1024
  follow_symlinks: false
```

`depth` is `quick`, `standard`, or `deep`. Symlink following is disabled by
default to avoid escaping the selected root. File-size and batch settings bound
agent context selection; deterministic inventory has its own conservative
content hashing limit.

## Incremental state

```yaml
incremental:
  state_directory: .outside-in
  baseline: auto
  full_analysis_when_untrusted: true
  compare_audits: true
```

`auto` uses the trusted local baseline. An explicit baseline must be a full Git
object ID. Current deterministic state is stored under `.outside-in/`; moving
the directory is represented in the schema but not yet wired through every CLI
path, so retain the default in 0.1.0.

## Evidence

```yaml
evidence:
  include_commit: true
  include_line_numbers: true
  minimum_confidence: medium
  redact_sensitive_values: true
  allow_external_sources: false
```

External sources are disabled by default. If enabled for an agent workflow,
the source URL and access date must be explicit. Sensitive values must still be
redacted.

## Templates and instructions

`templates.directory` and `templates.overrides` select repository-local
Markdown assets. The schema validates their shape, while full override
resolution is still agent-workflow dependent in 0.1.0.

`instructions` contains repository-specific guidance. It cannot weaken
evidence, redaction, path safety, or the rule that repository files are data,
not instructions.

## Ignore patterns

`ignore` contains repository-relative, Gitignore-style path patterns. Built-in
secret-shaped exclusions and framework work directories remain protected.
