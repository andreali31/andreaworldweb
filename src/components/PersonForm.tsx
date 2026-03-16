import { useState, type FormEvent } from "react";
import { useGraphStore } from "../store/useGraphStore";
import type { PersonDraft } from "../types";

interface PersonFormProps {
  draft: PersonDraft;
}

export function PersonForm({ draft }: PersonFormProps): JSX.Element {
  const savePerson = useGraphStore((state) => state.savePerson);
  const closePanel = useGraphStore((state) => state.closePanel);
  const [localDraft, setLocalDraft] = useState<PersonDraft>(draft);
  const [error, setError] = useState<string | null>(null);

  const updateDraft = (patch: Partial<PersonDraft>) =>
    setLocalDraft((current) => ({ ...current, ...patch }));

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = savePerson(localDraft);
    if (!result.ok) {
      setError(result.message ?? "Could not save person.");
      return;
    }
    setError(null);
  };

  return (
    <form className="editor" onSubmit={handleSubmit}>
      <div className="editor__header">
        <div>
          <span className="eyebrow">{localDraft.id ? "Edit person" : "Add person"}</span>
          <h3>{localDraft.id ? "Refine profile" : "New orbit"}</h3>
        </div>
        <button type="button" className="icon-button" onClick={closePanel}>
          Close
        </button>
      </div>

      <div className="form-grid">
        <label className="field">
          <span>Name</span>
          <input
            value={localDraft.name}
            onChange={(event) => updateDraft({ name: event.target.value })}
          />
        </label>
        <label className="field">
          <span>Type</span>
          <select
            value={localDraft.type}
            onChange={(event) =>
              updateDraft({ type: event.target.value as PersonDraft["type"] })
            }
          >
            <option value="student">Student</option>
            <option value="nonStudent">Non-student</option>
          </select>
        </label>
        <label className="field">
          <span>Age</span>
          <input
            type="number"
            min={1}
            value={localDraft.age}
            onChange={(event) => updateDraft({ age: Number(event.target.value) })}
          />
        </label>
        <label className="field field--wide">
          <span>Background</span>
          <textarea
            rows={4}
            value={localDraft.background}
            onChange={(event) => updateDraft({ background: event.target.value })}
          />
        </label>
        <label className="field field--wide">
          <span>Interests</span>
          <input
            placeholder="Comma-separated"
            value={localDraft.interestsText}
            onChange={(event) =>
              updateDraft({ interestsText: event.target.value })
            }
          />
        </label>
        <label className="field field--wide">
          <span>Startups built</span>
          <input
            placeholder="Comma-separated"
            value={localDraft.startupsText}
            onChange={(event) => updateDraft({ startupsText: event.target.value })}
          />
        </label>
      </div>

      {localDraft.type === "student" ? (
        <div className="form-grid">
          <label className="field">
            <span>University</span>
            <input
              value={localDraft.university}
              onChange={(event) =>
                updateDraft({ university: event.target.value })
              }
            />
          </label>
          <label className="field">
            <span>Major</span>
            <input
              value={localDraft.major}
              onChange={(event) => updateDraft({ major: event.target.value })}
            />
          </label>
          <label className="field">
            <span>Year</span>
            <input
              value={localDraft.year}
              onChange={(event) => updateDraft({ year: event.target.value })}
            />
          </label>
        </div>
      ) : (
        <div className="form-grid">
          <label className="field">
            <span>Company</span>
            <input
              value={localDraft.company}
              onChange={(event) => updateDraft({ company: event.target.value })}
            />
          </label>
          <label className="field">
            <span>Current position</span>
            <input
              value={localDraft.currentPosition}
              onChange={(event) =>
                updateDraft({ currentPosition: event.target.value })
              }
            />
          </label>
        </div>
      )}

      {error ? <p className="form-error">{error}</p> : null}

      <div className="button-row">
        <button type="submit" className="button">
          Save person
        </button>
      </div>
    </form>
  );
}
