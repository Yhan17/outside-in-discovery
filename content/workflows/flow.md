# Feature flow workflow

Use for `/outside-in-flow <feature>`.

Resolve the requested feature against the catalog. If it is ambiguous, continue
with the best-supported candidate and record the ambiguity unless different
choices would materially change the result. Trace exactly one bounded flow from
trigger through validations, mappings, components, state changes, persistence,
external interactions, messages, side effects and response. Include success,
alternate and failure paths, real symbols, tests and business-rule enforcement.
Produce prose plus a sequence diagram, and state why any hop is inferred.
