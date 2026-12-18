# Reference analysis

Research snapshot: 2026-12-16. The checked-out revisions used for the inventory
were Outside-In Code Review
`1470fe1c7db176fe68bb895aa486a360551c4f4e` and GitHub Spec Kit
`80afb3ecd3504deb83b98d6d94f466b7a7f02dc0`.

## Comparative matrix

| Capability | Outside-In Code Review | GitHub Spec Kit | C4 / arc42 | This framework decision |
|---|---|---|---|---|
| Investigation order | Surface artifacts, then implementation | Process stages and gates | Architecture viewpoints | Seven evidence-gated outside-in phases |
| Agent portability | Claude-specific plugin and commands | Integration adapters | Tool-independent | Canonical content plus Cursor, Codex and Claude adapters |
| Source of truth | Skill and HTML output | Templates, workflows and manifests | Documentation model | Markdown/YAML core; optional projections |
| Installation | Manual/plugin ZIP | CLI, packaged assets, manifest-aware upgrades | N/A | Local CLI, bundled assets, no service or API key |
| Update safety | No incremental state | Hashes, ownership and safe uninstall | N/A | SHA-256 installation manifest and Git/content-hash baseline |
| Evidence | File references and assumptions | Artifact consistency | Diagram clarity and traceability | Typed evidence records, confidence and claim state |
| Architecture | C4 four levels and one sequence | Plan artifacts | C4 zoom levels; arc42 coverage | Intermediate evidence model; views only when valuable |
| Audits | 12 lenses, smells, accessibility, eco-design | Consistency analysis | Quality scenarios/risks | Original lenses plus 14 required primary categories |
| Scoring | Fixed deductions and partially qualitative grades | No repository health score | No prescribed score | Nullable weighted score, coverage and reproducible grades |
| Living docs | Regeneration | Upgrade and workflow resume | Living architecture guidance | Impact mapping, manual regions, proposals and validation |

## Outside-In Code Review inventory

The reference defines two layers and ten investigation steps. The outside layer
examines documentation, history, automation and build signals before the inside
layer maps code structure, dependencies, quality and hotspots. Its complete
skill produces a discovery dashboard, reconstructed backlog, C4 diagrams, code
quality review, one detailed flow, diagram validation and PDF.

Six source commands exist: product insights, architecture, detailed flow, code
quality, accessibility and eco-design. A release packaging discrepancy omits
the last two standalone commands even though the main skill uses their checks.
This framework therefore keeps those capabilities in the canonical registry
and tests the installed skill count.

The original twelve audit lenses are documentation, CI/CD, Git history, build,
compilation warnings, code structure, dependencies, dependency freshness,
quality metrics, hotspots, accessibility and eco-design. All are retained;
supporting lenses roll into a primary category so they are not double-counted.

## GitHub Spec Kit inventory

Reusable patterns identified in Spec Kit include:

- canonical templates separated from agent integrations;
- packaged assets that make initialization offline after installation;
- explicit interactive and non-interactive modes;
- manifest ownership and SHA-256 drift detection;
- preservation of modified files on upgrade/uninstall;
- resumable workflows, gates, conditions and persisted artifacts;
- extensions, presets and project overrides rather than forks;
- human and JSON status outputs; and
- adapter contract tests.

The framework adopts the safe lifecycle and separation patterns, not Spec Kit's
specification-driven product-development method.

## C4 and arc42 coverage

[C4](https://c4model.com/diagrams) is notation-independent. Context and
Container are the default useful views; Component, Code, Dynamic and Deployment
are conditional. Each diagram needs a clear scope, typed and described
elements, labelled directional relationships, technology/protocol where
relevant and a legend when notation is not self-explanatory.

[arc42](https://docs.arc42.org/) informs coverage of goals and constraints,
context, solution observations, building blocks, runtime, deployment,
cross-cutting concepts, decisions, quality, risks and glossary. The arc42
template text is not bundled. Reverse engineering can establish an observed
decision but cannot establish its historical rationale without evidence.

## Current agent formats

- Cursor 2.4+ discovers project skills at
  `.cursor/skills/<name>/SKILL.md`; an explicit skill appears as
  `/outside-in-*`. `disable-model-invocation: true` prevents unintended
  automatic execution. Legacy `.cursor/commands` wrappers are deliberately not
  installed to avoid duplicate menu entries.
- Codex discovers repository skills at `.agents/skills/<name>/SKILL.md` and
  invokes them with `$outside-in-*` or the skill picker. Repository-distributed
  custom slash commands are not the supported equivalent.
- Claude Code receives the same canonical skill body in `.claude/skills` with
  provider-specific fields removed.

## Sources

- [Outside-In Code Review repository](https://github.com/ythirion/outside-in-code-review-skill)
- [GitHub Spec Kit repository](https://github.com/github/spec-kit)
- [Spec Kit Cursor integration](https://github.github.io/spec-kit/integrations/cursor-agent.html)
- [Cursor Agent Skills](https://cursor.com/docs/context/skills)
- [Cursor custom commands changelog](https://cursor.com/changelog/1-6)
- [Codex skills](https://learn.chatgpt.com/docs/build-skills)
- [Codex AGENTS.md guidance](https://learn.chatgpt.com/docs/agent-configuration/agents-md)
- [C4 diagrams and notation](https://c4model.com/diagrams/notation)
- [arc42 documentation](https://docs.arc42.org/)

License conclusions and required attribution are recorded in
[`THIRD_PARTY_NOTICES.md`](../../THIRD_PARTY_NOTICES.md).
