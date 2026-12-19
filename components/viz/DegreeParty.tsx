"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { GraphView, circlePoints, edgeKey, type Edge } from "./graphParts";

const NAMES = ["Alice", "Bob", "Carl", "Diane", "Eve", "Frank"];
const N = NAMES.length;
const POS = circlePoints(N, 150, 120, 90);

const PRESETS: Record<string, Edge[]> = {
  party: [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [2, 4]],
  complete: Array.from({ length: N }, (_, u) => Array.from({ length: N }, (__, v) => [u, v] as Edge)).flat().filter(([u, v]) => u < v),
  cycle: Array.from({ length: N }, (_, u) => [u, (u + 1) % N] as Edge),
  bipartite: [[0, 1], [0, 3], [0, 5], [2, 1], [2, 3], [2, 5], [4, 1], [4, 3], [4, 5]],
  empty: [],
};

/** Two-colour the graph if possible: breadth first search from each uncoloured vertex. */
function twoColour(edges: Edge[]): number[] | null {
  const col = new Array(N).fill(-1);
  for (let s = 0; s < N; s++) {
    if (col[s] !== -1) continue;
    col[s] = 0;
    const queue = [s];
    while (queue.length) {
      const u = queue.shift() as number;
      for (const [a, b] of edges) {
        const w = a === u ? b : b === u ? a : -1;
        if (w < 0) continue;
        if (col[w] === -1) {
          col[w] = 1 - col[u];
          queue.push(w);
        } else if (col[w] === col[u]) return null;
      }
    }
  }
  return col;
}

/** Lovász 7.1 and Rosen 10.2: degrees, the handshake theorem, and bipartiteness, on a graph you can edit. */
export function DegreeParty() {
  const [key, setKey] = useState("party");
  const [edges, setEdges] = useState<Edge[]>(PRESETS.party);
  const [sel, setSel] = useState<number | null>(null);
  const click = (v: number) => {
    if (sel === null) return setSel(v);
    if (sel !== v) {
      const k = edgeKey(sel, v);
      setEdges(edges.some(([a, b]) => edgeKey(a, b) === k) ? edges.filter(([a, b]) => edgeKey(a, b) !== k) : [...edges, [sel, v]]);
    }
    setSel(null);
  };
  const deg = NAMES.map((_, v) => edges.filter(([a, b]) => a === v || b === v).length);
  const odd = deg.filter((d) => d % 2 === 1).length;
  const col = twoColour(edges);
  const sideA = col ? NAMES.filter((_, v) => col[v] === 0) : [];
  const sideB = col ? NAMES.filter((_, v) => col[v] === 1) : [];
  return (
    <Viz label="Degrees at a party">
      <Controls>
        <Choice
          label="start from"
          options={[
            { value: "party", label: "Lovász's party" },
            { value: "complete", label: "K6" },
            { value: "cycle", label: "C6" },
            { value: "bipartite", label: "K3,3" },
            { value: "empty", label: "no edges" },
          ]}
          value={key}
          onChange={(v) => {
            setKey(v);
            setEdges(PRESETS[v]);
            setSel(null);
          }}
        />
      </Controls>
      <GraphView
        pos={POS}
        labels={NAMES.map((s) => s[0])}
        edges={edges}
        width={300}
        height={240}
        selected={sel}
        markVertices={col ? new Set(NAMES.map((_, v) => v).filter((v) => col[v] === 1)) : undefined}
        onVertexClick={click}
        ariaLabel="acquaintance graph; click two people to join or separate them"
      />
      <Readout>
        {`Click two people to add or remove the edge between them. Degrees: ${NAMES.map((s, v) => `${s} ${deg[v]}`).join(", ")}. Sum of degrees ${deg.reduce((a, b) => a + b, 0)} = 2 × ${edges.length} edges, and ${odd} people (an even number) have odd degree. ${
          col ? `The graph is bipartite, with sides {${sideA.join(", ")}} and {${sideB.join(", ")}} (shaded).` : "The graph is not bipartite: it contains a cycle of odd length."
        }`}
      </Readout>
    </Viz>
  );
}
