"use client";

import { useMemo, useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { GraphView, circlePoints, edgeKey, type Edge, type Pt } from "./graphParts";

type G = { name: string; pos: Pt[]; edges: Edge[] };

function dodecahedron(): G {
  const outer = circlePoints(5, 160, 140, 120);
  const middle = circlePoints(10, 160, 140, 80);
  const inner = circlePoints(5, 160, 140, 40, Math.PI / 5);
  const edges: Edge[] = [];
  for (let i = 0; i < 5; i++) {
    edges.push([i, (i + 1) % 5]);
    edges.push([i, 5 + 2 * i]);
    edges.push([5 + 2 * i + 1, 15 + i]);
    edges.push([15 + i, 15 + ((i + 1) % 5)]);
  }
  for (let j = 0; j < 10; j++) edges.push([5 + j, 5 + ((j + 1) % 10)]);
  return { name: "dodecahedron", pos: [...outer, ...middle, ...inner], edges };
}

function petersen(): G {
  const edges: Edge[] = [];
  for (let i = 0; i < 5; i++) {
    edges.push([i, (i + 1) % 5]);
    edges.push([i, 5 + i]);
    edges.push([5 + i, 5 + ((i + 2) % 5)]);
  }
  return { name: "Petersen graph", pos: [...circlePoints(5, 160, 140, 115), ...circlePoints(5, 160, 140, 55)], edges };
}

function cube(): G {
  const pos: Pt[] = [];
  const edges: Edge[] = [];
  for (let v = 0; v < 8; v++) {
    const big = (v & 4) === 0;
    const r = big ? 110 : 50;
    const corner = [0, 1, 3, 2][v & 3];
    const t = -Math.PI * 0.75 + (corner * Math.PI) / 2;
    pos.push([160 + r * Math.cos(t), 140 + r * Math.sin(t)]);
    for (let b = 0; b < 3; b++) if ((v ^ (1 << b)) > v) edges.push([v, v ^ (1 << b)]);
  }
  return { name: "cube Q3", pos, edges };
}

const GRAPHS: Record<string, G> = { dodecahedron: dodecahedron(), petersen: petersen(), cube: cube() };

type Frame = { path: number[]; note: string };

/** Depth first search for a Hamilton circuit through vertex 0, recording each extension and retreat. */
function search(g: G, limit = 4000): { frames: Frame[]; found: boolean } {
  const n = g.pos.length;
  const adj = Array.from({ length: n }, (_, v) => g.edges.flatMap(([a, b]) => (a === v ? [b] : b === v ? [a] : [])).sort((x, y) => x - y));
  const frames: Frame[] = [{ path: [0], note: "start at vertex 1" }];
  const onPath = new Array(n).fill(false);
  onPath[0] = true;
  let found = false;
  const go = (path: number[]): void => {
    if (found || frames.length >= limit) return;
    const u = path[path.length - 1];
    if (path.length === n) {
      if (adj[u].includes(0)) {
        found = true;
        frames.push({ path: [...path, 0], note: "every vertex visited and the last is adjacent to the first: a Hamilton circuit" });
      } else frames.push({ path, note: "every vertex visited, but the last is not adjacent to the first: back up" });
      return;
    }
    for (const w of adj[u]) {
      if (onPath[w] || found || frames.length >= limit) continue;
      onPath[w] = true;
      frames.push({ path: [...path, w], note: `extend to vertex ${w + 1}` });
      go([...path, w]);
      onPath[w] = false;
      if (!found) frames.push({ path, note: `dead end beyond vertex ${w + 1}: back up to vertex ${u + 1}` });
    }
  };
  go([0]);
  return { frames, found };
}

/** Lovász 7.3 and Rosen 10.5: searching for a Hamilton circuit by trial and backtracking. */
export function HamiltonSearch() {
  const [key, setKey] = useState("dodecahedron");
  const [step, setStep] = useState(0);
  const g = GRAPHS[key];
  const { frames, found } = useMemo(() => search(GRAPHS[key]), [key]);
  const f = frames[Math.min(step, frames.length - 1)];
  const hot = new Set<string>();
  for (let i = 0; i + 1 < f.path.length; i++) hot.add(edgeKey(f.path[i], f.path[i + 1]));
  const last = frames.length - 1;
  return (
    <Viz label="Searching for a Hamilton circuit">
      <Controls>
        <Choice
          label="graph"
          options={Object.entries(GRAPHS).map(([value, x]) => ({ value, label: x.name }))}
          value={key}
          onChange={(v) => {
            setKey(v);
            setStep(0);
          }}
        />
        <Stepper label="step" value={Math.min(step, last)} min={0} max={last} onChange={setStep} />
        <button className="viz-button" onClick={() => setStep(last)}>
          to the end
        </button>
      </Controls>
      <GraphView pos={g.pos} edges={g.edges} width={320} height={280} radius={11} hotEdges={hot} hotVertices={new Set([f.path[f.path.length - 1]])} markVertices={new Set(f.path)} ariaLabel={`${g.name}, with the current partial path highlighted`} />
      <Readout>
        {`Step ${Math.min(step, last)} of ${last}: ${f.note}. Path: ${f.path.map((v) => v + 1).join(", ")} (${f.path.length} vertices). ${
          step >= last ? (found ? "The search succeeded." : `The search tried every possibility in ${last} steps and found no Hamilton circuit.`) : ""
        }`}
      </Readout>
    </Viz>
  );
}
