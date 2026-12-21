"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

const ZOOMS: { x: [number, number]; y: [number, number] }[] = [
  { x: [-1.5, 1.5], y: [-0.45, 0.45] },
  { x: [0.4, 1.0], y: [0.1, 0.28] },
  { x: [0.6, 0.75], y: [0.16, 0.2] },
  { x: [0.66, 0.7], y: [0.185, 0.195] },
];

/** Strogatz section 12.2: the Hénon map x′ = y + 1 − ax², y′ = bx with a = 1.4 and b = 0.3. It is invertible and contracts areas by the factor |b| = 0.3, and folds a region of the plane into a thin horseshoe inside itself. Its attractor looks like a curve, but successive enlargements of the box near (0.7, 0.19) show more and more strands: the attractor is locally the product of a curve and a Cantor set. */
export function HenonMap() {
  const [z, setZ] = useState(0);
  const [k, setK] = useState(14);
  const a = k / 10;
  const b = 0.3;
  const Z = ZOOMS[z];
  const pts: [number, number][] = [];
  const seen = new Set<number>();
  let x = 0;
  let y = 0;
  let escaped = false;
  const N = 20000 * (z + 1);
  for (let i = 0; i < N + 100; i++) {
    const nx = y + 1 - a * x * x;
    y = b * x;
    x = nx;
    if (Math.abs(x) > 1e3) {
      escaped = true;
      break;
    }
    if (i >= 100 && x >= Z.x[0] && x <= Z.x[1] && y >= Z.y[0] && y <= Z.y[1]) {
      const key = Math.round(((x - Z.x[0]) / (Z.x[1] - Z.x[0])) * 900) * 1000 + Math.round(((y - Z.y[0]) / (Z.y[1] - Z.y[0])) * 560);
      if (!seen.has(key)) {
        seen.add(key);
        pts.push([x, y]);
      }
    }
  }
  const tail: [number, number][] = [];
  if (!escaped) {
    for (let i = 0; i < 64; i++) {
      const nx = y + 1 - a * x * x;
      y = b * x;
      x = nx;
      tail.push([x, y]);
    }
  }
  let period = 0;
  for (let q = 1; q <= 32 && tail.length; q++) if (tail.slice(0, 32).every((p, i) => Math.hypot(p[0] - tail[i + q][0], p[1] - tail[i + q][1]) < 1e-6)) {
    period = q;
    break;
  }
  const sx = (v: number) => ((v - Z.x[0]) / (Z.x[1] - Z.x[0])) * 10;
  const sy = (v: number) => ((v - Z.y[0]) / (Z.y[1] - Z.y[0])) * 6;
  return (
    <Viz label="The Hénon map">
      <Controls>
        <Stepper label="a" value={k} min={2} max={14} onChange={setK} format={(v) => fmt(v / 10, 1)} />
        <Stepper label="zoom" value={z} min={0} max={ZOOMS.length - 1} onChange={setZ} format={(v) => `×${[1, 5, 20, 75][v]}`} />
      </Controls>
      <Plot xmin={0} xmax={10} ymin={0} ymax={6} width={500} height={320} label={`Iterates of the Hénon map with a = ${fmt(a, 1)} and b = 0.3, in the box from ${Z.x[0]} to ${Z.x[1]} in x and ${Z.y[0]} to ${Z.y[1]} in y.`}>
        {(s) => <path d={pts.map(([p, q]) => `M${s.x(sx(p)).toFixed(1)} ${s.y(sy(q)).toFixed(1)}h1`).join("")} stroke="var(--link)" strokeWidth={1.2} fill="none" />}
      </Plot>
      <Readout>
        Showing x from {Z.x[0]} to {Z.x[1]} and y from {Z.y[0]} to {Z.y[1]}, with the iterates of (0, 0) that fall in this box after a transient.{" "}
        {escaped ? "With this a the orbit escapes to infinity." : period ? `With a = ${fmt(a, 1)} the orbit settles onto an attracting cycle of period ${period}.` : "The orbit wanders over a strange attractor. Zoom in: each apparent curve splits into several strands, and they split again under further magnification."}{" "}
        Every application of the map multiplies areas by 0.3.
      </Readout>
    </Viz>
  );
}
