"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { augment, searchAugmenting, type BEdge, type Matching } from "./matchParts";

type P = { m: number; edges: BEdge[]; name: string };
const PRESETS: Record<string, P> = {
  yes: {
    name: "a perfect matching exists",
    m: 6,
    edges: [[0, 0], [0, 1], [1, 0], [1, 2], [2, 1], [2, 3], [3, 2], [3, 4], [4, 3], [4, 5], [5, 4], [5, 0]],
  },
  no: {
    name: "no perfect matching",
    m: 6,
    edges: [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1], [3, 2], [3, 3], [4, 3], [4, 4], [5, 4], [5, 5]],
  },
};

type Frame = { match: Matching; path: number[] | null; S: number[]; T: number[]; note: string };

/** Greedy matching (each left vertex takes its first free neighbour), then Lovász's augmenting path method. */
function run(p: P): Frame[] {
  const n = p.m;
  let match: Matching = new Array(p.m).fill(-1);
  const used = new Set<number>();
  for (let l = 0; l < p.m; l++) {
    const r = p.edges.find(([a, b]) => a === l && !used.has(b));
    if (r) {
      match[l] = r[1];
      used.add(r[1]);
    }
  }
  const size = (x: Matching) => x.filter((r) => r >= 0).length;
  const frames: Frame[] = [{ match, path: null, S: [], T: [], note: `greedy matching with ${size(match)} edges: each vertex on the left takes its first free neighbour` }];
  for (;;) {
    if (size(match) === p.m) {
      frames.push({ match, path: null, S: [], T: [], note: "the matching is perfect" });
      break;
    }
    const res = searchAugmenting(p.m, n, p.edges, match);
    if (!res.path) {
      frames.push({ match, path: null, S: res.S, T: res.T, note: `no augmenting path: the shaded set S of ${res.S.length} left vertices, reachable by alternating paths, has only ${res.T.length} neighbours, so there is no perfect matching` });
      break;
    }
    frames.push({ match, path: res.path, S: [], T: [], note: `augmenting path ${res.path.map((v, i) => (i % 2 ? `R${v + 1}` : `L${v + 1}`)).join(", ")}: it starts and ends at unmatched vertices and alternates between edges outside and inside the matching` });
    match = augment(match, res.path);
    frames.push({ match, path: null, S: [], T: [], note: `swap the edges along the path: the matching now has ${size(match)} edges` });
  }
  return frames;
}

/** Lovász 10.4: finding a perfect matching by augmenting paths. */
export function AugmentSteps() {
  const [key, setKey] = useState("yes");
  const [k, setK] = useState(0);
  const p = PRESETS[key];
  const frames = run(p);
  const last = frames.length - 1;
  const f = frames[Math.min(k, last)];
  const y = (i: number) => 25 + i * 38;
  const pathEdges = new Set<string>();
  if (f.path) for (let i = 0; i + 1 < f.path.length; i++) pathEdges.add(i % 2 === 0 ? `${f.path[i]}-${f.path[i + 1]}` : `${f.path[i + 1]}-${f.path[i]}`);
  const S = new Set(f.S);
  const T = new Set(f.T);
  return (
    <Viz label="Augmenting paths">
      <Controls>
        <Choice
          label="graph"
          options={Object.entries(PRESETS).map(([value, x]) => ({ value, label: x.name }))}
          value={key}
          onChange={(v) => {
            setKey(v);
            setK(0);
          }}
        />
        <Stepper label="step" value={Math.min(k, last)} min={0} max={last} onChange={setK} />
      </Controls>
      <svg viewBox="0 0 300 245" style={{ width: "100%", maxWidth: 440, display: "block", margin: "0 auto" }} role="img" aria-label="bipartite graph with the current matching">
        {p.edges.map(([a, b], i) => {
          const inM = f.match[a] === b;
          const onP = pathEdges.has(`${a}-${b}`);
          return <line key={i} x1={70} y1={y(a)} x2={230} y2={y(b)} stroke={onP ? "var(--error)" : inM ? "var(--link)" : "currentColor"} strokeWidth={inM || onP ? 3.5 : 1.2} strokeDasharray={onP && !inM ? "6 4" : undefined} opacity={inM || onP ? 1 : 0.45} />;
        })}
        {Array.from({ length: p.m }, (_, i) => (
          <g key={i}>
            <circle cx={70} cy={y(i)} r={13} fill={S.has(i) ? "var(--error)" : f.match[i] < 0 ? "var(--canvas)" : "currentColor"} fillOpacity={S.has(i) ? 0.3 : f.match[i] < 0 ? 1 : 0.15} stroke="currentColor" />
            <text x={70} y={y(i) + 4} fontSize={10} textAnchor="middle" fill="currentColor">{`L${i + 1}`}</text>
            <circle cx={230} cy={y(i)} r={13} fill={T.has(i) ? "var(--error)" : f.match.includes(i) ? "currentColor" : "var(--canvas)"} fillOpacity={T.has(i) ? 0.3 : f.match.includes(i) ? 0.15 : 1} stroke="currentColor" />
            <text x={230} y={y(i) + 4} fontSize={10} textAnchor="middle" fill="currentColor">{`R${i + 1}`}</text>
          </g>
        ))}
      </svg>
      <Readout>{`Step ${Math.min(k, last)} of ${last}: ${f.note}. Matched edges are thick; unmatched vertices are white.`}</Readout>
    </Viz>
  );
}
