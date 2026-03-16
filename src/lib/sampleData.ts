import { GRAPH_VERSION, ROOT_NODE_ID } from "./constants";
import type { GraphDocument } from "../types";

const timestamp = "2026-03-15T22:45:00.000Z";

export const sampleDocument: GraphDocument = {
  version: GRAPH_VERSION,
  nodes: [
    {
      id: ROOT_NODE_ID,
      name: "Andrea Li",
      type: "student",
      age: 21,
      interests: ["founders", "systems", "climate", "design"],
      startupsBuilt: ["Bionic Reader", "Substacl"],
      background:
        "Caltech student organizing ambitious people across research, startups, and creative projects.",
      studentInfo: {
        university: "Caltech",
        major: "Computer Science",
        year: "Sophomore",
      },
      isRoot: true,
      createdAt: timestamp,
      updatedAt: timestamp,
      position: { x: 0, y: 0 },
    }
  ],
  edges: [],
};
