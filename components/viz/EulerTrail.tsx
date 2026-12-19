"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

type Pt = [number, number];
/** An edge between two vertices, with a bend so that parallel edges are drawn apart. */
type BEdge = [number, number, number];
type G = { name: string; labels: string[]; pos: Pt[]; edges: BEdge[] };

const GRAPHS: Record<string, G> = {
  konigsberg: {
    name: "the bridges of Königsberg",
    labels: ["N", "I", "S", "E"],
    pos: [[150, 30], [120, 120], [150, 210], [270, 120]],
    edges: [[0, 1, -25], [0, 1, 25], [2, 1, -25], [2, 1, 25], [0, 3, 0], [1, 3, 0], [2, 3, 0]],
  },
  envelope: {
    name: "the open envelope",
    labels: ["a", "b", "c", "d", "e"],
    pos: [[150, 25], [70, 95], [230, 95], [70, 215], [230, 215]],
    edges: [[0, 1, 0], [0, 2, 0], [1, 2, 0], [1, 3, 0], [2, 4, 0], [3, 4, 0], [1, 4, 0], [2, 3, 0]],
  },
  k5: {
    name: "K5",
    labels: ["a", "b", "c", "d", "e"],
    pos: [0, 1, 2, 3, 4].map((i) => [150 + 95 * Math.cos(-Math.PI / 2 + (2 * Math.PI * i) / 5), 120 + 95 * Math.sin(-Math.PI / 2 + (2 * Math.PI * i) / 5)] as Pt),
    edges: [[0, 1, 0], [0, 2, 0], [0, 3, 0], [0, 4, 0], [1, 2, 0], [1, 3, 0], [1, 4, 0], [2, 3, 0], [2, 4, 0], [3, 4, 0]],
  },
  k4: {
    name: "K4",
    labels: ["a", "b", "c", "d"],
    pos: [[150, 25], [60, 200], [240, 200], [150, 140]],
    edges: [[0, 1, 0], [0, 2, 0], [1, 2, 0], [0, 3, 0], [1, 3, 0], [2, 3, 0]],
  },
};

const other = (e: BEdge, v: number) => (e[0] === v ? e[1] : e[0]);

/** Hierholzer's method: splice closed detours into the walk until every edge is used. */
function euler(g: G, start: number): number[] {
  const used = new Array(g.edges.length).fill(false);
  const stack: [number, number][] = [[start, -1]];
  const out: number[] = [];
  while (stack.length) {
    const [v] = stack[stack.length - 1];
    const i = g.edges.findIndex((e, k) => !used[k] && (e[0] === v || e[1] === v));
    if (i < 0) {
      const [, via] = stack.pop() as [number, number];
      if (via >= 0) out.push(via);
    } else {
      used[i] = true;
      stack.push([other(g.edges[i], v), i]);
    }
  }
  return out.reverse();
}

/** Lovász 7.3 and Rosen 10.5: trace a walk that uses every edge once, and compare with Euler's theorem. */
export function EulerTrail() {
  const [key, setKey] = useState("envelope");
  const [start, setStart] = useState<number | null>(null);
  const [trail, setTrail] = useState<number[]>([]);
  const g = GRAPHS[key];
  const deg = g.labels.map((_, v) => g.edges.reduce((s, e) => s + (e[0] === v ? 1 : 0) + (e[1] === v ? 1 : 0), 0));
  const odd = g.labels.map((_, v) => v).filter((v) => deg[v] % 2 === 1);
  let here = start;
  for (const i of trail) here = other(g.edges[i], here as number);
  const usedSet = new Set(trail);
  const stuck = here !== null && trail.length < g.edges.length && !g.edges.some((e, k) => !usedSet.has(k) && (e[0] === here || e[1] === here));
  const click = (v: number) => {
    if (start === null) {
      setStart(v);
      return;
    }
    const i = g.edges.findIndex((e, k) => !usedSet.has(k) && ((e[0] === here && e[1] === v) || (e[1] === here && e[0] === v)));
    if (i >= 0) setTrail([...trail, i]);
  };
  const verdict =
    odd.length === 0
      ? "Every degree is even, so there is an Euler circuit, starting anywhere."
      : odd.length === 2
        ? `Exactly two vertices, ${g.labels[odd[0]]} and ${g.labels[odd[1]]}, have odd degree, so there is an Euler path, from one of them to the other.`
        : `${odd.length} vertices have odd degree, so there is no Euler path.`;
  const visits = start === null ? [] : trail.reduce((acc, i) => [...acc, other(g.edges[i], acc[acc.length - 1])], [start]);
  return (
    <Viz label="Euler paths and circuits">
      <Controls>
        <Choice
          label="graph"
          options={Object.entries(GRAPHS).map(([value, x]) => ({ value, label: x.name }))}
          value={key}
          onChange={(v) => {
            setKey(v);
            setStart(null);
            setTrail([]);
          }}
        />
        <button className="viz-button" onClick={() => (trail.length ? setTrail(trail.slice(0, -1)) : setStart(null))}>
          undo
        </button>
        <button
          className="viz-button"
          onClick={() => {
            setStart(null);
            setTrail([]);
          }}
        >
          clear
        </button>
        <button
          className="viz-button"
          disabled={odd.length > 2}
          onClick={() => {
            const s = odd.length ? odd[0] : 0;
            setStart(s);
            setTrail(euler(g, s));
          }}
        >
          show one
        </button>
      </Controls>
      <svg viewBox="0 0 320 240" style={{ width: "100%", maxWidth: 480, display: "block", margin: "0 auto" }} role="img" aria-label={`${g.name}; click vertices to walk along edges`}>
        {g.edges.map((e, k) => {
          const [x1, y1] = g.pos[e[0]];
          const [x2, y2] = g.pos[e[1]];
          const mx = (x1 + x2) / 2;
          const my = (y1 + y2) / 2;
          const d = Math.hypot(x2 - x1, y2 - y1) || 1;
          const cx = mx + (-(y2 - y1) / d) * e[2] * 2;
          const cy = my + ((x2 - x1) / d) * e[2] * 2;
          const step = trail.indexOf(k);
          return (
            <g key={k}>
              <path d={`M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`} fill="none" stroke={step >= 0 ? "var(--link)" : "currentColor"} strokeWidth={step >= 0 ? 3 : 1.5} opacity={step >= 0 ? 1 : 0.6} />
              {step >= 0 ? (
                <text x={(mx + cx) / 2} y={(my + cy) / 2 - 4} fontSize={11} textAnchor="middle" fill="var(--link)">
                  {step + 1}
                </text>
              ) : null}
            </g>
          );
        })}
        {g.pos.map(([x, y], v) => (
          <g key={v} onClick={() => click(v)} style={{ cursor: "pointer" }}>
            <circle cx={x} cy={y} r={14} fill={v === here ? "var(--link)" : "var(--canvas)"} stroke="currentColor" strokeWidth={1.5} />
            <text x={x} y={y + 4} fontSize={11} textAnchor="middle" fill={v === here ? "var(--canvas)" : "currentColor"}>
              {g.labels[v]}
            </text>
          </g>
        ))}
      </svg>
      <Readout>
        {`Degrees: ${g.labels.map((l, v) => `${l} ${deg[v]}`).join(", ")}. ${verdict} ${
          start === null
            ? "Click a vertex to start walking, then click neighbours to cross unused edges."
            : `Walk so far: ${visits.map((v) => g.labels[v]).join(", ")} (${trail.length} of ${g.edges.length} edges).${
                trail.length === g.edges.length ? (visits[0] === visits[visits.length - 1] ? " Every edge used once, and back at the start: an Euler circuit." : " Every edge used once: an Euler path.") : stuck ? " Stuck: no unused edge leaves this vertex." : ""
              }`
        }`}
      </Readout>
    </Viz>
  );
}
