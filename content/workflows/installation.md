# Initialization workflow

Use this workflow for `/outside-in-init`.

1. Detect repository root, project type, monorepo workspaces and installed agent
   adapters without modifying application files.
2. Ask only choices that cannot be safely derived: output language, audience,
   layout, depth and optional exports. Use bundled defaults otherwise.
3. Validate the resulting configuration against
   `../../schemas/outside-in.schema.json` through the installed CLI.
4. Preview owned files, conflicts and preserved files before installation.
5. Install canonical skills through the selected adapter and write an ownership
   manifest with content hashes. Never overwrite an unowned file.
6. Run the doctor checks and report editor-dependent smoke tests separately from
   deterministic checks.

Initialization does not perform repository discovery unless explicitly asked.
