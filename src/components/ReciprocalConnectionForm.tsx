import { useMemo, useState, type FormEvent } from "react";
import { useGraphStore } from "../store/useGraphStore";
import type { ReciprocalConnectionDraft } from "../types";

interface ReciprocalConnectionFormProps {
  draft: ReciprocalConnectionDraft;
}

export function ReciprocalConnectionForm({
  draft,
}: ReciprocalConnectionFormProps): JSX.Element {
  const { nodes, saveReciprocalConnection, closePanel } = useGraphStore((state) => ({
    nodes: state.document.nodes,
    saveReciprocalConnection: state.saveReciprocalConnection,
    closePanel: state.closePanel,
  }));
  const [localDraft, setLocalDraft] = useState<ReciprocalConnectionDraft>(draft);
  const [error, setError] = useState<string | null>(null);

  const person = useMemo(
    () => nodes.find((node) => node.id === localDraft.personId) ?? null,
    [localDraft.personId, nodes],
  );
  const counterpartOptions = useMemo(
    () => nodes.filter((node) => node.id !== localDraft.personId),
    [localDraft.personId, nodes],
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = saveReciprocalConnection(localDraft);
    if (!result.ok) {
      setError(result.message ?? "Could not create reciprocal connection.");
      return;
    }
    setError(null);
  };

  return (
    <form className="editor" onSubmit={handleSubmit}>
      <div className="editor__header">
        <div>
          <span className="eyebrow">Connect new person</span>
          <h3>Create two-way relationship</h3>
        </div>
        <button type="button" className="icon-button" onClick={closePanel}>
          Skip
        </button>
      </div>

      <p className="editor__copy">
        {person?.name ?? "This person"} will be connected in both directions with the
        counterpart you choose.
      </p>

      <div className="form-grid">
        <label className="field">
          <span>New person</span>
          <input value={person?.name ?? ""} disabled />
        </label>
        <label className="field">
          <span>Connect with</span>
          <select
            value={localDraft.counterpartId}
            onChange={(event) =>
              setLocalDraft((current) => ({
                ...current,
                counterpartId: event.target.value,
              }))
            }
          >
            <option value="">Select one</option>
            {counterpartOptions.map((node) => (
              <option key={node.id} value={node.id}>
                {node.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Signal</span>
          <select
            value={localDraft.weight}
            onChange={(event) =>
              setLocalDraft((current) => ({
                ...current,
                weight: Number(event.target.value) as ReciprocalConnectionDraft["weight"],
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
        <button type="submit" className="button" disabled={!localDraft.counterpartId}>
          Add two-way connection
        </button>
      </div>
    </form>
  );
}
