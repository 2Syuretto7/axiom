"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { GraphView, circlePoints, type Edge, type Pt } from "./graphParts";

type G = { labels: string[]; pos: Pt[]; edges: Edge[] };
const GRAPHS: Record<string, G> = {
  square: {
    labels: ["a", "b", "c", "d"],
    pos: [[60, 50], [200, 50], [60, 170], [200, 170]],
    edges: [[0, 1], [0, 2], [1, 3], [2, 3]],
  },
  k4: { labels: ["a", "b", "c", "d"], pos: circlePoints(4, 130, 110, 75, Math.PI / 4), edges: [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]] },
  k33: {
    labels: ["a", "b", "c", "x", "y", "z"],
    pos: [[50, 50], [130, 50], [210, 50], [50, 170], [130, 170], [210, 170]],
    edges: [[0, 3], [0, 4], [0, 5], [1, 3], [1, 4], [1, 5], [2, 3], [2, 4], [2, 5]],
  },
};

function adjacency(g: G): number[][] {
  const n = g.labels.length;
  const a = Array.from({ length: n }, () => new Array(n).fill(0));
  for (const [u, v] of g.edges) {
    a[u][v] += 1;
    a[v][u] += 1;
  }
  return a;
}

const mul = (x: number[][], y: number[][]) => x.map((row) => y[0].map((_, j) => row.reduce((s, xik, k) => s + xik * y[k][j], 0)));

/** All walks of length r from s to t, as vertex sequences (only called when there are few). */
function walks(a: number[][], s: number, t: number, r: number): number[][] {
  const out: number[][] = [];
  const go = (path: number[]): void => {
    if (path.length === r + 1) {
      if (path[r] === t) out.push(path);
      return;
    }
    const u = path[path.length - 1];
    a[u].forEach((x, v) => {
      if (x) go([...path, v]);
    });
  };
  go([s]);
  return out;
}

/** Rosen 10.4, Theorem 2: the (i, j) entry of A^r counts the paths (walks) of length r from v_i to v_j. */
export function WalkCount() {
  const [key, setKey] = useState("square");
  const [s, setS] = useState(0);
  const [t, setT] = useState(3);
  const [r, setR] = useState(4);
  const g = GRAPHS[key];
  const a = adjacency(g);
  let p = a;
  for (let i = 1; i < r; i++) p = mul(p, a);
  const count = p[s]?.[t] ?? 0;
  const list = count <= 12 ? walks(a, s, t, r) : [];
  const opts = g.labels.map((l, i) => ({ value: String(i), label: l }));
  return (
    <Viz label="Counting paths with powers of the adjacency matrix">
      <Controls>
        <Choice
          label="graph"
          options={[
            { value: "square", label: "Rosen's square" },
            { value: "k4", label: "K4" },
            { value: "k33", label: "K3,3" },
          ]}
          value={key}
          onChange={(v) => {
            setKey(v);
            setS(0);
            setT(3);
          }}
        />
        <Choice label="from" options={opts} value={String(s)} onChange={(v) => setS(Number(v))} />
        <Choice label="to" options={opts} value={String(t)} onChange={(v) => setT(Number(v))} />
        <Stepper label="length r" value={r} min={1} max={6} onChange={setR} />
      </Controls>
      <GraphView pos={g.pos} labels={g.labels} edges={g.edges} width={260} height={220} hotVertices={new Set([s, t])} ariaLabel="the graph whose paths are counted" />
      <table className="viz-table viz-table-tight">
        <thead>
          <tr>
            <th>{`A^${r}`}</th>
            {g.labels.map((l) => (
              <th key={l}>{l}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {p.map((row, i) => (
            <tr key={i}>
              <th>{g.labels[i]}</th>
              {row.map((x, j) => (
                <td key={j} className={i === s && j === t ? "hot" : undefined}>
                  {x}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        {`There are ${count} paths of length ${r} from ${g.labels[s]} to ${g.labels[t]}, the highlighted entry of A^${r}.${
          count === 0 ? "" : count <= 12 ? ` They are: ${list.map((w) => w.map((v) => g.labels[v]).join(", ")).join("; ")}.` : " (Too many to list.)"
        }`}
      </Readout>
    </Viz>
  );
}
