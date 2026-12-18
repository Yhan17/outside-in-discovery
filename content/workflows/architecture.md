# Architecture workflow

Use for `/outside-in-architecture`.

1. Read the discovery inventory and relevant runtime/deployment evidence.
2. Define system boundaries, applications/data stores, components and important
   code structures at consistent abstraction levels.
3. Document context, constraints, solution patterns, building blocks, runtime,
   deployment, cross-cutting concepts, decisions, quality goals, risks and
   glossary where evidence exists.
4. Generate configured C4 views. Context and container are preferred; component
   and code views are created only when they add value and fit the evidence.
5. Label every relationship with direction and intent, and every inter-process
   relationship with protocol when known.
6. List assumptions and decision candidates separately from confirmed ADRs.

Split diagrams by domain, feature or responsibility before they become dense.
