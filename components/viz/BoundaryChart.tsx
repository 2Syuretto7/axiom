"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { levelSegments, segPath } from "./surface";

type Key = "disc" | "annulus" | "quadrants";
const REG: Record<Key, { name: string; f: (x: number, y: number) => number; g: (x: number, y: number) => [number, number] }> = {
  disc: { name: "disc, f = 1 − x² − y²", f: (x, y) => 1 - x * x - y * y, g: (x, y) => [-2 * x, -2 * y] },
  annulus: {
    name: "annulus, f = (x² + y² − ¼)(1 − x² − y²)",
    f: (x, y) => (x * x + y * y - 0.25) * (1 - x * x - y * y),
    g: (x, y) => {
      const r2 = x * x + y * y;
      const k = 2 * (1 - r2) - 2 * (r2 - 0.25);
      return [k * x, k * y];
    },
  },
  quadrants: { name: "two quadrants, f = xy", f: (x, y) => x * y, g: (x, y) => [y, x] },
};

/** Munkres Theorem 24.4 and Spivak problem 5-3: if f is C^r and Df has rank 1 wherever f = 0, then N = {f ≥ 0} is an n-manifold whose boundary is {f = 0}. Points with f > 0 are interior points; points with f = 0 have a chart from half-space. Where Df vanishes on {f = 0} the theorem says nothing, and for f = xy the set N fails to be a manifold with boundary at the origin. */
export function BoundaryChart() {
  const [key, setKey] = useState<Key>("disc");
  const [x10, setX10] = useState(6);
  const [y10, setY10] = useState(8);
  const R = REG[key];
  const x = x10 / 10;
  const y = y10 / 10;
  const v = R.f(x, y);
  const [gx, gy] = R.g(x, y);
  const gn = Math.hypot(gx, gy);
  const tol = 1e-9;
  const dots: [number, number][] = [];
  for (let i = -12; i <= 12; i++) for (let j = -12; j <= 12; j++) if (R.f(i / 10, j / 10) > 0) dots.push([i / 10, j / 10]);
  let verdict: string;
  if (v < -tol) verdict = "f(p) < 0, so p is not in N.";
  else if (v > tol) verdict = "f(p) > 0, so p is an interior point of N: the identity map on the open set {f > 0} is a chart about p, defined on an open subset of R².";
  else if (gn > tol) verdict = `f(p) = 0 and Df(p) = (${fmt(gx, 2)}, ${fmt(gy, 2)}) is not zero, so p is a boundary point of N. By the implicit function theorem, near p the curve f = 0 is a graph over one of the axes; straightening that graph to the axis turns a neighbourhood of p in N into an open subset of the half-plane H², with the curve f = 0 going to the edge. That is a chart about p from half-space.`;
  else verdict = "f(p) = 0 and Df(p) = 0: Theorem 24.4 does not apply. For f = xy the set N is two closed quadrants meeting only at the origin, and no neighbourhood of the origin in N looks like an open subset of R² or of H², since removing the origin disconnects every small one.";
  return (
    <Viz label="Interior and boundary points of {f ≥ 0}">
      <Controls>
        <Choice<Key> label="Region" value={key} onChange={setKey} options={(Object.keys(REG) as Key[]).map((k) => ({ value: k, label: REG[k].name }))} />
        <Stepper label="x of p" value={x10} min={-12} max={12} step={1} onChange={setX10} format={(t) => fmt(t / 10, 1)} />
        <Stepper label="y of p" value={y10} min={-12} max={12} step={1} onChange={setY10} format={(t) => fmt(t / 10, 1)} />
      </Controls>
      <Plot xmin={-1.3} xmax={1.3} ymin={-1.3} ymax={1.3} width={420} height={420} label={`The set N where ${R.name.split(", ")[1]} is at least 0, shaded with dots, its edge f = 0 drawn in blue, and the point p = (${fmt(x, 1)}, ${fmt(y, 1)}).`}>
        {(s) => (
          <>
            {dots.map(([a, b], i) => (
              <circle key={i} cx={s.x(a)} cy={s.y(b)} r={2} fill="var(--success)" opacity={0.45} />
            ))}
            <path d={segPath(levelSegments(R.f, -1.3, 1.3, -1.3, 1.3, 0, 120), s)} stroke="var(--link)" strokeWidth={2.2} fill="none" />
            <circle cx={s.x(x)} cy={s.y(y)} r={5} fill="var(--error)" />
          </>
        )}
      </Plot>
      <Readout>{`p = (${fmt(x, 1)}, ${fmt(y, 1)}), f(p) = ${fmt(v, 4)}. ${verdict}`}</Readout>
    </Viz>
  );
}
