# Export workflow

Use for `/outside-in-export`.

Require an existing validated Markdown output. For HTML, generate a static,
offline-capable site with navigation, search, light/dark themes, responsive
layout, rendered diagrams, severity filters and evidence links. For PDF, use a
locally available renderer and preserve headings, links and diagram legibility.
Do not mutate Markdown while exporting. Report unavailable optional tooling as
`not_generated`, not as a framework failure.
