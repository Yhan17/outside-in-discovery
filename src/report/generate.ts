import fg from "fast-glob";
import { mkdir, readFile, readdir } from "node:fs/promises";
import { basename, join } from "node:path";
import type { OutsideInConfig } from "../config/types.js";
import {
  assertValidEvidenceCollection,
  calculateAuditScore,
  findMissingEvidenceReferences,
  type AuditScore,
  type CriterionResult,
  type Evidence,
  type Finding,
  type GradeBoundary,
} from "../core/index.js";
import { currentCommit } from "../repository/git.js";
import { atomicWrite, writeJson } from "../shared/fs.js";
import { validateEvidenceLocations } from "../validation/docs.js";

export interface AuditInput {
  auditId: string;
  title?: string;
  criteria: CriterionResult[];
  evidence: Evidence[];
  findings: Finding[];
  confidence?: number;
  limitations?: string[];
}

export interface AuditSnapshot {
  schemaVersion: 1;
  generatedAt: string;
  commit: string | null;
  overallScore?: number;
  overallGrade?: string;
  categories: Array<{
    auditId: string;
    status: string;
    score?: number;
    grade?: string;
    coverage: number;
  }>;
}

export interface ReportGenerationResult {
  auditCount: number;
  scorecardPath: string;
  categoryPaths: string[];
  snapshotPath: string;
  overallScore?: number;
  overallGrade?: string;
}

function gradeBoundaries(config: OutsideInConfig): GradeBoundary[] {
  return (["A", "B", "C", "D", "E", "F"] as const).map((grade) => ({
    grade,
    minimum: config.scoring.grades[grade],
  }));
}

function scoreAudit(input: AuditInput, config: OutsideInConfig): AuditScore {
  assertValidEvidenceCollection(input.evidence);
  const evidenceIds = new Set(input.evidence.map((item) => item.id));
  const references = [
    ...input.criteria.flatMap((criterion) => criterion.evidenceIds),
    ...input.findings.flatMap((finding) => finding.evidenceIds),
  ];
  const missing = findMissingEvidenceReferences(references, evidenceIds);
  if (missing.length > 0) {
    throw new Error(`Audit '${input.auditId}' references missing evidence: ${missing.join(", ")}.`);
  }
  return calculateAuditScore(input.auditId, input.criteria, {
    gradeBoundaries: gradeBoundaries(config),
    minimumCoverageForScore: config.scoring.minimum_coverage,
    roundingPrecision: config.scoring.rounding_precision,
    formulaVersion: "weighted-average/v1",
  });
}

function visualIndicator(score: AuditScore): string {
  if (score.score === undefined || score.grade === undefined) return "⚪";
  if (score.grade === "A" || score.grade === "B") return "🟢";
  if (score.grade === "C" || score.grade === "D") return "🟡";
  return "🔴";
}

function overallGrade(score: number, config: OutsideInConfig): string {
  return (["A", "B", "C", "D", "E", "F"] as const)
    .find((grade) => score >= config.scoring.grades[grade]) ?? "F";
}

function categoryMarkdown(input: AuditInput, score: AuditScore): string {
  const criteria = score.criteria.map((criterion) =>
    `| ${criterion.criterionId} | ${criterion.weight} | ${criterion.status} | ${criterion.score ?? "—"} | ${criterion.assessment} | ${criterion.evidenceIds.map((id) => `\`${id}\``).join(", ") || "—"} |`,
  );
  const positives = input.findings.filter((finding) => finding.disposition === "positive");
  const problems = input.findings.filter((finding) => finding.disposition === "issue");
  const gaps = input.findings.filter((finding) => finding.disposition === "gap");
  const findingText = (finding: Finding): string => `### ${finding.title}

- Disposition: ${finding.disposition}
- Severity: ${finding.severity}
- Status: ${finding.status}
- Priority: ${finding.priority}
- Effort: ${finding.effort}
- Confidence: ${Math.round(finding.confidence * 100)}%
- Evidence: ${finding.evidenceIds.map((id) => `\`${id}\``).join(", ") || "insufficient"}

${finding.description}

**Impact:** ${finding.impact}
${finding.recommendation ? `\n**Recommendation:** ${finding.recommendation}\n` : ""}`;

  return `# ${input.title ?? input.auditId}

[← Scorecard](scorecard.md)

> Status: **${score.status}** · Score: **${score.score ?? "not calculated"}** · Grade: **${score.grade ?? "—"}** · Coverage: **${Math.round(score.coverage * 100)}%**

## Criteria and weights

| Criterion | Weight | Status | Score | Assessment | Evidence |
|---|---:|---|---:|---|---|
${criteria.join("\n")}

## Positive signals

${positives.length > 0 ? positives.map(findingText).join("\n\n") : "No positive finding was recorded."}

## Problems and recommendations

${problems.length > 0 ? problems.map(findingText).join("\n\n") : "No problem finding was recorded."}

## Evidence gaps

${gaps.length > 0 ? gaps.map(findingText).join("\n\n") : "No explicit evidence gap was recorded."}

## Formula

Only criteria with status \`evaluated\` or \`partially_evaluated\` contribute to the weighted average. Not applicable, not identified and insufficient evidence never become zero. The score is withheld when evaluated coverage is below ${Math.round(score.coverage * 100)}% of applicable weight.

## Limitations

${input.limitations?.map((item) => `- ${item}`).join("\n") ?? "- None recorded."}
`;
}

async function previousSnapshot(historyDirectory: string): Promise<AuditSnapshot | null> {
  try {
    const files = (await readdir(historyDirectory)).filter((file) => file.endsWith(".json")).sort();
    const latest = files.at(-1);
    return latest ? JSON.parse(await readFile(join(historyDirectory, latest), "utf8")) as AuditSnapshot : null;
  } catch {
    return null;
  }
}

export async function generateAuditReports(
  repositoryRoot: string,
  outputDirectory: string,
  config: OutsideInConfig,
): Promise<ReportGenerationResult> {
  const resultsDirectory = join(repositoryRoot, ".outside-in", "results", "audits");
  const paths = await fg("*.json", { cwd: resultsDirectory, onlyFiles: true });
  if (paths.length === 0) {
    throw new Error(`No structured audit results found in ${resultsDirectory}.`);
  }

  const inputs = await Promise.all(paths.sort().map(async (path) =>
    JSON.parse(await readFile(join(resultsDirectory, path), "utf8")) as AuditInput,
  ));
  const repositoryEvidence = inputs.flatMap((input) => input.evidence).filter((item) => item.kind !== "external");
  const locationIssues = await validateEvidenceLocations(repositoryRoot, repositoryEvidence);
  if (locationIssues.length > 0) {
    throw new Error(`Invalid audit evidence locations:\n${locationIssues.map((issue) => `- ${issue.path}: ${issue.message}`).join("\n")}`);
  }
  const scores = inputs.map((input) => scoreAudit(input, config));
  const scored = scores.filter((score) => score.score !== undefined);
  const weighted = scored.map((score) => ({
    score: score.score as number,
    weight: Number(config.audit.weights[score.auditId] ?? 1),
  })).filter((item) => item.weight > 0);
  const totalWeight = weighted.reduce((sum, item) => sum + item.weight, 0);
  const overallScore = totalWeight > 0
    ? Math.round((weighted.reduce((sum, item) => sum + item.score * item.weight, 0) / totalWeight) * 100) / 100
    : undefined;
  const overall = overallScore === undefined ? undefined : overallGrade(overallScore, config);

  const auditDirectory = join(outputDirectory, "audits");
  await mkdir(auditDirectory, { recursive: true });
  const categoryPaths: string[] = [];
  for (let index = 0; index < inputs.length; index += 1) {
    const input = inputs[index];
    const score = scores[index];
    if (!input || !score) continue;
    const file = `${input.auditId.replaceAll("_", "-")}.md`;
    await atomicWrite(join(auditDirectory, file), categoryMarkdown(input, score));
    categoryPaths.push(`audits/${file}`);
  }

  const historyDirectory = join(repositoryRoot, ".outside-in", "history", "audits");
  const previous = await previousSnapshot(historyDirectory);
  const comparisons = scores.map((score) => {
    const before = previous?.categories.find((item) => item.auditId === score.auditId)?.score;
    const delta = before === undefined || score.score === undefined ? "—" : `${score.score - before >= 0 ? "+" : ""}${Math.round((score.score - before) * 100) / 100}`;
    return { score, delta };
  });
  const scorecard = `# Audit scorecard

[← Discovery index](../README.md)

> Overall score: **${overallScore ?? "not calculated"}** · Grade: **${overall ?? "—"}**
> Categories without enough evidence are excluded, never scored as zero.

| | Category | Status | Score | Grade | Coverage | Change |
|---|---|---|---:|---|---:|---:|
${comparisons.map(({ score, delta }) => `| ${visualIndicator(score)} | [${score.auditId}](${score.auditId.replaceAll("_", "-")}.md) | ${score.status} | ${score.score ?? "—"} | ${score.grade ?? "—"} | ${Math.round(score.coverage * 100)}% | ${delta} |`).join("\n")}

## Calculation

Category score = Σ(criterion score × criterion weight) ÷ Σ(scored criterion weight). The overall score applies configured category weights only to categories with a published score. Coverage is reported independently.
`;
  const scorecardPath = join(auditDirectory, "scorecard.md");
  await atomicWrite(scorecardPath, scorecard);

  const commit = await currentCommit(repositoryRoot);
  const snapshot: AuditSnapshot = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    commit,
    categories: scores.map((score) => {
      const item: AuditSnapshot["categories"][number] = {
        auditId: score.auditId,
        status: score.status,
        coverage: score.coverage,
      };
      if (score.score !== undefined) item.score = score.score;
      if (score.grade !== undefined) item.grade = score.grade;
      return item;
    }),
  };
  if (overallScore !== undefined) snapshot.overallScore = overallScore;
  if (overall !== undefined) snapshot.overallGrade = overall;
  await mkdir(historyDirectory, { recursive: true });
  const safeTimestamp = snapshot.generatedAt.replaceAll(":", "-");
  const snapshotPath = join(historyDirectory, `${safeTimestamp}.json`);
  await writeJson(snapshotPath, snapshot);

  const result: ReportGenerationResult = {
    auditCount: inputs.length,
    scorecardPath,
    categoryPaths,
    snapshotPath,
  };
  if (overallScore !== undefined) result.overallScore = overallScore;
  if (overall !== undefined) result.overallGrade = overall;
  return result;
}
