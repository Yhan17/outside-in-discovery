# Original audit inventory and preservation map

This inventory prevents coverage from being lost while the original fixed
dashboard is normalized into a configurable registry.

| Original lens | Preserved registry id | Primary roll-up | Notable evidence boundary |
|---|---|---|---|
| Documentation | `documentation` | Documentation | Setup success must be executed or reported, not inferred |
| CI/CD | `ci_cd` | DevOps | Pipeline presence is not proof that checks pass or gate merges |
| Git history | `git_history` | Developer experience | History-dependent; shallow/no history becomes insufficient evidence |
| Build | `build` | Developer experience | Only actual command/CI evidence proves a successful build |
| Compilation warnings | `compilation_warnings` | Code quality | No warning count without build output or report |
| Code structure | `code_structure` | Architecture | Folder names are candidates, not runtime boundaries |
| Dependencies | `dependencies` | Dependencies | Lockfiles establish resolution, not current maintenance status |
| Dependency freshness | `dependency_freshness` | Dependencies | External/current data required for version lag |
| Quality metrics | `quality_metrics` | Code quality | Coverage, mutation, duplication and complexity must be measured |
| Hotspots | `hotspots` | Code quality | Requires both history frequency and a complexity signal |
| Accessibility | `accessibility` | Accessibility | Static analysis cannot replace keyboard/AT/manual validation |
| Eco-design | `eco_design` | Sustainability | Potential savings and measured resource impact remain separate |

## Preserved code-smell families

The registry retains the full 28-name review vocabulary:

- readability/naming: Mysterious Name, Comments substituting for clear code,
  Paragraph of Code;
- size/complexity: Long Function, Large Class, Long Parameter List, Deep
  Nesting, Bumpy Road, Loops, Variable with Long Scope;
- coupling/cohesion: Feature Envy, Insider Trading, Message Chains, Middle Man,
  Divergent Change, Shotgun Surgery, Alternative Classes with Different
  Interfaces; and
- data/modeling: Data Class, Data Clumps, Primitive Obsession, Global Data,
  Mutable Data, Temporary Field, Refused Bequest, Speculative Generality,
  Duplicated Code, Repeated Switches and Lazy Element.

Definitions are expressed in original wording in the registry. The vocabulary
source is attributed to Samman Coaching under CC BY-SA 4.0.

## Additional primary categories

Architecture, code quality, testing, defensive security, performance, database,
resilience, observability, DevOps/infrastructure, dependencies/maintenance,
developer experience, sustainability and eco-design, and domain/business are
first-class categories. Accessibility remains first-class because it is a
substantial original audit. Supporting original lenses remain separately
reportable but are not averaged into the overall result twice.

## Scoring migration

The reference's fixed critical/warning deductions and A–G specialized scales
are retained only as historical signals. The new deterministic formula is:

`sum(criterion score × applicable weight) / sum(applicable scored weight)`

Every result also reports evidence coverage. `not_applicable`,
`not_identified` and `insufficient_evidence` never become zero. Thresholds and
weights are schema-validated configuration. Objective metrics and qualitative
assessment are presented in different fields.
