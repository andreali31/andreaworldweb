import type { ChangeEvent } from "react";
import { useRef } from "react";
import { normalizeImport } from "../lib/validation";
import { useGraphStore } from "../store/useGraphStore";

export function SearchFilterBar(): JSX.Element {
  const {
    document,
    searchQuery,
    filters,
    autosaveLabel,
    setSearchQuery,
    setFilters,
    openPersonPanel,
    openConnectionPanel,
    importDocument,
  } = useGraphStore((state) => ({
    document: state.document,
    searchQuery: state.searchQuery,
    filters: state.filters,
    autosaveLabel: state.autosaveLabel,
    setSearchQuery: state.setSearchQuery,
    setFilters: state.setFilters,
    openPersonPanel: state.openPersonPanel,
    openConnectionPanel: state.openConnectionPanel,
    importDocument: state.importDocument,
  }));
  const fileInputRef = useRef<HTMLInputElement>(null);

  const interests = Array.from(
    new Set(document.nodes.flatMap((node) => node.interests)),
  ).sort((left, right) => left.localeCompare(right));

  const handleImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = normalizeImport(JSON.parse(text));
      if (result.ok && result.document) {
        importDocument(result.document);
      } else {
        window.alert(result.message);
      }
    } catch {
      window.alert("The selected file is not valid JSON.");
    }
    event.target.value = "";
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(document, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = window.document.createElement("a");
    link.href = url;
    link.download = "relationship-map.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="topbar">
      <div className="topbar__title">
        <span className="eyebrow">AWW</span>
        <div>
          <h1>Relationship Vector Map</h1>
          <p>Explore people, clusters, and directional sentiment.</p>
        </div>
      </div>

      <div className="topbar__controls">
        <label className="field field--search">
          <span>Search</span>
          <input
            type="search"
            placeholder="Find a person"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
        </label>

        <label className="field">
          <span>Type</span>
          <select
            value={filters.type}
            onChange={(event) =>
              setFilters({ type: event.target.value as typeof filters.type })
            }
          >
            <option value="all">All</option>
            <option value="student">Students</option>
            <option value="nonStudent">Non-students</option>
          </select>
        </label>

        <label className="field">
          <span>Interest</span>
          <select
            value={filters.interest}
            onChange={(event) => setFilters({ interest: event.target.value })}
          >
            <option value="">All</option>
            {interests.map((interest) => (
              <option key={interest} value={interest}>
                {interest}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Signal</span>
          <select
            value={String(filters.weight)}
            onChange={(event) =>
              setFilters({
                weight:
                  event.target.value === "all"
                    ? "all"
                    : (Number(event.target.value) as typeof filters.weight),
              })
            }
          >
            <option value="all">All</option>
            <option value="1">Strong alignment</option>
            <option value="0.5">Neutral / mixed</option>
            <option value="-1">Friction</option>
          </select>
        </label>

        <div className="button-row">
          <button type="button" className="button button--ghost" onClick={() => openPersonPanel()}>
            Add person
          </button>
          <button
            type="button"
            className="button button--ghost"
            onClick={() => openConnectionPanel()}
          >
            Add connection
          </button>
          <button type="button" className="button" onClick={handleExport}>
            Export JSON
          </button>
          <button
            type="button"
            className="button button--ghost"
            onClick={() => fileInputRef.current?.click()}
          >
            Import
          </button>
          <input
            ref={fileInputRef}
            hidden
            type="file"
            accept="application/json"
            onChange={handleImport}
          />
        </div>
      </div>

      <div className="topbar__meta">
        <span>{document.nodes.length} people</span>
        <span>{document.edges.length} links</span>
        <span>{autosaveLabel}</span>
      </div>
    </div>
  );
}
