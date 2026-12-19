"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { GraphView, circlePoints, edgeKey, type Edge } from "./graphParts";

const POS = circlePoints(6, 110, 105, 75);
type Pair = { name: string; g: Edge[]; h: Edge[] };
const prism: Edge[] = [[0, 1], [1, 2], [2, 0], [3, 4], [4, 5], [5, 3], [0, 3], [1, 4], [2, 5]];
const PAIRS: Record<string, Pair> = {
  hexagon: {
    name: "two drawings of a 6-cycle",
    g: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]],
    h: [[0, 2], [2, 4], [4, 1], [1, 3], [3, 5], [5, 0]],
  },
  prism: {
    name: "two drawings of the prism",
    g: prism,
    h: [[0, 2], [2, 4], [4, 0], [1, 3], [3, 5], [5, 1], [0, 1], [2, 3], [4, 5]],
  },
  k33: { name: "prism and K3,3", g: prism, h: [[0, 1], [0, 3], [0, 5], [2, 1], [2, 3], [2, 5], [4, 1], [4, 3], [4, 5]] },
};

const PERMS: number[][] = [];
(function build(prefix: number[]) {
  if (prefix.length === 6) {
    PERMS.push(prefix);
    return;
  }
  for (let v = 0; v < 6; v++) if (!prefix.includes(v)) build([...prefix, v]);
})([]);

const L = "abcdef";

/** Rosen 10.3: try bijections between two graphs, and compare invariants. */
export function GraphIsomorphism() {
  const [key, setKey] = useState("hexagon");
  const [idx, setIdx] = useState(1);
  const { g, h } = PAIRS[key];
  const f = PERMS[idx - 1];
  const hSet = new Set(h.map(([a, b]) => edgeKey(a, b)));
  const bad = g.filter(([a, b]) => !hSet.has(edgeKey(f[a], f[b])));
  const good = new Set(g.filter(([a, b]) => hSet.has(edgeKey(f[a], f[b]))).map(([a, b]) => edgeKey(a, b)));
  const firstIso = PERMS.findIndex((p) => g.every(([a, b]) => hSet.has(edgeKey(p[a], p[b]))));
  const deg = (E: Edge[]) => [0, 1, 2, 3, 4, 5].map((v) => E.filter(([a, b]) => a === v || b === v).length).sort().join(", ");
  const triangles = (E: Edge[]) => {
    const s = new Set(E.map(([a, b]) => edgeKey(a, b)));
    let t = 0;
    for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) for (let c = b + 1; c < 6; c++) if (s.has(edgeKey(a, b)) && s.has(edgeKey(b, c)) && s.has(edgeKey(a, c))) t++;
    return t;
  };
  return (
    <Viz label="Isomorphism">
      <Controls>
        <Choice
          label="graphs"
          options={Object.entries(PAIRS).map(([value, p]) => ({ value, label: p.name }))}
          value={key}
          onChange={(v) => {
            setKey(v);
            setIdx(1);
          }}
        />
      </Controls>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8 }}>
        <div style={{ flex: "1 1 200px", maxWidth: 240 }}>
          <GraphView pos={POS} edges={g} width={220} height={210} hotEdges={good} ariaLabel="graph G" />
          <div className="mono-line" style={{ textAlign: "center" }}>G, vertices 1 to 6</div>
        </div>
        <div style={{ flex: "1 1 200px", maxWidth: 240 }}>
          <GraphView pos={POS} labels={L.split("")} edges={h} width={220} height={210} ariaLabel="graph H" />
          <div className="mono-line" style={{ textAlign: "center" }}>H, vertices a to f</div>
        </div>
      </div>
      <Controls>
        <Stepper label="bijection" value={idx} min={1} max={720} onChange={setIdx} />
        <button type="button" className="viz-button" disabled={firstIso < 0} onClick={() => setIdx(firstIso + 1)}>
          find an isomorphism
        </button>
      </Controls>
      <Readout>
        {`f: ${f.map((y, x) => `${x + 1}→${L[y]}`).join(", ")}. It sends ${g.length - bad.length} of the ${g.length} edges of G to edges of H (drawn thick)${
          bad.length === 0 ? ", so f is an isomorphism." : `; it fails on ${bad.map(([a, b]) => `${a + 1}${b + 1}`).join(", ")}.`
        } Invariants: G has degrees ${deg(g)} and ${triangles(g)} triangles; H has degrees ${deg(h)} and ${triangles(h)} triangles.${
          firstIso < 0 ? " No bijection works: the triangle counts differ, so the graphs are not isomorphic." : ""
        }`}
      </Readout>
    </Viz>
  );
}
