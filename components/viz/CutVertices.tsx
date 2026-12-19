"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { GraphView, circlePoints, edgeKey, type Edge, type Pt } from "./graphParts";

type G = { labels: string[]; pos: Pt[]; edges: Edge[] };
const GRAPHS: Record<string, G> = {
  chain: {
    labels: ["a", "b", "c", "d", "e", "f", "g", "h"],
    pos: [[30, 60], [30, 160], [100, 110], [170, 110], [230, 50], [290, 110], [230, 170], [350, 110]],
    edges: [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3], [5, 7]],
  },
  cycle: { labels: ["a", "b", "c", "d", "e", "f"], pos: circlePoints(6, 190, 110, 80), edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]] },
  bowtie: {
    labels: ["a", "b", "c", "d", "e"],
    pos: [[100, 50], [100, 170], [190, 110], [280, 50], [280, 170]],
    edges: [[0, 1], [0, 2], [1, 2], [2, 3], [2, 4], [3, 4]],
  },
};

/** Connected components of the graph with some vertices and edges removed. */
function components(n: number, edges: Edge[], gone: Set<number>): number[][] {
  const seen = new Array(n).fill(false);
  const out: number[][] = [];
  for (let s = 0; s < n; s++) {
    if (seen[s] || gone.has(s)) continue;
    const comp = [s];
    seen[s] = true;
    for (let i = 0; i < comp.length; i++) {
      for (const [a, b] of edges) {
        const w = a === comp[i] ? b : b === comp[i] ? a : -1;
        if (w >= 0 && !seen[w] && !gone.has(w)) {
          seen[w] = true;
          comp.push(w);
        }
      }
    }
    out.push(comp.sort((x, y) => x - y));
  }
  return out;
}

/** Rosen 10.4: connected components, cut vertices and cut edges. Click a vertex to remove it or bring it back. */
export function CutVertices() {
  const [key, setKey] = useState("chain");
  const [gone, setGone] = useState<Set<number>>(new Set());
  const g = GRAPHS[key];
  const n = g.labels.length;
  const live = g.edges.filter(([a, b]) => !gone.has(a) && !gone.has(b));
  const base = components(n, live, gone).length;
  const cutV = g.labels.map((_, v) => v).filter((v) => !gone.has(v) && components(n, live, new Set([...gone, v])).length > base);
  const cutE = live.filter((e) => components(n, live.filter((f) => f !== e), gone).length > base);
  const comps = components(n, live, gone);
  return (
    <Viz label="Cut vertices and cut edges">
      <Controls>
        <Choice
          label="graph"
          options={[
            { value: "chain", label: "blocks in a chain" },
            { value: "cycle", label: "C6" },
            { value: "bowtie", label: "bow tie" },
          ]}
          value={key}
          onChange={(v) => {
            setKey(v);
            setGone(new Set());
          }}
        />
        <button className="viz-button" onClick={() => setGone(new Set())}>
          restore all
        </button>
      </Controls>
      <GraphView
        pos={g.pos}
        labels={g.labels}
        edges={g.edges}
        width={380}
        height={220}
        hotEdges={new Set(cutE.map(([a, b]) => edgeKey(a, b)))}
        dimEdges={new Set(g.edges.filter(([a, b]) => gone.has(a) || gone.has(b)).map(([a, b]) => edgeKey(a, b)))}
        hotVertices={new Set(cutV)}
        markVertices={gone}
        onVertexClick={(v) => {
          const next = new Set(gone);
          if (next.has(v)) next.delete(v);
          else next.add(v);
          setGone(next);
        }}
        ariaLabel="graph; click a vertex to remove it"
      />
      <Readout>
        {`Click a vertex to remove it with its edges, and click again to bring it back. ${
          gone.size ? `Removed: ${[...gone].map((v) => g.labels[v]).join(", ")}. ` : ""
        }Components: ${comps.length} (${comps.map((c) => `{${c.map((v) => g.labels[v]).join(", ")}}`).join(", ")}). Cut vertices, filled: ${
          cutV.length ? cutV.map((v) => g.labels[v]).join(", ") : "none"
        }. Cut edges, thick: ${cutE.length ? cutE.map(([a, b]) => g.labels[a] + g.labels[b]).join(", ") : "none"}.`}
      </Readout>
    </Viz>
  );
}
