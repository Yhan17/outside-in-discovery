import type { ClaimStatus } from "./evidence.js";

export type ArchitectureElementType =
  | "person"
  | "software_system"
  | "container"
  | "component"
  | "code_element"
  | "deployment_node"
  | "infrastructure_node";

export type ArchitectureViewKind =
  | "context"
  | "container"
  | "component"
  | "code"
  | "dynamic"
  | "deployment";

export interface ArchitectureElement {
  id: string;
  type: ArchitectureElementType;
  name: string;
  responsibility: string;
  technology?: string;
  parentId?: string;
  evidenceIds: string[];
  status: ClaimStatus;
  confidence: number;
}

export interface ArchitectureRelationship {
  id: string;
  sourceId: string;
  targetId: string;
  description: string;
  technology?: string;
  protocol?: string;
  synchronous?: boolean;
  evidenceIds: string[];
  status: ClaimStatus;
  confidence: number;
}

export interface DynamicStep {
  order: number;
  relationshipId: string;
  description?: string;
}

export interface ArchitectureView {
  id: string;
  kind: ArchitectureViewKind;
  title: string;
  description: string;
  scopeId: string;
  elementIds: string[];
  relationshipIds: string[];
  environment?: string;
  dynamicSteps?: DynamicStep[];
}

export interface ArchitectureModel {
  schemaVersion: number;
  generatedAt: string;
  commit: string;
  elements: ArchitectureElement[];
  relationships: ArchitectureRelationship[];
  views: ArchitectureView[];
}
