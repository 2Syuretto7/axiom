"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const sub = (k: number) =>
  String(k).replace(/[0-9]/g, (d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)]);

type Kind = "cube" | "simplex";

function binom(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
}

/** Number of k-faces of the n-cube and the n-simplex, with k = n counting the polytope itself. */
const faces = (kind: Kind, n: number, k: number) =>
  kind === "cube" ? 2 ** (n - k) * binom(n, k) : binom(n + 1, k + 1);

/** Screen directions for the coordinate axes when the n-cube is drawn in the plane. */
const AXES: [number, number][] = [
  [1, 0],
  [0.45, -0.55],
  [0, -1],
  [0.62, 0.3],
  [-0.38, -0.32],
  [0.25, 0.62],
];

/** Lay 8.5 (simplex and hypercube constructions, Euler's formula): build the n-simplex and the n-cube one dimension at a time and count their faces. */
export function PolytopeCounts() {
  const [kind, setKind] = useState<Kind>("cube");
  const [n, setN] = useState(3);
  const W = 400;
  const H = 300;

  // vertices and edges, with the edges new at the last step marked
  let pts: [number, number][] = [];
  const edges: { a: number; b: number; fresh: boolean }[] = [];
  if (kind === "cube") {
    const size = 150 / Math.max(1, Math.sqrt(n));
    for (let v = 0; v < 2 ** n; v++) {
      let x = 0;
      let y = 0;
      for (let i = 0; i < n; i++) {
        if (v & (1 << i)) {
          x += AXES[i][0] * size;
          y += AXES[i][1] * size;
        }
      }
      pts.push([x, y]);
    }
    for (let v = 0; v < 2 ** n; v++) {
      for (let i = 0; i < n; i++) {
        const w = v | (1 << i);
        if (w !== v) edges.push({ a: v, b: w, fresh: i === n - 1 });
      }
    }
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const cx = (Math.max(...xs) + Math.min(...xs)) / 2;
    const cy = (Math.max(...ys) + Math.min(...ys)) / 2;
    pts = pts.map(([x, y]) => [W / 2 + x - cx, H / 2 + y - cy]);
  } else {
    for (let i = 0; i <= n; i++) {
      const t = (2 * Math.PI * i) / (n + 1) - Math.PI / 2;
      pts.push(
        n === 0
          ? [W / 2, H / 2]
          : [W / 2 + 120 * Math.cos(t), H / 2 + 120 * Math.sin(t)],
      );
    }
    for (let i = 0; i <= n; i++)
      for (let j = i + 1; j <= n; j++)
        edges.push({ a: i, b: j, fresh: j === n });
  }

  const counts = Array.from({ length: n }, (_, k) => faces(kind, n, k));
  const euler = counts.reduce((acc, f, k) => acc + (k % 2 === 0 ? f : -f), 0);
  const target = 1 + (n % 2 === 1 ? 1 : -1);
  const what = kind === "cube" ? "hypercube" : "simplex";

  return (
    <Viz label="Building simplices and hypercubes">
      <Controls>
        <Choice
          label="polytope"
          options={[
            { value: "cube" as Kind, label: "hypercube" },
            { value: "simplex" as Kind, label: "simplex" },
          ]}
          value={kind}
          onChange={setKind}
        />
        <Stepper
          label="dimension n"
          value={n}
          min={1}
          max={6}
          step={1}
          onChange={setN}
        />
      </Controls>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`a picture of the ${n}-dimensional ${what} flattened into the plane, with the edges added at the last step highlighted`}
        style={{ width: "100%", maxWidth: W }}
      >
        {edges.map((e, i) => (
          <line
            key={i}
            x1={pts[e.a][0]}
            y1={pts[e.a][1]}
            x2={pts[e.b][0]}
            y2={pts[e.b][1]}
            stroke={e.fresh ? "var(--error)" : "var(--link)"}
            strokeWidth={e.fresh ? 1.6 : 1.2}
            strokeOpacity={0.8}
          />
        ))}
        {pts.map((p, i) => (
          <circle key={i} cx={p[0]} cy={p[1]} r={3} fill="currentColor" />
        ))}
      </svg>
      <Readout>
        {kind === "cube"
          ? `The ${n}-cube is two copies of the ${n - 1}-cube (blue), one moved along e${sub(n)}; the red edges join each corner to its copy. `
          : `The ${n}-simplex is the ${n - 1}-simplex together with one new vertex not in its flat; the red edges join every old vertex to the new one. `}
        Faces of each dimension:{" "}
        {counts.map((f, k) => `f${sub(k)} = ${f}`).join(", ")}. Euler&apos;s
        alternating sum:{" "}
        {counts
          .map((f, k) =>
            k === 0 ? `${f}` : k % 2 === 1 ? ` − ${f}` : ` + ${f}`,
          )
          .join("")}{" "}
        = {euler}, and 1 + (−1)<sup>{n - 1}</sup> = {target}.
      </Readout>
    </Viz>
  );
}
