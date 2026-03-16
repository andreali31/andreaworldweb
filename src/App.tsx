import { useEffect, useState } from "react";
import { GraphCanvas } from "./components/GraphCanvas";
import { InspectorPanel } from "./components/InspectorPanel";
import { Legend } from "./components/Legend";
import { SearchFilterBar } from "./components/SearchFilterBar";
import { useGraphStore } from "./store/useGraphStore";

function QuickActions(): JSX.Element {
  const openPersonPanel = useGraphStore((state) => state.openPersonPanel);
  const openConnectionPanel = useGraphStore((state) => state.openConnectionPanel);

  return (
    <div className="quick-actions">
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
  );
}

function MobileInspectorToggle(): JSX.Element {
  const [open, setOpen] = useState(false);
  const selectedNodeId = useGraphStore((state) => state.selectedNodeId);
  const selectedEdgeId = useGraphStore((state) => state.selectedEdgeId);

  useEffect(() => {
    if (selectedNodeId || selectedEdgeId) {
      setOpen(true);
    }
  }, [selectedEdgeId, selectedNodeId]);

  return (
    <>
      <button
        type="button"
        className="mobile-inspector-toggle"
        onClick={() => setOpen((current) => !current)}
      >
        {open ? "Hide details" : "Show details"}
      </button>
      <div className={`mobile-drawer ${open ? "mobile-drawer--open" : ""}`}>
        <InspectorPanel />
      </div>
    </>
  );
}

export default function App(): JSX.Element {
  const initialize = useGraphStore((state) => state.initialize);
  const notice = useGraphStore((state) => state.notice);
  const clearNotice = useGraphStore((state) => state.clearNotice);

  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <div className="app-shell">
      <div className="background">
        <div className="background__mesh background__mesh--one" />
        <div className="background__mesh background__mesh--two" />
        <div className="background__grain" />
      </div>

      <SearchFilterBar />

      {notice ? (
        <div className="notice glass">
          <p>{notice}</p>
          <button type="button" className="icon-button" onClick={clearNotice}>
            Dismiss
          </button>
        </div>
      ) : null}

      <main className="workspace">
        <section className="map-stage glass">
          <QuickActions />
          <GraphCanvas />
          <Legend />
        </section>

        <aside className="desktop-inspector">
          <InspectorPanel />
        </aside>
      </main>

      <MobileInspectorToggle />
    </div>
  );
}
