import { EDGE_COLORS, EDGE_LABELS } from "../lib/constants";
import { useGraphStore } from "../store/useGraphStore";
import { ConnectionForm } from "./ConnectionForm";
import { PersonForm } from "./PersonForm";
import { ReciprocalConnectionForm } from "./ReciprocalConnectionForm";

export function InspectorPanel(): JSX.Element {
  const {
    nodes,
    edges,
    selectedNodeId,
    selectedEdgeId,
    panelMode,
    panelSeed,
    openPersonPanel,
    openConnectionPanel,
    deleteSelectedNode,
    deleteSelectedEdge,
  } = useGraphStore((state) => ({
    nodes: state.document.nodes,
    edges: state.document.edges,
    selectedNodeId: state.selectedNodeId,
    selectedEdgeId: state.selectedEdgeId,
    panelMode: state.panelMode,
    panelSeed: state.panelSeed,
    openPersonPanel: state.openPersonPanel,
    openConnectionPanel: state.openConnectionPanel,
    deleteSelectedNode: state.deleteSelectedNode,
    deleteSelectedEdge: state.deleteSelectedEdge,
  }));

  if (panelMode === "person" && panelSeed && "name" in panelSeed) {
    return (
      <section className="inspector glass">
        <PersonForm draft={panelSeed} />
      </section>
    );
  }

  if (panelMode === "connection" && panelSeed && "source" in panelSeed) {
    return (
      <section className="inspector glass">
        <ConnectionForm draft={panelSeed} />
      </section>
    );
  }

  if (
    panelMode === "reciprocalConnection" &&
    panelSeed &&
    "personId" in panelSeed
  ) {
    return (
      <section className="inspector glass">
        <ReciprocalConnectionForm draft={panelSeed} />
      </section>
    );
  }

  const selectedNode = nodes.find((node) => node.id === selectedNodeId) ?? null;
  const selectedEdge = edges.find((edge) => edge.id === selectedEdgeId) ?? null;

  if (selectedNode) {
    const linkedEdges = edges.filter(
      (edge) => edge.source === selectedNode.id || edge.target === selectedNode.id,
    );

    return (
      <section className="inspector glass">
        <div className="inspector__section">
          <span className="eyebrow">{selectedNode.isRoot ? "Root node" : selectedNode.type}</span>
          <h2>{selectedNode.name}</h2>
          <p>{selectedNode.background}</p>
        </div>

        <div className="inspector__section">
          <h3>Profile</h3>
          <dl className="facts">
            <div>
              <dt>Age</dt>
              <dd>{selectedNode.age}</dd>
            </div>
            {selectedNode.type === "student" && selectedNode.studentInfo ? (
              <>
                <div>
                  <dt>University</dt>
                  <dd>{selectedNode.studentInfo.university}</dd>
                </div>
                <div>
                  <dt>Major</dt>
                  <dd>{selectedNode.studentInfo.major}</dd>
                </div>
                <div>
                  <dt>Year</dt>
                  <dd>{selectedNode.studentInfo.year}</dd>
                </div>
              </>
            ) : null}
            {selectedNode.type === "nonStudent" && selectedNode.nonStudentInfo ? (
              <>
                <div>
                  <dt>Company</dt>
                  <dd>{selectedNode.nonStudentInfo.company}</dd>
                </div>
                <div>
                  <dt>Role</dt>
                  <dd>{selectedNode.nonStudentInfo.currentPosition}</dd>
                </div>
              </>
            ) : null}
          </dl>
        </div>

        <div className="inspector__section">
          <h3>Interests</h3>
          <div className="chip-list">
            {selectedNode.interests.map((interest) => (
              <span key={interest} className="chip">
                {interest}
              </span>
            ))}
          </div>
        </div>

        {selectedNode.startupsBuilt.length > 0 ? (
          <div className="inspector__section">
            <h3>Startups built</h3>
            <div className="chip-list">
              {selectedNode.startupsBuilt.map((startup) => (
                <span key={startup} className="chip chip--accent">
                  {startup}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        <div className="inspector__section">
          <h3>Connections</h3>
          <div className="signal-list">
            {linkedEdges.map((edge) => (
              <button
                type="button"
                key={edge.id}
                className="signal-list__item"
                onClick={() => openConnectionPanel(edge.id)}
              >
                <span
                  className="legend__swatch"
                  style={{ backgroundColor: EDGE_COLORS[edge.weight] }}
                />
                <span>
                  {nodes.find((node) => node.id === edge.source)?.name} →{" "}
                  {nodes.find((node) => node.id === edge.target)?.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="button-row">
          <button
            type="button"
            className="button"
            onClick={() => openPersonPanel(selectedNode.id)}
          >
            Edit person
          </button>
          {!selectedNode.isRoot ? (
            <button
              type="button"
              className="button button--danger"
              onClick={() => {
                if (!window.confirm("Delete this person and all connected relationships?")) {
                  return;
                }
                const result = deleteSelectedNode();
                if (!result.ok) window.alert(result.message);
              }}
            >
              Delete person
            </button>
          ) : null}
        </div>
      </section>
    );
  }

  if (selectedEdge) {
    const source = nodes.find((node) => node.id === selectedEdge.source);
    const target = nodes.find((node) => node.id === selectedEdge.target);
    return (
      <section className="inspector glass">
        <div className="inspector__section">
          <span className="eyebrow">Relationship</span>
          <h2>
            {source?.name} → {target?.name}
          </h2>
          <p>
            Weight <strong>{selectedEdge.weight}</strong> means{" "}
            {EDGE_LABELS[selectedEdge.weight].toLowerCase()}.
          </p>
        </div>
        <div className="button-row">
          <button
            type="button"
            className="button"
            onClick={() => openConnectionPanel(selectedEdge.id)}
          >
            Edit relationship
          </button>
          <button
            type="button"
            className="button button--danger"
            onClick={() => {
              if (!window.confirm("Delete this relationship?")) {
                return;
              }
              const result = deleteSelectedEdge();
              if (!result.ok) window.alert(result.message);
            }}
          >
            Delete relationship
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="inspector glass inspector--empty">
      <span className="eyebrow">Inspector</span>
      <h2>Nothing selected</h2>
      <p>Click a node or edge to inspect it, or create new people and connections.</p>
      <div className="button-row">
        <button type="button" className="button" onClick={() => openPersonPanel()}>
          Add person
        </button>
        <button
          type="button"
          className="button button--ghost"
          onClick={() => openConnectionPanel()}
        >
          Add connection
        </button>
      </div>
    </section>
  );
}
