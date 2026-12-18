# Examples

These examples demonstrate command and artifact shapes without claiming facts
about an unexamined repository. Values shown as `<...>` must come from an
actual run.

## Safe installation preview

```bash
node dist/src/cli.js init \
  --root ../sample-service \
  --agent cursor \
  --dry-run \
  --json
```

The JSON result reports the operation, adapter, manifest path, whether anything
would change, and one action per managed file. A conflicting file is reported
as `preserve`; it is not overwritten unless `--force` is explicit.

## Deterministic discovery

```bash
node dist/src/cli.js discover --root ../sample-service --json
```

The seed overview has the following evidence shape:

```markdown
# Repository overview

> Evidence baseline: `<commit or working-tree state>`
> Confidence: Confirmed for deterministic inventory

## Languages

| Language | Files |
|---|---:|
| `<detected language>` | `<count>` |

## Entry-point candidates

- `<repository-relative candidate>`

These are candidates; semantic responsibility requires agent analysis.
```

## Full discovery in Cursor

After `init --agent cursor` and `discover`, open the target repository and
invoke:

```text
/outside-in-full
```

The skill follows discovery, functional reconstruction, architecture, deep
dive, audits, documentation, and validation. It must end with the analyzed
commit, scope, files changed, validations actually run, inferred claims, and
remaining gaps.

## Feature flow selection

```text
/outside-in-flow checkout
```

If `checkout` is ambiguous or absent, the skill asks for the missing selector.
It must not manufacture a UI-to-database sequence. A valid output ties each
participant and step to source evidence and marks inferred branches.

## Incremental update

```bash
node dist/src/cli.js sync --root ../sample-service --json
```

`noop` means hashes did not change. `incremental` identifies added, changed,
removed, and affected artifacts. `full` explains why the baseline is no longer
trustworthy. After the agent updates and validates documentation, record the
reviewed baseline:

```bash
node dist/src/cli.js checkpoint --root ../sample-service
```

## Static HTML

```bash
node dist/src/cli.js export \
  --root ../sample-service \
  --output docs/discovery-html
```

The export remains local and offline. Markdown is still the reviewable source.

Add `--pdf` to create `outside-in-discovery.pdf` with a local Chromium-based
browser.

## Consolidated audit report

After an audit skill has written validated JSON results under
`.outside-in/results/audits/`:

```bash
node dist/src/cli.js report --root ../sample-service --json
```

The deterministic report command rejects invalid locations and missing
evidence references before calculating a score.

## Versioned generated output

The [Node/TypeScript generated example](../examples/generated/node-typescript/)
contains the actual Markdown, offline HTML, PDF, and screenshot produced by the
current CLI.

## Synthetic score example

See [Audit example](audit-example.md) for a transparent calculation that shows
why unavailable evidence is not a zero.
