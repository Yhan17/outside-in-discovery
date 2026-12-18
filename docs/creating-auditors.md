# Creating an auditor

Auditors are declarative entries in `content/auditors/registry.yaml`. The agent
interprets the criteria; the TypeScript scoring core validates and calculates
results. Keep those responsibilities separate.

## Required design questions

Before adding an auditor, define:

1. What repository surface makes it applicable?
2. Which observations can be measured objectively?
3. Which observations require qualitative interpretation?
4. What evidence proves each result?
5. What cannot be established through static analysis?
6. Does the auditor overlap an existing category or supporting lens?

## Registry entry

```yaml
- id: api_design
  title: API design
  score_role: primary
  rollup: api_design
  applicability: repositories exposing a documented API
  criteria:
    - id: contract_presence
      mode: objective
      weight: 2
    - id: error_model_consistency
      mode: qualitative
      weight: 1
    - id: runtime_latency
      mode: objective
      weight: 1
  evidence_note: Runtime latency is insufficient_evidence without measurements.
```

Use lowercase snake-case ids. Criterion weights must be positive for scoring;
category weights are configured separately in `outside-in.yaml`.

Supported modes are vocabulary, not automatic analyzers. Current registry
values include `objective`, `qualitative`, `manual`, `external_or_report`, and
combined modes. State the actual evidence path in the result.

## Applicability and status

Do not force every auditor onto every repository:

- `evaluated`: all applicable criteria were sufficiently evaluated;
- `partially_evaluated`: at least one criterion was scored but coverage is
  incomplete;
- `not_applicable`: the surface does not exist;
- `not_identified`: the investigation did not find the subject;
- `insufficient_evidence`: the subject is relevant but cannot be judged.

Only `evaluated` and explicitly scored `partially_evaluated` criteria enter the
weighted numerator. `not_applicable` is removed from applicable weight;
unidentified and insufficient criteria lower coverage without contributing an
implicit zero.

## Finding contract

Every reported problem needs:

- stable id, audit id, category, and scope;
- title and repository-specific description;
- severity, impact, recommendation, priority, and qualitative effort;
- confidence and claim status;
- objective or qualitative assessment kind; and
- at least one valid evidence id, unless the result is explicitly a gap.

Positive signals should also cite evidence. Avoid generic advice that is not
connected to the analyzed implementation.

## Safety

Security auditors are defensive only. Do not add exploit steps, intrusive
probing, credential extraction, or secret collection. Performance findings
must distinguish potential cost from measured bottlenecks. Freshness checks
must not infer current package versions without a trusted source.

## Tests and documentation

Add tests for:

- applicable and non-applicable cases;
- evidence validation;
- objective versus qualitative separation;
- missing evidence and score coverage;
- custom weight behavior; and
- any deterministic detector added to TypeScript.

Update the configuration schema, defaults, command documentation, audit
example, and third-party attribution when applicable. Run `pnpm validate`.
