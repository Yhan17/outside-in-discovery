# Frequently asked questions

## Does this call an AI API?

No. Deterministic tooling is local, and semantic workflows use the agent
already authenticated in Cursor, Codex, or Claude Code. The framework does not
ask for or store another model API key.

## Is the npm package available?

No. The package is private and unpublished. The intended `npx` UX is future
work that requires explicit authorization. Build and invoke the CLI locally.

## Why are terminal commands and slash commands different?

Terminal commands handle reproducible operations such as scanning, hashing,
installation, validation, and export. Editor skills perform semantic work such
as reconstructing features or assessing architecture. Keeping the boundary
clear prevents an agent judgment from masquerading as a measured fact.

## Why did an audit category receive no score?

It may be non-applicable, unidentified, or lack sufficient evidence. The
framework intentionally withholds a score rather than converting uncertainty
to zero. Check the category status and score coverage.

## Does `discover` build or run the application?

No. It inventories files and metadata. Build and runtime observations must be
performed deliberately in an appropriate environment and recorded with their
actual result.

## Can it analyze any language?

The methodology and evidence model are language-independent. The deterministic
scanner recognizes common extensions and manifests; an agent can still inspect
other text-based languages. Language-specific metric tooling is optional.

## Does it support monorepos?

Yes at the inventory, configuration, and scoped-workflow level. A manifest
directory is only a candidate service boundary until semantic evidence confirms
its responsibility. You can use one root configuration or initialize selected
subprojects independently.

## Will update overwrite my edits?

Not by default. The installer compares recorded and current hashes and
preserves modified managed files. Generated Markdown supports explicit manual
regions. `--force` is the opt-in escape hatch; review a dry run first.

## Why are my Cursor commands skills instead of `.cursor/commands` files?

Current Cursor supports Agent Skills under `.cursor/skills`, including slash
invocation. Installing both current skills and legacy commands would create
duplicates. A legacy mode is not implemented in 0.1.0.

## How do I invoke a skill in Codex?

Use `$outside-in-discover` (or another installed skill name) or select it from
`/skills`. Codex does not receive repository-distributed custom prompt files.

## Are the editor integrations verified?

Their paths, rendered frontmatter, and filesystem lifecycle have automated
tests. Menu visibility and real workflow execution are pending versioned smoke
tests in each editor. See [Verification matrix](verification-matrix.md).

## Is HTML required?

No. Markdown is the durable source and works by itself. HTML is an optional
offline projection.

## Is PDF supported?

Yes, as an optional projection. Run `export --pdf` or set `output.pdf: true`.
The CLI uses a locally installed Chromium-based browser and never makes PDF a
prerequisite for Markdown or HTML. Set `CHROME_PATH` when automatic discovery
cannot find the executable.

## Can it find current dependency versions offline?

No. It can inspect declared and locked versions. Current registry status needs
a trusted report or explicit network research with provenance. Otherwise the
freshness result is `insufficient_evidence`.

## Does the security audit test vulnerabilities?

It performs defensive source, configuration, dependency-governance, and CI/CD
review. It does not exploit systems, run intrusive probes, extract credentials,
or publish secrets.

## How are C4 diagrams kept honest?

Elements and relationships require evidence and confidence. Context and
Container are preferred; Component and Code are generated only when useful and
supported. Every diagram needs explanatory text and evidence, and complex views
should be split.
