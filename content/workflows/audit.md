# Audit workflow

Use for all audit skills.

1. Load `../auditors/registry.yaml` and select enabled auditor ids. A specialized
   skill narrows this set but does not change the criteria.
2. Establish applicability and inspected scope before scoring.
3. Evaluate every applicable criterion with evidence. Record objective metrics
   separately from qualitative judgments.
4. Use only these statuses: `evaluated`, `partially_evaluated`,
   `not_applicable`, `not_identified`, `insufficient_evidence`.
5. Calculate scores using the method formula; do not include unscored statuses
   in a denominator.
6. For every finding report evidence, impact, recommendation, priority, effort
   and confidence. Potential performance/security risk is not a measured defect.
7. Write category reports and the scorecard using the audit templates.

Security work is defensive review only. Never exploit, attack, extract secrets,
or broaden the scope beyond repository evidence and explicitly provided reports.
