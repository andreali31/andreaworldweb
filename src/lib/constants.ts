import type { RelationshipWeight } from "../types";

export const STORAGE_KEY = "aww.relationship-map.document";
export const STORAGE_NOTICE_KEY = "aww.relationship-map.notice-dismissed";
export const GRAPH_VERSION = 1;
export const ROOT_NODE_ID = "owner";

export const EDGE_LABELS: Record<RelationshipWeight, string> = {
  1: "Strong alignment",
  0.5: "Neutral / mixed",
  [-1]: "Friction",
};

export const EDGE_COLORS: Record<RelationshipWeight, string> = {
  1: "#2fe08f",
  0.5: "#f6c760",
  [-1]: "#ff6a7a",
};
