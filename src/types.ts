export type PersonType = "student" | "nonStudent";
export type RelationshipWeight = 1 | 0.5 | -1;

export interface GraphPosition {
  x: number;
  y: number;
}

export interface PersonNode {
  id: string;
  name: string;
  type: PersonType;
  age: number;
  interests: string[];
  startupsBuilt: string[];
  background: string;
  studentInfo?: {
    university: string;
    major: string;
    year: string;
  };
  nonStudentInfo?: {
    company: string;
    currentPosition: string;
  };
  isRoot: boolean;
  createdAt: string;
  updatedAt: string;
  position?: GraphPosition;
}

export interface RelationshipEdge {
  id: string;
  source: string;
  target: string;
  weight: RelationshipWeight;
  createdAt: string;
  updatedAt: string;
}

export interface GraphDocument {
  version: number;
  nodes: PersonNode[];
  edges: RelationshipEdge[];
}

export interface PersonDraft {
  id?: string;
  name: string;
  type: PersonType;
  age: number;
  interestsText: string;
  startupsText: string;
  background: string;
  university: string;
  major: string;
  year: string;
  company: string;
  currentPosition: string;
}

export interface ConnectionDraft {
  id?: string;
  source: string;
  target: string;
  weight: RelationshipWeight;
}

export interface ReciprocalConnectionDraft {
  personId: string;
  counterpartId: string;
  weight: RelationshipWeight;
}

export interface FilterState {
  type: "all" | PersonType;
  interest: string;
  weight: "all" | RelationshipWeight;
}

export interface ImportResult {
  ok: boolean;
  message: string;
  document?: GraphDocument;
}
