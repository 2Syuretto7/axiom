"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { GraphView, circlePoints, type Edge, type Pt } from "./graphParts";

type G = { name: string; pos: Pt[]; labels: string[]; edges: Edge[] };

function crown(): G {
  const pos: Pt[] = [];
  const labels: string[] = [];
  const edges: Edge[] = [];
  for (let i = 0; i < 4; i++) {
    pos.push([45 + 70 * i, 50]);
    labels.push(`a${i + 1}`);
  }
  for (let i = 0; i < 4; i++) {
    pos.push([45 + 70 * i, 190]);
    labels.push(`b${i + 1}`);
  }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (i !== j) edges.push([i, 4 + j]);
  // List the vertices as a1, b1, a2, b2, ...
  const order = [0, 4, 1, 5, 2, 6, 3, 7];
  const inv = order.map((_, k) => order.indexOf(k));
  return { name: "crown", pos: order.map((v) => pos[v]), labels: order.map((v) => labels[v]), edges: edges.map(([u, v]) => [inv[u], inv[v]] as Edge) };
}

function petersen(): G {
  const outer = circlePoints(5, 150, 120, 100);
  const inner = circlePoints(5, 150, 120, 48);
  const edges: Edge[] = [];
  for (let i = 0; i < 5; i++) edges.push([i, (i + 1) % 5], [i, i + 5], [5 + i, 5 + ((i + 2) % 5)]);
  return { name: "Petersen graph", pos: [...outer, ...inner], labels: Array.from({ length: 10 }, (_, i) => `${i + 1}`), edges };
}

function wheel(): G {
  const rim = circlePoints(5, 150, 120, 95);
  const edges: Edge[] = [];
  for (let i = 1; i <= 5; i++) edges.push([0, i], [i, (i % 5) + 1]);
  return { name: "wheel with 5 spokes", pos: [[150, 120], ...rim], labels: ["h", "1", "2", "3", "4", "5"], edges };
}

function cycle(n: number): G {
  const edges: Edge[] = [];
  for (let i = 0; i < n; i++) edges.push([i, (i + 1) % n]);
  return { name: `cycle of length ${n}`, pos: circlePoints(n, 150, 120, 95), labels: Array.from({ length: n }, (_, i) => `${i + 1}`), edges };
}

const GRAPHS: Record<string, G> = { crown: crown(), petersen: petersen(), wheel: wheel(), cycle: cycle(7) };
const FILLS = ["var(--link)", "var(--error)", "var(--success)", "currentColor", "var(--link)", "var(--error)"];

function neighbours(g: G): number[][] {
  const nb: number[][] = g.pos.map(() => []);
  for (const [u, v] of g.edges) {
    nb[u].push(v);
    nb[v].push(u);
  }
  return nb;
}

function ordering(g: G, how: string): number[] {
  const n = g.pos.length;
  const nb = neighbours(g);
  if (how === "degree") return Array.from({ length: n }, (_, i) => i).sort((a, b) => nb[b].length - nb[a].length || a - b);
  if (how === "bfs") {
    const seen = [0];
    for (let i = 0; i < seen.length; i++) for (const w of [...nb[seen[i]]].sort((a, b) => a - b)) if (!seen.includes(w)) seen.push(w);
    return seen;
  }
  return Array.from({ length: n }, (_, i) => i);
}

/** Greedy colouring: take the vertices in some order and give each the smallest colour not used by its coloured neighbours. */
export function GreedyColouring() {
  const [key, setKey] = useState("crown");
  const [how, setHow] = useState("given");
  const [k, setK] = useState(0);
  const g = GRAPHS[key];
  const nb = neighbours(g);
  const order = ordering(g, how);
  const colour: number[] = g.pos.map(() => -1);
  const steps = Math.min(k, order.length);
  for (let i = 0; i < steps; i++) {
    const v = order[i];
    const used = new Set(nb[v].map((w) => colour[w]));
    let c = 0;
    while (used.has(c)) c++;
    colour[v] = c;
  }
  const last = steps > 0 ? order[steps - 1] : null;
  const count = new Set(colour.filter((c) => c >= 0)).size;
  const labels = g.labels.map((l, v) => (colour[v] >= 0 ? `${l}:${colour[v] + 1}` : l));
  return (
    <Viz label="Greedy colouring">
      <Controls>
        <Choice
          label="graph"
          options={Object.entries(GRAPHS).map(([value, x]) => ({ value, label: x.name }))}
          value={key}
          onChange={(v) => {
            setKey(v);
            setK(0);
          }}
        />
        <Choice
          label="order"
          options={[
            { value: "given", label: "as numbered" },
            { value: "bfs", label: "breadth first" },
            { value: "degree", label: "largest degree first" },
          ]}
          value={how}
          onChange={(v) => {
            setHow(v);
            setK(0);
          }}
        />
        <Stepper label="vertices coloured" value={steps} min={0} max={order.length} onChange={setK} />
      </Controls>
      <GraphView
        pos={g.pos}
        labels={labels}
        edges={g.edges}
        radius={17}
        selected={last}
        vertexFill={colour.map((c) => (c >= 0 ? FILLS[c] : null))}
        ariaLabel="graph being coloured greedily; each coloured vertex shows its colour number"
      />
      <Readout>
        Order: {order.map((v) => g.labels[v]).join(", ")}.{" "}
        {last === null
          ? "Step forward to colour the first vertex."
          : `${g.labels[last]} gets colour ${colour[last] + 1}, the smallest not used by its coloured neighbours. Colours used so far: ${count}.`}
      </Readout>
    </Viz>
  );
}
