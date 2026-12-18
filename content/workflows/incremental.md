# Incremental synchronization workflow

Use for `/outside-in-sync`.

1. Load the last trusted commit, evidence index, generated-file manifest and
   claim-to-source graph from the configured state directory.
2. Reject the baseline and run full discovery when state is missing, corrupt,
   from another repository, ahead of Git, or lacks the required provenance.
3. Diff Git objects, not timestamps. Classify added, modified, renamed and
   deleted files.
4. Traverse the impact graph from files to symbols, claims, features, diagrams,
   documents and auditors. Reanalyze only affected partitions plus boundary
   neighbors.
5. Preserve manual regions; surface conflicts rather than choosing silently.
6. Revalidate affected outputs and compare audit results with the prior run.
7. Commit the new state atomically only after successful validation.

An incremental run reports both changed scope and unchanged scope reused from
the prior trusted baseline.
