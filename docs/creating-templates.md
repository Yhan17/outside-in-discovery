# Creating a template

Templates under `content/templates/` define durable Markdown structure. They
must remain useful without HTML, preserve relative navigation, and make
evidence and uncertainty visible.

## Template conventions

A template should contain:

- one clear top-level title;
- a relative link back to its index;
- status, confidence, and stable artifact id where relevant;
- generated-region markers around agent-owned content;
- explicit evidence or traceability sections;
- limitations and human-validation gaps; and
- no empty decorative sections.

Example:

```markdown
# Integration — {{integration_name}}

[← Integrations]({{index_link}})

> State: {{claim_state}} · Confidence: {{confidence}}

<!-- outside-in:generated:start id="integration-{{integration_id}}" -->
## Responsibility

{{responsibility}}

## Protocol and evidence

{{protocol_and_evidence}}

## Failure behavior

{{failure_behavior}}
<!-- outside-in:generated:end -->

<!-- outside-in:manual:start id="integration-{{integration_id}}-notes" -->
<!-- Human-owned review notes. -->
<!-- outside-in:manual:end -->
```

## Placeholders

Use descriptive snake-case placeholders. A placeholder must not encourage an
agent to invent content. Prefer `{{score_or_na}}` over `{{score}}`, and include
dedicated values for evidence gaps.

## Generated and manual regions

Region ids must be stable, unique within the file, and limited to letters,
digits, period, underscore, colon, and hyphen. Regions cannot nest. The core
parser treats malformed or silently removed manual regions as an error.

## Navigation

Use relative Markdown links. A modular artifact links to its local index and
the local index links to the discovery root. Run the CLI `validate` command to
find missing targets. It does not validate remote URLs.

## Diagrams

Mermaid source belongs in fenced `mermaid` blocks and needs accompanying text:

- diagram type and scope;
- evidence table;
- assumptions/inferences;
- terminology or legend; and
- limitations.

Do not add an element or relationship merely to make the diagram look
complete. Large views should be split by domain, container, feature, or
environment.

## Override workflow

Place a custom template inside the target repository and reference it from
`templates.overrides` in `outside-in.yaml`. Override resolution is still
workflow-dependent in 0.1.0; retain the canonical fields and validate a real
output before team-wide adoption.

## Validation

Add a representative output fixture or golden test when a template changes.
Run `pnpm validate` and inspect Markdown independently from HTML.
