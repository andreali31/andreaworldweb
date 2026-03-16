# Relationship Vector Map Design

Date: 2026-03-15

## Goal

Build a standalone React web app for a personal relationship vector map. The app should feel like an exploratory map rather than an admin dashboard or node editor. It should support a few hundred people smoothly, center on a guaranteed root node representing the owner, and make it easy to add, edit, inspect, and remove people and relationships.

## Product Constraints

- The app lives in its own folder, separate from existing projects.
- The map represents only one owner's perspective.
- The owner/root node must always exist and cannot be deleted.
- Desktop uses a persistent right-side inspector.
- Mobile uses a drawer version of the inspector.
- The first version should optimize for graphs in the hundreds, not thousands.

## Recommended Technical Approach

Use `Sigma.js` with `graphology` inside a React + TypeScript single-page app.

### Why this approach

- Better fit for an exploratory relationship map than a flowchart-style editor.
- Strong pan/zoom performance for graphs in the hundreds.
- Canvas/WebGL rendering avoids the overhead of many DOM-rendered nodes.
- Supports force-directed layouts and interactive graph behaviors cleanly.

### Alternatives considered

1. `Cytoscape.js`
   - Strong graph capabilities and mature ecosystem.
   - Slightly more likely to feel like a graph tool unless the surrounding product shell is heavily customized.
2. `React Flow`
   - Easier custom node UI and CRUD-oriented editing.
   - Less aligned with the desired "beautiful exploratory map" feel and less ideal for denser graphs.

## Architecture

The app should have two layers:

1. A graph engine layer for graph data, layout state, selection state, and mutations.
2. A UI shell layer for forms, inspector, filters, search, legend, import/export, and local persistence.

### App shell

- Full-screen graph canvas as the primary surface.
- Floating top control bar for search, filters, import/export, and add actions.
- Persistent inspector panel on desktop.
- Drawer inspector on mobile.
- Compact forms in floating panels or overlays rather than route changes.

## Data Model

Persist the full map as a versioned JSON document so a backend can be added later without rewriting the shape.

### `PersonNode`

- `id: string`
- `name: string`
- `type: "student" | "nonStudent"`
- `age: number`
- `interests: string[]`
- `startupsBuilt: string[]`
- `background: string`
- `studentInfo?: { university: string; major: string; year: string }`
- `nonStudentInfo?: { company: string; currentPosition: string }`
- `isRoot: boolean`
- `createdAt: string`
- `updatedAt: string`

### `RelationshipEdge`

- `id: string`
- `source: string`
- `target: string`
- `weight: 1 | 0.5 | -1`
- `createdAt: string`
- `updatedAt: string`

### Graph document

- `version: number`
- `nodes: PersonNode[]`
- `edges: RelationshipEdge[]`

## Interaction Design

The graph should behave like a living constellation.

### Core behavior

- The root node is always present and visually emphasized.
- The root remains near the center once layout settles.
- A force-directed layout keeps clusters readable.
- Users can drag nodes manually.
- After drag release, the layout should gently rebalance rather than snap.

### Primary interactions

- Click node to select and open inspector.
- Soft-center the selected node if it is off-screen.
- Hover node to highlight connected edges and fade unrelated content.
- Drag empty canvas to pan freely.
- Scroll or pinch to zoom smoothly with bounded limits.
- Click edge to inspect or edit the relationship.
- Click empty canvas to clear selection.

### CRUD flows

- "Add person" opens a type-aware form.
- "Add connection" lets the user choose source, target, and weight.
- Inspector is the main place for editing and deletion.
- Deleting a node removes connected edges after confirmation.
- Deleting an edge is available directly from edge inspector state.

### Readability at scale

- Search selects and jumps to a person by name.
- Filters fade non-matching content rather than removing it.
- Labels remain smart:
  - Always show the root label.
  - Always show the selected label.
  - Show nearby labels when zoomed in.
  - Hide distant labels when zoomed out.

## Visual Design

Use a dark or neutral modern theme with a spatial, atmospheric feel.

### Visual direction

- Background uses layered gradients, low-contrast texture, and subtle radial light.
- The graph should feel immersive, calm, and polished.
- Avoid dashboard panels, tables, or back-office styling.

### Typography

- One expressive heading face for titles.
- One clean, highly legible sans-serif for controls and body text.
- Spacing and text density should remain restrained.

### Node styling

- Avoid plain default circles.
- Nodes should use a refined orb or capsule treatment.
- Include subtle glow, type indication, and clear hover/selected states.
- The root node must stand out with larger scale and a stronger halo/accent.

### Edge styling

- `1` maps to green.
- `0.5` maps to yellow.
- `-1` maps to red.
- Edge animation should be subtle and mostly reserved for hover/selection.

### UI chrome

- Floating translucent panels.
- Minimal persistent controls.
- Smooth transitions for hover, zoom, drag, and selection.

## State Management

Use a top-level client store. `Zustand` is the recommended choice.

### Why Zustand

- Keeps graph mutations, selection, filters, and persistence logic centralized.
- Avoids prop-drilling across graph canvas, forms, and inspector.
- Easier to maintain than a deeply nested context/reducer setup for this interaction-heavy app.

### State responsibilities

- Graph document
- Selected node/edge
- Search query
- Active filters
- UI panel visibility
- Autosave status

## Persistence and Import/Export

Start with localStorage persistence.

### Persistence behavior

- Seed initial sample data on first load.
- Debounce autosave writes.
- Hydrate from localStorage on load.
- Store schema version for future migration support.

### Import/export

- Export current graph as JSON.
- Import a JSON file into the current schema.
- Validate document shape and version before accepting import.
- Show a clear error if the file is malformed.

## Validation and Guardrails

- Root node cannot be deleted.
- Root node always exists.
- Self-edges are disallowed.
- Duplicate directed edges with the same source and target are disallowed.
- Student-specific required fields must be enforced.
- Non-student-specific required fields must be enforced.
- Corrupted localStorage should fall back to seeded sample data with a visible notice.

## Suggested Component Structure

- `AppShell`
- `GraphCanvas`
- `InspectorPanel`
- `PersonForm`
- `ConnectionForm`
- `SearchFilterBar`
- `Legend`
- `sampleData`
- `storage`
- `types`
- `graphMutations`

## Sample Data Requirements

Provide a sensible seeded graph including:

- The root node representing the owner.
- Several student nodes.
- Several non-student nodes.
- A mix of positive, neutral, and negative directed relationships.
- Enough variation to demonstrate clustering, inspector details, filters, and legend behavior.

## Testing Strategy

Prioritize tests for logic-heavy areas.

### Unit/integration coverage

- Graph mutation helpers
- Type-specific form validation
- Weight-to-color mapping
- Selection behavior
- Filter behavior
- Persistence and hydration
- Import/export schema validation

### Manual verification focus

- Smooth pan/zoom behavior
- Dragging without layout instability
- Inspector usability on desktop and mobile
- Readability with a few hundred nodes

## Implementation Notes

- Build as a standalone React app in a new folder.
- Favor clean separation between graph engine concerns and UI concerns.
- Keep the codebase ready for later backend integration without introducing premature server complexity.
- The experience should prioritize aesthetics, spatial clarity, and interaction smoothness over CRUD density.
