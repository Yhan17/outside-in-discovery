export type OutputLayout = "single" | "modular";
export type DiagramEngine = "mermaid" | "plantuml" | "structurizr" | "d2";
export type AnalysisDepth = "quick" | "standard" | "deep";

export interface OutsideInConfig {
  version: 1;
  project: {
    name: string;
    language: string;
    audience: "technical" | "business" | "executive" | "mixed";
  };
  output: {
    directory: string;
    format: "markdown";
    layout: OutputLayout;
    html: boolean;
    pdf: boolean;
  };
  documentation: Record<string, boolean>;
  diagrams: {
    engine: DiagramEngine;
    validate: boolean;
    split_complex_diagrams: boolean;
    c4: {
      context: boolean;
      container: boolean;
      component: boolean;
      code: boolean;
    };
    sequence: boolean;
    activity: boolean;
    flowchart: boolean;
    class: boolean;
    state: boolean;
    entity_relationship: boolean;
    dependency: boolean;
    infrastructure: boolean;
    deployment: boolean;
    messaging: boolean;
    data_flow: boolean;
  };
  audit: Record<string, boolean | Record<string, number>> & {
    enabled: boolean;
    scoring: boolean;
    weights: Record<string, number>;
  };
  scoring: {
    minimum_coverage: number;
    rounding_precision: number;
    grades: Record<"A" | "B" | "C" | "D" | "E" | "F", number>;
  };
  analysis: {
    depth: AnalysisDepth;
    incremental: boolean;
    evidence_required: boolean;
    preserve_manual_changes: boolean;
    batch_size: number;
    max_file_size_kb: number;
    follow_symlinks: boolean;
  };
  incremental: {
    state_directory: string;
    baseline: "auto" | string;
    full_analysis_when_untrusted: boolean;
    compare_audits: boolean;
  };
  evidence: {
    include_commit: boolean;
    include_line_numbers: boolean;
    minimum_confidence: "low" | "medium" | "high";
    redact_sensitive_values: boolean;
    allow_external_sources: boolean;
  };
  templates: {
    directory: string;
    overrides: Record<string, string>;
  };
  instructions: string[];
  ignore: string[];
}

export interface LoadedConfig {
  config: OutsideInConfig;
  path: string;
  defaulted: boolean;
}
