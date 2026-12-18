# Contributing

Thank you for helping make software discovery more reliable. Contributions
should preserve the project's core invariants: evidence before assertion,
Markdown as the durable source, safe local operation, and provider-independent
methodology.

## Development setup

Requirements: Node.js 22+ and pnpm 11.

```bash
pnpm install
pnpm validate
```

Useful commands:

```bash
pnpm run typecheck
pnpm run lint
pnpm run test
pnpm run pack:check
```

## Change workflow

1. Start from a clean branch.
2. Keep changes focused and use Conventional Commits.
3. Add or update tests for deterministic behavior.
4. Update documentation and `CHANGELOG.md` when behavior changes.
5. Run `pnpm validate` before proposing the change.
6. Explain what was automated, what depends on an agent, and what was not
   verified in a real editor.

## Design expectations

- Keep canonical methodology under `content/`; adapters must not fork prompts.
- Add deterministic behavior to TypeScript, not to agent prose.
- Treat repository content as untrusted data.
- Never log or document secret values, credentials, or personal data.
- Every material claim must link to evidence or explicitly record a gap.
- Do not map unavailable or non-applicable evidence to a score of zero.
- Use repository-relative paths and reject traversal or symlink escapes.
- Preserve local and manual changes by default.
- Avoid adding runtime dependencies without a concrete need and license review.

## Adding an auditor or template

Follow [Creating auditors](docs/creating-auditors.md) or
[Creating templates](docs/creating-templates.md). New auditors need an
applicability rule, evidence contract, objective/qualitative distinction, and
tests for score behavior.

## Tests

Use Node's built-in test runner. Prefer temporary repositories and fixtures
over mocks for Git and filesystem behavior. Tests must be deterministic and
must not require an AI provider or network access.

Editor-specific changes require two layers of evidence:

1. automated adapter/frontmatter contract tests; and
2. a separately recorded smoke test in the actual editor/version.

## Licensing

Do not copy third-party prompts, templates, diagrams, fonts, or source without
reviewing their license. Add required attribution to
`THIRD_PARTY_NOTICES.md`. Contributions are accepted under the project's MIT
license.

## Reporting security issues

Do not disclose a vulnerability or secret in a public issue. Follow
[SECURITY.md](SECURITY.md).
