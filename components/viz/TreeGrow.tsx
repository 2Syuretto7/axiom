"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { GraphView, type Edge, type Pt } from "./graphParts";

const START: Edge[] = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5]];
const MAX = 15;

/** Children lists of the tree rooted at r, by breadth first search. */
function rooted(n: number, edges: Edge[], r: number): { kids: number[][]; level: number[] } {
  const kids: number[][] = Array.from({ length: n }, () => []);
  const level = new Array(n).fill(-1);
  level[r] = 0;
  const queue = [r];
  for (let i = 0; i < queue.length; i++) {
    const u = queue[i];
    for (const [a, b] of edges) {
      const w = a === u ? b : b === u ? a : -1;
      if (w >= 0 && level[w] < 0) {
        level[w] = level[u] + 1;
        kids[u].push(w);
        queue.push(w);
      }
    }
  }
  return { kids, level };
}

/** Lay the rooted tree out in levels: leaves in left-to-right order, each parent above the middle of its children. */
function layout(n: number, kids: number[][], level: number[], r: number): Pt[] {
  const x = new Array(n).fill(0);
  let slot = 0;
  const place = (u: number): number => {
    if (!kids[u].length) {
      x[u] = slot++;
      return x[u];
    }
    const xs = kids[u].map(place);
    x[u] = (xs[0] + xs[xs.length - 1]) / 2;
    return x[u];
  };
  place(r);
  const width = Math.max(slot - 1, 1);
  return x.map((xi, v) => [30 + (xi / width) * 300, 25 + level[v] * 48] as Pt);
}

/** Lovász 8.2 and Rosen 11.1: grow a tree one leaf at a time, and root it anywhere. */
export function TreeGrow() {
  const [edges, setEdges] = useState<Edge[]>(START);
  const [root, setRoot] = useState(0);
  const [mode, setMode] = useState("grow");
  const n = edges.length + 1;
  const { kids, level } = rooted(n, edges, root);
  const pos = layout(n, kids, level, root);
  const deg = Array.from({ length: n }, (_, v) => edges.filter(([a, b]) => a === v || b === v).length);
  const leaves = Array.from({ length: n }, (_, v) => v).filter((v) => v !== root && kids[v].length === 0);
  const internal = Array.from({ length: n }, (_, v) => v).filter((v) => kids[v].length > 0);
  const height = Math.max(...level);
  const name = (v: number) => String.fromCharCode(97 + v);
  const click = (v: number) => {
    if (mode === "grow") {
      if (n < MAX) setEdges([...edges, [v, n]]);
    } else setRoot(v);
  };
  const removeLeaf = () => {
    if (n === 1) return;
    const last = n - 1;
    setEdges(edges.filter(([a, b]) => a !== last && b !== last));
    if (root === last) setRoot(0);
  };
  return (
    <Viz label="Growing and rooting a tree">
      <Controls>
        <Choice
          label="click a vertex to"
          options={[
            { value: "grow", label: "attach a new leaf" },
            { value: "root", label: "make it the root" },
          ]}
          value={mode}
          onChange={setMode}
        />
        <button className="viz-button" onClick={removeLeaf} disabled={n === 1}>
          remove newest vertex
        </button>
        <button
          className="viz-button"
          onClick={() => {
            setEdges([]);
            setRoot(0);
          }}
        >
          one vertex
        </button>
      </Controls>
      <GraphView pos={pos} labels={Array.from({ length: n }, (_, v) => name(v))} edges={edges} width={360} height={Math.max(80, 50 + height * 48)} radius={12} hotVertices={new Set([root])} markVertices={new Set(leaves)} onVertexClick={click} ariaLabel="a rooted tree; click a vertex to grow or reroot" />
      <Readout>
        {`${n} vertices and ${edges.length} edges. Vertices of degree 1: ${deg.filter((d) => d === 1).length}. Rooted at ${name(root)} (filled): height ${height}; internal vertices ${
          internal.map(name).join(", ") || "none"
        }; leaves ${leaves.map(name).join(", ") || "none"} (shaded). ${
          root !== 0 || n > 1 ? `Children of the root: ${kids[root].map(name).join(", ") || "none"}.` : ""
        }${n >= MAX ? " The tree is full for this picture; remove a vertex to keep growing." : ""}`}
      </Readout>
    </Viz>
  );
}
