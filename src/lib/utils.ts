import { GRAPH_VERSION, ROOT_NODE_ID } from "./constants";
import type {
  ConnectionDraft,
  GraphDocument,
  PersonDraft,
  PersonNode,
  RelationshipEdge,
} from "../types";

export function createId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function parseCommaList(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function toPersonDraft(node?: PersonNode): PersonDraft {
  return {
    id: node?.id,
    name: node?.name ?? "",
    type: node?.type ?? "student",
    age: node?.age ?? 18,
    interestsText: node?.interests.join(", ") ?? "",
    startupsText: node?.startupsBuilt.join(", ") ?? "",
    background: node?.background ?? "",
    university: node?.studentInfo?.university ?? "",
    major: node?.studentInfo?.major ?? "",
    year: node?.studentInfo?.year ?? "",
    company: node?.nonStudentInfo?.company ?? "",
    currentPosition: node?.nonStudentInfo?.currentPosition ?? "",
  };
}

export function toConnectionDraft(edge?: RelationshipEdge): ConnectionDraft {
  return {
    id: edge?.id,
    source: edge?.source ?? ROOT_NODE_ID,
    target: edge?.target ?? "",
    weight: edge?.weight ?? 1,
  };
}

export function createPersonFromDraft(
  draft: PersonDraft,
  existing?: PersonNode,
): PersonNode {
  const timestamp = nowIso();
  return {
    id: existing?.id ?? createId("person"),
    name: draft.name.trim(),
    type: draft.type,
    age: draft.age,
    interests: parseCommaList(draft.interestsText),
    startupsBuilt: parseCommaList(draft.startupsText),
    background: draft.background.trim(),
    studentInfo:
      draft.type === "student"
        ? {
            university: draft.university.trim(),
            major: draft.major.trim(),
            year: draft.year.trim(),
          }
        : undefined,
    nonStudentInfo:
      draft.type === "nonStudent"
        ? {
            company: draft.company.trim(),
            currentPosition: draft.currentPosition.trim(),
          }
        : undefined,
    isRoot: existing?.isRoot ?? false,
    createdAt: existing?.createdAt ?? timestamp,
    updatedAt: timestamp,
    position: existing?.position,
  };
}

export function createEdgeFromDraft(
  draft: ConnectionDraft,
  existing?: RelationshipEdge,
): RelationshipEdge {
  const timestamp = nowIso();
  return {
    id: existing?.id ?? createId("edge"),
    source: draft.source,
    target: draft.target,
    weight: draft.weight,
    createdAt: existing?.createdAt ?? timestamp,
    updatedAt: timestamp,
  };
}

export function withUpdatedNodePosition(
  document: GraphDocument,
  positions: Record<string, { x: number; y: number }>,
): GraphDocument {
  return {
    ...document,
    nodes: document.nodes.map((node) => ({
      ...node,
      position: positions[node.id] ?? node.position,
    })),
  };
}

export function emptyDocument(): GraphDocument {
  return {
    version: GRAPH_VERSION,
    nodes: [],
    edges: [],
  };
}
