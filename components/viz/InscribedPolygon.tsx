"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type P2 = [number, number];
type Key = "circle" | "twice" | "astroid" | "wiggle";
const CURVES: Record<Key, { name: string; g: (t: number) => P2; a: number; b: number; ts: (n: number) => number[]; win: [number, number, number, number]; length: string }> = {
  circle: {
    name: "the unit circle, once",
    g: (t) => [Math.cos(t), Math.sin(t)],
    a: 0,
    b: 2 * Math.PI,
    ts: (n) => Array.from({ length: n + 1 }, (_, k) => (2 * Math.PI * k) / n),
    win: [-1.3, 1.3, -1.3, 1.3],
    length: "The polygon lengths increase to 2π ≈ 6.2832.",
  },
  twice: {
    name: "the unit circle, twice (t ↦ e^{2it})",
    g: (t) => [Math.cos(2 * t), Math.sin(2 * t)],
    a: 0,
    b: 2 * Math.PI,
    ts: (n) => Array.from({ length: n + 1 }, (_, k) => (2 * Math.PI * k) / n),
    win: [-1.3, 1.3, -1.3, 1.3],
    length: "Same range as the circle, but the path goes round twice and its length is 4π ≈ 12.566 (Rudin exercise 6.18).",
  },
  astroid: {
    name: "the astroid (cos³t, sin³t)",
    g: (t) => [Math.cos(t) ** 3, Math.sin(t) ** 3],
    a: 0,
    b: 2 * Math.PI,
    ts: (n) => Array.from({ length: n + 1 }, (_, k) => (2 * Math.PI * k) / n),
    win: [-1.3, 1.3, -1.3, 1.3],
    length: "A curve with four cusps, where the velocity vanishes; it is still rectifiable, with length 6.",
  },
  wiggle: {
    name: "the graph of x cos(π/(2x))",
    g: (t) => [t, t === 0 ? 0 : t * Math.cos(Math.PI / (2 * t))],
    a: 0,
    b: 1,
    ts: (n) => [0, ...Array.from({ length: 2 * n }, (_, k) => 1 / (2 * n - k))],
    win: [-0.05, 1.05, -0.6, 0.6],
    length: "Vertices at Apostol's points 0, 1/(2n), …, 1/2, 1. The polygon length exceeds 1 + 1/2 + ⋯ + 1/n, so it is unbounded: the graph of this continuous function is not rectifiable (Apostol 6.17, Example 1).",
  },
};

/** Apostol section 6.10 (Definition 6.16, Theorem 6.17) and Rudin 6.26 and 6.27: polygons inscribed in a path, with vertices at the images of the partition points. The length of the path is the supremum of the polygon lengths. */
export function InscribedPolygon() {
  const [key, setKey] = useState<Key>("circle");
  const [n, setN] = useState(6);
  const C = CURVES[key];
  const dense: P2[] = Array.from({ length: 1601 }, (_, k) => C.g(C.a + ((C.b - C.a) * k) / 1600));
  const verts = C.ts(n).map(C.g);
  let len = 0;
  for (let k = 1; k < verts.length; k++) len += Math.hypot(verts[k][0] - verts[k - 1][0], verts[k][1] - verts[k - 1][1]);
  const [x0, x1, y0, y1] = C.win;
  return (
    <Viz label="inscribed polygons and arc length">
      <Controls>
        <Choice label="Path" value={key} onChange={setKey} options={(Object.keys(CURVES) as Key[]).map((k) => ({ value: k, label: CURVES[k].name }))} />
        <Stepper label="n" value={n} min={1} max={60} onChange={setN} />
      </Controls>
      <Plot xmin={x0} xmax={x1} ymin={y0} ymax={y1} width={420} height={key === "wiggle" ? 300 : 420} label={`The path ${C.name} with an inscribed polygon of ${verts.length - 1} sides, of total length ${fmt(len, 4)}.`}>
        {(s) => (
          <>
            <polyline points={dense.map(([x, y]) => `${s.x(x)},${s.y(y)}`).join(" ")} fill="none" stroke="currentColor" strokeWidth={1.2} opacity={0.5} />
            <polyline points={verts.map(([x, y]) => `${s.x(x)},${s.y(y)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={2} />
            {verts.map(([x, y], k) => (
              <circle key={k} cx={s.x(x)} cy={s.y(y)} r={3} fill="var(--error)" />
            ))}
          </>
        )}
      </Plot>
      <Readout>{`Polygon with ${verts.length - 1} sides: length Λ(P) = ${fmt(len, 4)}. ${C.length}`}</Readout>
    </Viz>
  );
}
