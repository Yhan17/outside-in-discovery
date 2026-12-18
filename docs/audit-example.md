# Synthetic audit example

This is a calculation fixture, not an assessment of a real repository. It
demonstrates the scoring contract with deliberately incomplete evidence.

## Documentation audit

| Criterion | Weight | Status | Score | Assessment | Evidence |
|---|---:|---|---:|---|---|
| README quality | 1 | evaluated | 90 | qualitative | `EV-README` |
| Installation guide | 2 | evaluated | 70 | qualitative | `EV-INSTALL` |
| API documentation | 1 | insufficient evidence | — | qualitative | none found |
| Mobile release notes | 1 | not applicable | — | objective | repository has no mobile artifact |

## Calculation

The non-applicable criterion is excluded. API documentation remains applicable
but unscored, so it lowers coverage instead of adding zero.

```text
scored weight = 1 + 2 = 3
applicable weight = 1 + 2 + 1 = 4
coverage = 3 / 4 = 75%
score = (90 × 1 + 70 × 2) / 3 = 76.67
grade = C
status = partially_evaluated
```

If the configured minimum coverage were above 75%, the score and grade would be
withheld while the partially evaluated result and evidence gap remained
visible.

## Synthetic finding

```yaml
id: DOC-001
auditId: documentation
category: documentation
scope: repository
title: Installation guide omits a required local service
severity: medium
impact: A new contributor cannot reproduce the documented startup path.
recommendation: Document the service prerequisite and a verified health check.
priority: medium
effort: small
confidence: 0.85
evidenceIds: [EV-INSTALL, EV-COMPOSE]
status: confirmed
assessment: qualitative
```

A real report also includes repository-relative paths, symbols or line ranges,
the analyzed commit, positive signals, limitations, and the formula version.
