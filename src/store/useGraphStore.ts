import { create } from "zustand";
import { ROOT_NODE_ID } from "../lib/constants";
import { loadDocument, saveDocument } from "../lib/storage";
import {
  createEdgeFromDraft,
  createPersonFromDraft,
  toConnectionDraft,
  toPersonDraft,
  withUpdatedNodePosition,
} from "../lib/utils";
import { validateConnectionDraft, validatePersonDraft } from "../lib/validation";
import type {
  ConnectionDraft,
  FilterState,
  GraphDocument,
  PersonDraft,
  ReciprocalConnectionDraft,
} from "../types";

type PanelMode = "person" | "connection" | "reciprocalConnection" | null;

interface GraphState {
  document: GraphDocument;
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  hoveredNodeId: string | null;
  searchQuery: string;
  filters: FilterState;
  panelMode: PanelMode;
  panelSeed: PersonDraft | ConnectionDraft | ReciprocalConnectionDraft | null;
  notice: string | null;
  autosaveLabel: string;
  initialize: () => void;
  setSearchQuery: (value: string) => void;
  setFilters: (filters: Partial<FilterState>) => void;
  selectNode: (nodeId: string | null) => void;
  selectEdge: (edgeId: string | null) => void;
  setHoveredNodeId: (nodeId: string | null) => void;
  openPersonPanel: (nodeId?: string) => void;
  openConnectionPanel: (edgeId?: string) => void;
  openReciprocalConnectionPanel: (personId: string) => void;
  closePanel: () => void;
  savePerson: (
    draft: PersonDraft,
  ) => { ok: boolean; message?: string; personId?: string; isNew?: boolean };
  saveConnection: (draft: ConnectionDraft) => { ok: boolean; message?: string };
  saveReciprocalConnection: (
    draft: ReciprocalConnectionDraft,
  ) => { ok: boolean; message?: string };
  deleteSelectedNode: () => { ok: boolean; message: string };
  deleteSelectedEdge: () => { ok: boolean; message: string };
  importDocument: (document: GraphDocument) => void;
  exportDocument: () => GraphDocument;
  updateNodePositions: (positions: Record<string, { x: number; y: number }>) => void;
  clearNotice: () => void;
}

let autosaveHandle: number | undefined;

function scheduleSave(document: GraphDocument, set: (partial: Partial<GraphState>) => void) {
  window.clearTimeout(autosaveHandle);
  set({ autosaveLabel: "Saving..." });
  autosaveHandle = window.setTimeout(() => {
    saveDocument(document);
    set({ autosaveLabel: "Saved locally" });
  }, 280);
}

export const useGraphStore = create<GraphState>((set, get) => ({
  document: { version: 1, nodes: [], edges: [] },
  selectedNodeId: ROOT_NODE_ID,
  selectedEdgeId: null,
  hoveredNodeId: null,
  searchQuery: "",
  filters: { type: "all", interest: "", weight: "all" },
  panelMode: null,
  panelSeed: null,
  notice: null,
  autosaveLabel: "Local only",
  initialize: () => {
    const { document, notice } = loadDocument();
    set({
      document,
      selectedNodeId: ROOT_NODE_ID,
      selectedEdgeId: null,
      notice: notice ?? null,
      autosaveLabel: "Loaded locally",
    });
  },
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setFilters: (filters) =>
    set((state) => ({ filters: { ...state.filters, ...filters } })),
  selectNode: (selectedNodeId) =>
    set({
      selectedNodeId,
      selectedEdgeId: null,
    }),
  selectEdge: (selectedEdgeId) =>
    set({
      selectedEdgeId,
      selectedNodeId: null,
    }),
  setHoveredNodeId: (hoveredNodeId) => set({ hoveredNodeId }),
  openPersonPanel: (nodeId) => {
    const node = get().document.nodes.find((entry) => entry.id === nodeId);
    set({
      panelMode: "person",
      panelSeed: toPersonDraft(node),
      selectedNodeId: nodeId ?? get().selectedNodeId,
      selectedEdgeId: null,
    });
  },
  openConnectionPanel: (edgeId) => {
    const edge = get().document.edges.find((entry) => entry.id === edgeId);
    set({
      panelMode: "connection",
      panelSeed: toConnectionDraft(edge),
      selectedEdgeId: edgeId ?? get().selectedEdgeId,
      selectedNodeId: edge ? null : get().selectedNodeId,
    });
  },
  openReciprocalConnectionPanel: (personId) => {
    const exists = get().document.nodes.some((entry) => entry.id === personId);
    if (!exists) return;
    set({
      panelMode: "reciprocalConnection",
      panelSeed: {
        personId,
        counterpartId: "",
        weight: 1,
      },
      selectedNodeId: personId,
      selectedEdgeId: null,
    });
  },
  closePanel: () => set({ panelMode: null, panelSeed: null }),
  savePerson: (draft) => {
    const error = validatePersonDraft(draft);
    if (error) return { ok: false, message: error };

    const state = get();
    const existing = state.document.nodes.find((node) => node.id === draft.id);
    const nextNode = createPersonFromDraft(draft, existing);
    const document = {
      ...state.document,
      nodes: existing
        ? state.document.nodes.map((node) => (node.id === existing.id ? nextNode : node))
        : [...state.document.nodes, nextNode],
    };

    set({
      document,
      panelMode: existing ? null : "reciprocalConnection",
      panelSeed: existing
        ? null
        : {
            personId: nextNode.id,
            counterpartId: "",
            weight: 1,
          },
      selectedNodeId: nextNode.id,
      selectedEdgeId: null,
      notice: null,
    });
    scheduleSave(document, set);
    return { ok: true, personId: nextNode.id, isNew: !existing };
  },
  saveConnection: (draft) => {
    const error = validateConnectionDraft(draft, get().document.edges);
    if (error) return { ok: false, message: error };

    const state = get();
    const existing = state.document.edges.find((edge) => edge.id === draft.id);
    const nextEdge = createEdgeFromDraft(draft, existing);
    const document = {
      ...state.document,
      edges: existing
        ? state.document.edges.map((edge) => (edge.id === existing.id ? nextEdge : edge))
        : [...state.document.edges, nextEdge],
    };

    set({
      document,
      panelMode: null,
      panelSeed: null,
      selectedEdgeId: nextEdge.id,
      selectedNodeId: null,
      notice: null,
    });
    scheduleSave(document, set);
    return { ok: true };
  },
  saveReciprocalConnection: (draft) => {
    const forward: ConnectionDraft = {
      source: draft.personId,
      target: draft.counterpartId,
      weight: draft.weight,
    };
    const backward: ConnectionDraft = {
      source: draft.counterpartId,
      target: draft.personId,
      weight: draft.weight,
    };

    const state = get();
    const forwardError = validateConnectionDraft(forward, state.document.edges);
    if (forwardError) return { ok: false, message: forwardError };

    const backwardError = validateConnectionDraft(backward, state.document.edges);
    if (backwardError) return { ok: false, message: backwardError };

    const nextEdges = [
      ...state.document.edges,
      createEdgeFromDraft(forward),
      createEdgeFromDraft(backward),
    ];
    const document = {
      ...state.document,
      edges: nextEdges,
    };

    set({
      document,
      panelMode: null,
      panelSeed: null,
      selectedNodeId: draft.personId,
      selectedEdgeId: null,
      notice: null,
    });
    scheduleSave(document, set);
    return { ok: true };
  },
  deleteSelectedNode: () => {
    const state = get();
    const nodeId = state.selectedNodeId;
    if (!nodeId) return { ok: false, message: "No person selected." };
    if (nodeId === ROOT_NODE_ID) {
      return { ok: false, message: "The root node cannot be deleted." };
    }

    const document = {
      ...state.document,
      nodes: state.document.nodes.filter((node) => node.id !== nodeId),
      edges: state.document.edges.filter(
        (edge) => edge.source !== nodeId && edge.target !== nodeId,
      ),
    };

    set({
      document,
      selectedNodeId: ROOT_NODE_ID,
      selectedEdgeId: null,
      panelMode: null,
      panelSeed: null,
      notice: null,
    });
    scheduleSave(document, set);
    return { ok: true, message: "Person removed with connected relationships." };
  },
  deleteSelectedEdge: () => {
    const state = get();
    const edgeId = state.selectedEdgeId;
    if (!edgeId) return { ok: false, message: "No relationship selected." };

    const document = {
      ...state.document,
      edges: state.document.edges.filter((edge) => edge.id !== edgeId),
    };

    set({
      document,
      selectedEdgeId: null,
      selectedNodeId: ROOT_NODE_ID,
      panelMode: null,
      panelSeed: null,
      notice: null,
    });
    scheduleSave(document, set);
    return { ok: true, message: "Relationship removed." };
  },
  importDocument: (document) => {
    set({
      document,
      selectedNodeId: ROOT_NODE_ID,
      selectedEdgeId: null,
      panelMode: null,
      panelSeed: null,
      notice: "Imported graph JSON.",
    });
    scheduleSave(document, set);
  },
  exportDocument: () => get().document,
  updateNodePositions: (positions) => {
    const document = withUpdatedNodePosition(get().document, positions);
    set({ document });
    scheduleSave(document, set);
  },
  clearNotice: () => set({ notice: null }),
}));
