import { GRAPH_VERSION, ROOT_NODE_ID } from "./constants";
import {
  createEdgeFromDraft,
  createPersonFromDraft,
  emptyDocument,
} from "./utils";
import type {
  ConnectionDraft,
  GraphDocument,
  ImportResult,
  PersonDraft,
  RelationshipEdge,
} from "../types";

export function validatePersonDraft(draft: PersonDraft): string | null {
  if (!draft.name.trim()) return "Name is required.";
  if (Number.isNaN(draft.age) || draft.age <= 0) return "Age must be valid.";
  if (!draft.background.trim()) return "Background is required.";

  if (draft.type === "student") {
    if (!draft.university.trim() || !draft.major.trim() || !draft.year.trim()) {
      return "Student details are required.";
    }
  }

  if (draft.type === "nonStudent") {
    if (!draft.company.trim() || !draft.currentPosition.trim()) {
      return "Company and position are required.";
    }
  }

  return null;
}

export function validateConnectionDraft(
  draft: ConnectionDraft,
  edges: RelationshipEdge[],
): string | null {
  if (!draft.source || !draft.target) return "Both source and target are required.";
  if (draft.source === draft.target) return "Self-connections are not allowed.";

  const duplicate = edges.some(
    (edge) =>
      edge.id !== draft.id &&
      edge.source === draft.source &&
      edge.target === draft.target,
  );

  if (duplicate) return "That directed relationship already exists.";
  return null;
}

export function normalizeImport(raw: unknown): ImportResult {
  if (!raw || typeof raw !== "object") {
    return { ok: false, message: "Imported file is not a valid JSON object." };
  }

  const candidate = raw as Partial<GraphDocument>;
  if (candidate.version !== GRAPH_VERSION) {
    return {
      ok: false,
      message: `Expected schema version ${GRAPH_VERSION}.`,
    };
  }

  if (!Array.isArray(candidate.nodes) || !Array.isArray(candidate.edges)) {
    return {
      ok: false,
      message: "Imported file must include nodes and edges arrays.",
    };
  }

  try {
    const nodes = candidate.nodes.map((node) =>
      createPersonFromDraft({
        id: (node as { id?: string }).id,
        name: (node as PersonDraft).name,
        type: (node as PersonDraft).type,
        age: Number((node as PersonDraft).age),
        interestsText: Array.isArray((node as { interests?: string[] }).interests)
          ? (node as { interests: string[] }).interests.join(", ")
          : "",
        startupsText: Array.isArray(
          (node as { startupsBuilt?: string[] }).startupsBuilt,
        )
          ? (node as { startupsBuilt: string[] }).startupsBuilt.join(", ")
          : "",
        background: (node as PersonDraft).background,
        university:
          (node as { studentInfo?: { university?: string } }).studentInfo
            ?.university ?? "",
        major:
          (node as { studentInfo?: { major?: string } }).studentInfo?.major ?? "",
        year:
          (node as { studentInfo?: { year?: string } }).studentInfo?.year ?? "",
        company:
          (node as { nonStudentInfo?: { company?: string } }).nonStudentInfo
            ?.company ?? "",
        currentPosition:
          (node as { nonStudentInfo?: { currentPosition?: string } }).nonStudentInfo
            ?.currentPosition ?? "",
      }),
    );

    const rootCount = nodes.filter((node) => node.isRoot || node.id === ROOT_NODE_ID).length;
    if (rootCount === 0) {
      return { ok: false, message: "Imported file must include the root node." };
    }

    const edges = candidate.edges.map((edge) =>
      createEdgeFromDraft({
        id: (edge as { id?: string }).id,
        source: (edge as ConnectionDraft).source,
        target: (edge as ConnectionDraft).target,
        weight: (edge as ConnectionDraft).weight,
      }),
    );

    return {
      ok: true,
      message: "Import successful.",
      document: {
        version: GRAPH_VERSION,
        nodes: nodes.map((node) => ({
          ...node,
          isRoot: node.id === ROOT_NODE_ID || node.isRoot,
        })),
        edges,
      },
    };
  } catch {
    return { ok: false, message: "Imported file could not be normalized." };
  }
}

export function fallbackDocument(): GraphDocument {
  return emptyDocument();
}
