import { useState, type FormEvent } from "react";
import { useGraphStore } from "../store/useGraphStore";
import type { ConnectionDraft } from "../types";

interface ConnectionFormProps {
  draft: ConnectionDraft;
}

export function ConnectionForm({ draft }: ConnectionFormProps): JSX.Element {
  const { nodes, saveConnection, closePanel } = useGraphStore((state) => ({
    nodes: state.document.nodes,
    saveConnection: state.saveConnection,
    closePanel: state.closePanel,
  }));
  const [localDraft, setLocalDraft] = useState<ConnectionDraft>(draft);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = saveConnection(localDraft);
    if (!result.ok) {
      setError(result.message ?? "Could not save relationship.");
      return;
    }
    setError(null);
  };

  return (
    <form className="editor" onSubmit={handleSubmit}>
      <div className="editor__header">
        <div>
          <span className="eyebrow">
            {localDraft.id ? "Edit relationship" : "Add relationship"}
          </span>
          <h3>Directed signal</h3>
        </div>
        <button type="button" className="icon-button" onClick={closePanel}>
          Close
        </button>
      </div>

      <div className="form-grid">
        <label className="field">
          <span>Source</span>
          <select
            value={localDraft.source}
            onChange={(event) =>
              setLocalDraft((current) => ({ ...current, source: event.target.value }))
            }
          >
            {nodes.map((node) => (
              <option key={node.id} value={node.id}>
                {node.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Target</span>
          <select
            value={localDraft.target}
            onChange={(event) =>
              setLocalDraft((current) => ({ ...current, target: event.target.value }))
            }
          >
            <option value="">Select one</option>
            {nodes.map((node) => (
              <option key={node.id} value={node.id}>
                {node.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Weight</span>
          <select
            value={localDraft.weight}
            onChange={(event) =>
              setLocalDraft((current) => ({
                ...current,
                weight: Number(event.target.value) as ConnectionDraft["weight"],
              }))
            }
          >
            <option value={1}>Strong alignment</option>
            <option value={0.5}>Neutral / mixed</option>
            <option value={-1}>Friction</option>
          </select>
        </label>
      </div>

      {error ? <p className="form-error">{error}</p> : null}

      <div className="button-row">
        <button type="submit" className="button">
          Save relationship
        </button>
      </div>
    </form>
  );
}
