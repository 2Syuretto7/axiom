"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const NODES: [number, number][] = [
  [60, 150],
  [210, 40],
  [210, 260],
  [360, 150],
];
// Strang's graph (figure 2.6) plus a sixth edge from node 1 to node 4.
const EDGES: [number, number][] = [
  [0, 1],
  [0, 2],
  [1, 2],
  [1, 3],
  [2, 3],
  [0, 3],
];

const m_ = (n: number) => (n < 0 ? `−${-n}` : String(n));

/** Strang 2.5: the incidence matrix of a graph; potentials, differences, trees, loops and Euler's formula. */
export function GraphNetwork() {
  const [on, setOn] = useState([true, true, true, true, true, false]);
  const [x, setX] = useState([0, 1, 3, 2]);
  const active = EDGES.map((_, i) => i).filter((i) => on[i]);
  // Sift the edges in order: an edge is a new independent row unless it closes a loop with the edges kept so far.
  const parent = [0, 1, 2, 3];
  const find = (a: number): number =>
    parent[a] === a ? a : (parent[a] = find(parent[a]));
  const tree = new Set<number>();
  for (const i of active) {
    const [j, k] = EDGES[i];
    const a = find(j);
    const b = find(k);
    if (a !== b) {
      parent[a] = b;
      tree.add(i);
    }
  }
  const pieces = new Set([0, 1, 2, 3].map(find)).size;
  const mm = active.length;
  const n = 4;
  const r = tree.size; // = n − pieces
  const loops = mm - r;
  const diffs = EDGES.map(([j, k]) => x[k] - x[j]);
  const toggle = (i: number) => setOn(on.map((t, k) => (k === i ? !t : t)));

  let text: string;
  if (mm === 0) text = "No edges: A has no rows. Turn some edges on.";
  else if (loops === 0 && pieces === 1)
    text = `These ${mm} edges form a spanning tree: they reach every node and contain no loop. The ${mm} rows of A are independent, a basis for the row space, and there are no loop currents, so the left nullspace is {0}.`;
  else
    text = `Solid edges are independent rows, found by taking the edges in order and keeping each one that does not close a loop. Each dashed edge closes a loop, so its row is a combination of earlier rows, and the loop gives a current vector y with Aᵀy = 0. Here rank r = ${r}, ${loops} independent loop${loops === 1 ? "" : "s"}, and ${pieces} connected piece${pieces === 1 ? "" : "s"}.`;

  return (
    <Viz label="Graphs, incidence matrices and loops">
      <Controls>
        {EDGES.map((_, i) => (
          <button
            key={i}
            type="button"
            className="choice-option"
            aria-pressed={on[i]}
            onClick={() => toggle(i)}
            style={{ opacity: on[i] ? 1 : 0.55 }}
          >
            edge {i + 1} {on[i] ? "on" : "off"}
          </button>
        ))}
      </Controls>
      <Controls>
        {x.map((t, i) => (
          <Stepper
            key={i}
            label={`x${"₁₂₃₄"[i]}`}
            value={t}
            min={-5}
            max={5}
            onChange={(v) => setX(x.map((s, k) => (k === i ? v : s)))}
            format={m_}
          />
        ))}
      </Controls>
      <svg
        viewBox="0 0 420 300"
        role="img"
        aria-label={`A graph with 4 nodes and ${mm} edges; rank ${r}.`}
        style={{
          width: "100%",
          maxWidth: 420,
          display: "block",
          margin: "0 auto",
        }}
      >
        <defs>
          <marker
            id="gn-arrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" />
          </marker>
        </defs>
        {EDGES.map(([j, k], i) => {
          if (!on[i]) return null;
          const [x1, y1] = NODES[j];
          const [x2, y2] = NODES[k];
          const L = Math.hypot(x2 - x1, y2 - y1);
          const ux = (x2 - x1) / L;
          const uy = (y2 - y1) / L;
          const pad = 20;
          const curve = i === 5 ? 1 : 0;
          const mx = (x1 + x2) / 2;
          const my = (y1 + y2) / 2 + (curve ? 120 : 0);
          const inTree = tree.has(i);
          const color = inTree ? "var(--link)" : "var(--error)";
          const path = curve
            ? `M ${x1 + 14} ${y1 + 14} Q ${mx} ${my} ${x2 - 14} ${y2 + 14}`
            : `M ${x1 + ux * pad} ${y1 + uy * pad} L ${x2 - ux * pad} ${y2 - uy * pad}`;
          const lx = curve ? mx : (x1 + x2) / 2 - uy * 16;
          const ly = curve ? my - 36 : (y1 + y2) / 2 + ux * 16;
          return (
            <g key={i} style={{ color }}>
              <path
                d={path}
                fill="none"
                stroke={color}
                strokeWidth={2.5}
                strokeDasharray={inTree ? undefined : "6 5"}
                markerEnd="url(#gn-arrow)"
              />
              <text
                x={lx}
                y={ly}
                fontSize={12}
                textAnchor="middle"
                fill={color}
              >
                e{i + 1}: {m_(diffs[i])}
              </text>
            </g>
          );
        })}
        {NODES.map(([cx, cy], i) => (
          <g key={i}>
            <circle
              cx={cx}
              cy={cy}
              r={17}
              fill="var(--canvas)"
              stroke="currentColor"
              strokeWidth={1.5}
            />
            <text
              x={cx}
              y={cy + 4}
              fontSize={13}
              textAnchor="middle"
              fill="currentColor"
            >
              {i + 1}
            </text>
            <text
              x={cx}
              y={cy + (i === 2 ? 34 : -24)}
              fontSize={11}
              textAnchor="middle"
              fill="currentColor"
              opacity={0.75}
            >
              x = {m_(x[i])}
            </text>
          </g>
        ))}
      </svg>
      <table className="viz-table" style={{ margin: "0 auto" }}>
        <thead>
          <tr>
            <th>edge</th>
            <th>node 1</th>
            <th>node 2</th>
            <th>node 3</th>
            <th>node 4</th>
            <th>(Ax) = x_end − x_start</th>
          </tr>
        </thead>
        <tbody>
          {active.map((i) => (
            <tr key={i} className={tree.has(i) ? undefined : "now"}>
              <td>{i + 1}</td>
              {[0, 1, 2, 3].map((c) => (
                <td key={c} style={{ textAlign: "center" }}>
                  {c === EDGES[i][0] ? "−1" : c === EDGES[i][1] ? "1" : "0"}
                </td>
              ))}
              <td style={{ textAlign: "center" }}>{m_(diffs[i])}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mono-line" style={{ textAlign: "center" }}>
        m = {mm} edges · n = 4 nodes · rank r = {r} · dim N(A) = {n - r} · dim
        N(Aᵀ) = loops = {loops}
        <br />
        Euler: nodes − edges + loops = 4 − {mm} + {loops} = {4 - mm + loops}{" "}
        (the number of connected pieces)
      </p>
      <Readout>{text}</Readout>
    </Viz>
  );
}
