"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const POS: Record<number, [number, number]> = {
  1: [40, 150],
  2: [170, 60],
  3: [170, 240],
  4: [310, 60],
  5: [310, 240],
  6: [440, 150],
};
const EDGES: [number, number, number][] = [
  [1, 2, 3],
  [1, 3, 5],
  [3, 2, 1],
  [2, 4, 2],
  [2, 5, 2],
  [3, 4, 3],
  [3, 5, 1],
  [4, 6, 4],
  [5, 6, 4],
];
const NAME = (v: number) => (v === 1 ? "s" : v === 6 ? "t" : String(v));

type Aug = { path: number[]; amount: number; flow: number[] };

/** Shortest augmenting paths (breadth first search in the residual network), recording the flow after each. */
function augment(): { steps: Aug[]; reach: Set<number> } {
  const flow = EDGES.map(() => 0);
  const steps: Aug[] = [];
  let reach = new Set<number>([1]);
  for (let it = 0; it < 20; it++) {
    const prev = new Map<number, { from: number; edge: number; dir: 1 | -1 }>();
    const seen = new Set<number>([1]);
    const queue = [1];
    while (queue.length) {
      const u = queue.shift() as number;
      EDGES.forEach(([a, b, c], e) => {
        if (a === u && flow[e] < c && !seen.has(b)) {
          seen.add(b);
          prev.set(b, { from: u, edge: e, dir: 1 });
          queue.push(b);
        }
        if (b === u && flow[e] > 0 && !seen.has(a)) {
          seen.add(a);
          prev.set(a, { from: u, edge: e, dir: -1 });
          queue.push(a);
        }
      });
    }
    reach = seen;
    if (!seen.has(6)) break;
    const path = [6];
    let amount = Infinity;
    for (let v = 6; v !== 1; ) {
      const p = prev.get(v)!;
      amount = Math.min(
        amount,
        p.dir === 1 ? EDGES[p.edge][2] - flow[p.edge] : flow[p.edge],
      );
      v = p.from;
      path.unshift(v);
    }
    for (let v = 6; v !== 1; ) {
      const p = prev.get(v)!;
      flow[p.edge] += p.dir * amount;
      v = p.from;
    }
    steps.push({ path, amount, flow: [...flow] });
  }
  return { steps, reach };
}

const RESULT = augment();

/** Strang 8.4 (the maximal flow problem, augmenting paths, the max flow–min cut theorem): push flow along augmenting paths until a cut is full. */
export function MaxFlow() {
  const [k, setK] = useState(0);
  const { steps, reach } = RESULT;
  const done = k === steps.length;
  const flow = k === 0 ? EDGES.map(() => 0) : steps[k - 1].flow;
  const total = flow.reduce((s, f, e) => s + (EDGES[e][0] === 1 ? f : 0), 0);
  const path = k > 0 ? steps[k - 1].path : [];
  const onPath = (a: number, b: number) =>
    path.some(
      (v, i) =>
        i + 1 < path.length &&
        ((v === a && path[i + 1] === b) || (v === b && path[i + 1] === a)),
    );
  const cutEdges = EDGES.filter(([a, b]) => reach.has(a) && !reach.has(b));
  const cutCap = cutEdges.reduce((s, e) => s + e[2], 0);

  return (
    <Viz label="Maximal flow by augmenting paths">
      <Controls>
        <Stepper
          label="augmenting paths used"
          value={k}
          min={0}
          max={steps.length}
          step={1}
          onChange={setK}
        />
      </Controls>
      <svg
        viewBox="0 0 480 300"
        role="img"
        aria-label="a network from s to t with flow over capacity on each edge"
        style={{ width: "100%", maxWidth: 480 }}
      >
        <defs>
          <marker
            id="mf-arrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" />
          </marker>
        </defs>
        {done &&
          [1, 2, 3, 4, 5, 6].map((v) =>
            reach.has(v) ? (
              <circle
                key={v}
                cx={POS[v][0]}
                cy={POS[v][1]}
                r={26}
                fill="var(--link)"
                fillOpacity={0.12}
              />
            ) : null,
          )}
        {EDGES.map(([a, b, c], e) => {
          const [x0, y0] = POS[a];
          const [x1, y1] = POS[b];
          const L = Math.hypot(x1 - x0, y1 - y0);
          const ux = (x1 - x0) / L;
          const uy = (y1 - y0) / L;
          const full = flow[e] === c;
          const highlight = !done && onPath(a, b);
          const cut = done && reach.has(a) && !reach.has(b);
          return (
            <g key={e}>
              <line
                x1={x0 + ux * 18}
                y1={y0 + uy * 18}
                x2={x1 - ux * 18}
                y2={y1 - uy * 18}
                stroke={
                  cut
                    ? "var(--error)"
                    : highlight
                      ? "var(--success)"
                      : full
                        ? "currentColor"
                        : "var(--link)"
                }
                strokeWidth={highlight || cut ? 3.5 : 1.8}
                markerEnd="url(#mf-arrow)"
              />
              <text
                x={
                  x0 +
                  (x1 - x0) *
                    (a === 2 && b === 5
                      ? 0.28
                      : a === 3 && b === 4
                        ? 0.28
                        : 0.5) -
                  uy * 12
                }
                y={
                  y0 +
                  (y1 - y0) *
                    (a === 2 && b === 5
                      ? 0.28
                      : a === 3 && b === 4
                        ? 0.28
                        : 0.5) +
                  ux * 12 +
                  4
                }
                fontSize={13}
                textAnchor="middle"
                fill="currentColor"
              >
                {flow[e]}/{c}
              </text>
            </g>
          );
        })}
        {[1, 2, 3, 4, 5, 6].map((v) => (
          <g key={v}>
            <circle
              cx={POS[v][0]}
              cy={POS[v][1]}
              r={16}
              fill="var(--canvas, white)"
              stroke="currentColor"
            />
            <text
              x={POS[v][0]}
              y={POS[v][1] + 5}
              fontSize={14}
              textAnchor="middle"
              fill="currentColor"
            >
              {NAME(v)}
            </text>
          </g>
        ))}
      </svg>
      <Readout>
        Each edge shows flow/capacity. The total flow out of s is {total}.{" "}
        {k === 0
          ? "Start with no flow, and look for a path from s to t with room on every edge."
          : !done
            ? `Step ${k} sends ${steps[k - 1].amount} more along ${steps[k - 1].path.map(NAME).join(" → ")} (green), as much as its fullest edge allows.`
            : `No path from s to t has room left. The nodes still reachable, ${[...reach].sort().map(NAME).join(", ")} (shaded), form the side S of a cut. Every edge from S to the rest is full (red), with total capacity ${cutEdges.map((e) => e[2]).join(" + ")} = ${cutCap}. The flow ${total} equals this cut, so it is maximal and the cut is minimal.`}
      </Readout>
    </Viz>
  );
}
