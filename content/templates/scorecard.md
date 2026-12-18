# Audit Scorecard

[← Audit index]({{index_link}})

> Overall: {{overall_score_or_na}} · Grade: {{overall_grade_or_na}} · Scored coverage: {{coverage}}

<!-- outside-in:generated:start id="audit-scorecard" -->
{{category_table}}

## Calculation

`sum(category score × configured weight) / sum(scored applicable weights)`

Categories with `not_applicable`, `not_identified` or
`insufficient_evidence` are displayed but excluded. Supporting lenses are not
counted a second time in the overall score.

## Change since previous audit

{{comparison}}
<!-- outside-in:generated:end -->
