"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { maximumMatching, type BEdge } from "./matchParts";

type P = { left: string[]; right: string[]; edges: BEdge[]; note: string };
const PRESETS: Record<string, P> = {
  support: {
    left: ["Ping", "Quiggley", "Ruiz", "Sitea"],
    right: ["hardware", "software", "networking", "wireless"],
    edges: [[0, 0], [0, 2], [0, 3], [1, 1], [1, 2], [2, 2], [2, 3], [3, 0], [3, 1]],
    note: "Rosen's computer support group",
  },
  island: {
    left: ["Sandeep", "Barry", "Teja", "Anil", "Emilio"],
    right: ["Tina", "Uma", "Vandana", "Xia", "Zelda"],
    edges: [[0, 0], [0, 2], [1, 0], [1, 3], [1, 1], [2, 0], [2, 4], [3, 2], [3, 4], [4, 0], [4, 4]],
    note: "Rosen's island",
  },
  regular: {
    left: ["A", "B", "C", "D", "E"],
    right: ["1", "2", "3", "4", "5"],
    edges: [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3], [3, 3], [3, 4], [4, 4], [4, 0]],
    note: "every vertex of degree 2",
  },
};

/** Lovász 10.3 and Rosen 10.2: Hall's condition, a maximum matching, and a set that violates the condition when there is no complete matching. */
export function HallMatching() {
  const [key, setKey] = useState("support");
  const [edges, setEdges] = useState<BEdge[]>(PRESETS.support.edges);
  const [sel, setSel] = useState<number | null>(null);
  const p = PRESETS[key];
  const m = p.left.length;
  const n = p.right.length;
  const { match, S, T } = maximumMatching(m, n, edges);
  const size = match.filter((r) => r >= 0).length;
  const complete = size === m;
  const yL = (i: number) => 25 + i * (190 / Math.max(m - 1, 1));
  const yR = (j: number) => 25 + j * (190 / Math.max(n - 1, 1));
  const badS = new Set(complete ? [] : S);
  const badT = new Set(complete ? [] : T);
  const toggle = (j: number) => {
    if (sel === null) return;
    const has = edges.some(([a, b]) => a === sel && b === j);
    setEdges(has ? edges.filter(([a, b]) => !(a === sel && b === j)) : [...edges, [sel, j]]);
    setSel(null);
  };
  return (
    <Viz label="Hall's condition and complete matchings">
      <Controls>
        <Choice
          label="example"
          options={Object.entries(PRESETS).map(([value, x]) => ({ value, label: x.note }))}
          value={key}
          onChange={(v) => {
            setKey(v);
            setEdges(PRESETS[v].edges);
            setSel(null);
          }}
        />
      </Controls>
      <svg viewBox="0 0 380 240" style={{ width: "100%", maxWidth: 560, display: "block", margin: "0 auto" }} role="img" aria-label="bipartite graph; click a left vertex then a right vertex to add or remove an edge">
        {edges.map(([a, b], i) => {
          const inM = match[a] === b;
          return <line key={i} x1={110} y1={yL(a)} x2={270} y2={yR(b)} stroke={inM ? "var(--link)" : "currentColor"} strokeWidth={inM ? 3.5 : 1.2} opacity={inM ? 1 : 0.5} />;
        })}
        {p.left.map((name, i) => (
          <g key={`l${i}`} onClick={() => setSel(sel === i ? null : i)} style={{ cursor: "pointer" }}>
            <rect x={20} y={yL(i) - 11} width={90} height={22} rx={6} fill={badS.has(i) ? "var(--error)" : "var(--canvas)"} fillOpacity={badS.has(i) ? 0.25 : 1} stroke={sel === i ? "var(--link)" : "currentColor"} strokeWidth={sel === i ? 3 : 1} />
            <text x={65} y={yL(i) + 4} fontSize={11} textAnchor="middle" fill="currentColor">
              {name}
            </text>
          </g>
        ))}
        {p.right.map((name, j) => (
          <g key={`r${j}`} onClick={() => toggle(j)} style={{ cursor: "pointer" }}>
            <rect x={270} y={yR(j) - 11} width={95} height={22} rx={6} fill={badT.has(j) ? "var(--error)" : "var(--canvas)"} fillOpacity={badT.has(j) ? 0.25 : 1} stroke="currentColor" />
            <text x={317} y={yR(j) + 4} fontSize={11} textAnchor="middle" fill="currentColor">
              {name}
            </text>
          </g>
        ))}
      </svg>
      <Readout>
        {`Click a vertex on the left and then one on the right to add or remove that edge. A maximum matching (thick) has ${size} edges${
          complete ? `, so every vertex on the left is matched: ${p.left.map((x, i) => `${x}–${p.right[match[i]]}`).join(", ")}.` : "."
        }${
          complete
            ? ""
            : ` Hall's condition fails: the ${S.length} vertices {${S.map((i) => p.left[i]).join(", ")}} (shaded) have only ${T.length} neighbours {${T.map((j) => p.right[j]).join(", ")}}.`
        }`}
      </Readout>
    </Viz>
  );
}
