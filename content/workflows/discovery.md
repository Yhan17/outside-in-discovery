# Repository discovery workflow

Use for `/outside-in-discover` and as Phase 1 of the full workflow.

1. Capture Git identity, commit, dirty state and repository boundaries.
2. Inventory documents, manifests, lockfiles, CI/CD, infrastructure, build and
   deployment artifacts before opening implementation files.
3. Detect applications, services, libraries, packages, languages, frameworks,
   entry points, persistence and external integration candidates.
4. Partition large repositories and persist bounded inventory batches.
5. Produce the overview, project map, evidence index, unknowns and next-reading
   plan using configured templates.

Do not run arbitrary project scripts during inventory. A build or test command
requires an identified project command and the normal execution permission of
the host agent.
