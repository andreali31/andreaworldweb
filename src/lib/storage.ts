import { STORAGE_KEY } from "./constants";
import { sampleDocument } from "./sampleData";
import { normalizeImport } from "./validation";
import type { GraphDocument } from "../types";

export function loadDocument(): { document: GraphDocument; notice?: string } {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return { document: sampleDocument };
  }

  try {
    const parsed = JSON.parse(raw) as unknown;
    const result = normalizeImport(parsed);
    if (!result.ok || !result.document) {
      return {
        document: sampleDocument,
        notice: "Stored graph was corrupted. Loaded seeded sample data instead.",
      };
    }

    return { document: result.document };
  } catch {
    return {
      document: sampleDocument,
      notice: "Stored graph could not be read. Loaded seeded sample data instead.",
    };
  }
}

export function saveDocument(document: GraphDocument): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(document));
}
