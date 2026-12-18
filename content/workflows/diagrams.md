# Diagram workflow

Use for `/outside-in-diagrams`.

Generate only configured and evidenced diagrams. Mermaid is the default source;
PlantUML, Structurizr DSL and D2 are optional when selected and locally
supported. Supported views include C4, sequence, activity, flowchart, class,
state, ER, dependency, infrastructure, deployment, messaging and data flow.

Every diagram has a stable id, title, scope, description, evidence references,
assumptions and readable labels. Do not mix abstraction levels. Split large
views. Run the installed syntax validator and record `validated`, `failed` or
`not_validated`; lack of a renderer is never reported as success.
