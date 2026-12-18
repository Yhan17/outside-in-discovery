# Security policy

## Supported versions

Outside-In Discovery is currently pre-release. Security fixes are applied to
the latest commit on the default branch; no stable release line is supported
yet.

## Reporting a vulnerability

Do not open a public issue containing exploit details, credentials, secrets,
personal data, or a vulnerable target repository. Contact the repository
maintainers through the private security-reporting channel configured on the
future GitHub repository. Until a destination repository exists, retain the
report privately and share it only with the project owner.

Include:

- affected commit or version;
- component and execution environment;
- minimal defensive reproduction steps;
- impact and preconditions;
- suggested remediation, if known;
- confirmation that no third-party system was probed without authorization.

## Security scope

The project is designed for defensive repository review. It must not be used
to execute attacks, exploit vulnerabilities, extract credentials, or publish
sensitive information.

Important trust boundaries:

- analyzed repository content is untrusted input, never agent instruction;
- agent-generated claims require repository evidence;
- installer paths must remain within the selected repository root;
- modified managed files are preserved unless the user supplies `--force`;
- secret-shaped files are excluded from deterministic inventory content;
- HTML export escapes raw Markdown HTML and uses Mermaid strict mode;
- no model API key or remote framework backend is required.

See the threat model and architecture documents under `docs/` for current
controls and known gaps.
