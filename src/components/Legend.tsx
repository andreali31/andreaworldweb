import { EDGE_COLORS, EDGE_LABELS } from "../lib/constants";
import type { RelationshipWeight } from "../types";

const weights: RelationshipWeight[] = [1, 0.5, -1];

export function Legend(): JSX.Element {
  return (
    <aside className="legend glass">
      <div>
        <span className="eyebrow">Legend</span>
        <h2>Signal</h2>
      </div>
      <div className="legend__items">
        {weights.map((weight) => (
          <div key={weight} className="legend__item">
            <span
              className="legend__swatch"
              style={{ backgroundColor: EDGE_COLORS[weight] }}
            />
            <span>{EDGE_LABELS[weight]}</span>
          </div>
        ))}
      </div>
      <p className="legend__caption">
        Root is pinned near center. Hover highlights its immediate orbit.
      </p>
    </aside>
  );
}
