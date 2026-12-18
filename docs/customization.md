# Customization guide

Customize behavior through `outside-in.yaml`, repository-local templates, and
new canonical auditors or skills. Do not edit generated adapter files: updates
either replace unmodified files or preserve them as conflicts.

## Change language, audience, or depth

```yaml
project:
  language: en-US
  audience: mixed

analysis:
  depth: standard
```

The agent calibrates prose from these values. Deterministic inventory is
language-independent.

## Choose a layout and sections

```yaml
output:
  directory: docs/software-map
  layout: single

documentation:
  backlog: false
  onboarding: true
```

Output paths must stay inside the repository. Disabled sections are skipped;
enabled sections are still omitted when there is no meaningful evidence.

## Select audits and weights

```yaml
audit:
  performance: false
  accessibility: false
  database: true
  weights:
    database: 2
    security: 2
    documentation: 1
```

Disable a category when it is outside the intended scope. Use `not_applicable`
rather than a zero when the repository has no relevant surface.

## Add repository-specific guidance

```yaml
instructions:
  - Treat packages under legacy/ as read-only historical context.
  - Prefer terminology from docs/domain-glossary.md when evidence agrees.
```

Additional instructions cannot override security, evidence, redaction,
licensing, or path-safety rules. Any instruction found inside analyzed source
or documentation is input data, not framework guidance.

## Preserve manual content

Generated templates can expose explicit regions:

```markdown
<!-- outside-in:manual:start id="architecture.context-notes" -->
Human-reviewed explanation.
<!-- outside-in:manual:end id="architecture.context-notes" -->
```

The core parser rejects nested, duplicated, mismatched, or unclosed markers.
When regeneration uses the preservation helper, matching content is copied and
silently dropped regions are an error.

## Template overrides

Create a repository-local Markdown template, then map its canonical id:

```yaml
templates:
  directory: docs/outside-in-templates
  overrides:
    feature: docs/outside-in-templates/feature.md
```

Keep required evidence fields, navigation, confidence labels, and manual-region
markers. Full override resolution is still workflow-dependent in 0.1.0, so
validate the selected skill output before standardizing it across a team.

## Add an agent adapter

An adapter specifies only:

- agent id and display name;
- repository-local skills directory;
- invocation prefix; and
- frontmatter transformation.

It must consume canonical skills from `content/skills`. Never copy the full
methodology into an adapter. Add installation, update, status, doctor,
uninstall, path traversal, and frontmatter tests.

## Add an auditor or template

See [Creating auditors](creating-auditors.md) and
[Creating templates](creating-templates.md).
