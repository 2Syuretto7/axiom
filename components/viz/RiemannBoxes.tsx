"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";
import { SpaceView, type P3 } from "./space";
import type { F2 } from "./surface";

type Key = "quad" | "para" | "gauss" | "wave";
type Sample = "ll" | "ur" | "mid";

const FNS: Record<Key, { name: string; f: F2; box: [number, number, number, number]; exact: number; zmax: number }> = {
  quad: { name: "3x² − y on [0, 2] × [0, 2]", f: (x, y) => 3 * x * x - y, box: [0, 2, 0, 2], exact: 12, zmax: 12 },
  para: { name: "27 − 2x² − y² on [0, 3] × [0, 3]", f: (x, y) => 27 - 2 * x * x - y * y, box: [0, 3, 0, 3], exact: 162, zmax: 27 },
  gauss: { name: "e^(−x² − y²) on [−1, 1] × [−1, 1]", f: (x, y) => Math.exp(-x * x - y * y), box: [-1, 1, -1, 1], exact: 2.230985, zmax: 1 },
  wave: { name: "sin(x²) cos(y²) on [−1, 1] × [−1, 1]", f: (x, y) => Math.sin(x * x) * Math.cos(y * y), box: [-1, 1, -1, 1], exact: 1.122581, zmax: 1 },
};

const SAMPLES: Record<Sample, { name: string; u: number; v: number }> = {
  ll: { name: "lower left corners", u: 0, v: 0 },
  ur: { name: "upper right corners", u: 1, v: 1 },
  mid: { name: "midpoints", u: 0.5, v: 0.5 },
};

type Face = { pts: P3[]; neg: boolean; top: boolean };

/** A double Riemann sum: boxes over a grid of subrectangles, whose total volume approaches the double integral. */
export function RiemannBoxes() {
  const [key, setKey] = useState<Key>("quad");
  const [sample, setSample] = useState<Sample>("mid");
  const [m, setM] = useState(2);
  const [n, setN] = useState(2);
  const { f, name, box, exact, zmax } = FNS[key];
  const [a, b, c, d] = box;
  const R = 2.2;
  const dx = (b - a) / m;
  const dy = (d - c) / n;
  const X = (x: number) => -R + (2 * R * (x - a)) / (b - a);
  const Y = (y: number) => -R + (2 * R * (y - c)) / (d - c);
  const Z = (z: number) => (1.8 * R * z) / zmax - 0.6 * R;
  const { u, v } = SAMPLES[sample];
  let sum = 0;
  const faces: Face[] = [];
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      const x0 = a + i * dx;
      const y0 = c + j * dy;
      const h = f(x0 + u * dx, y0 + v * dy);
      sum += h * dx * dy;
      const [p, q, r, s] = [X(x0), X(x0 + dx), Y(y0), Y(y0 + dy)];
      const [lo, hi] = [Z(Math.min(0, h)), Z(Math.max(0, h))];
      const neg = h < 0;
      faces.push({ pts: [[p, r, Z(h)], [q, r, Z(h)], [q, s, Z(h)], [p, s, Z(h)]], neg, top: true });
      faces.push({ pts: [[p, r, lo], [q, r, lo], [q, r, hi], [p, r, hi]], neg, top: false });
      faces.push({ pts: [[p, s, lo], [q, s, lo], [q, s, hi], [p, s, hi]], neg, top: false });
      faces.push({ pts: [[p, r, lo], [p, s, lo], [p, s, hi], [p, r, hi]], neg, top: false });
      faces.push({ pts: [[q, r, lo], [q, s, lo], [q, s, hi], [q, r, hi]], neg, top: false });
    }
  }
  const floor: P3[] = [[-R, -R, Z(0)], [R, -R, Z(0)], [R, R, Z(0)], [-R, R, Z(0)]];
  const centre = (ps: P3[]): P3 => [0, 1, 2].map((k) => ps.reduce((t, w) => t + w[k], 0) / ps.length) as P3;
  return (
    <Viz label="Double Riemann sums">
      <Controls>
        <Choice label="function" value={key} onChange={(w) => setKey(w as Key)} options={(Object.keys(FNS) as Key[]).map((k) => ({ value: k, label: FNS[k].name }))} />
        <Choice label="sample points" value={sample} onChange={(w) => setSample(w as Sample)} options={(Object.keys(SAMPLES) as Sample[]).map((k) => ({ value: k, label: SAMPLES[k].name }))} />
        <Stepper label="m (along x)" value={m} min={1} max={16} step={1} onChange={setM} />
        <Stepper label="n (along y)" value={n} min={1} max={16} step={1} onChange={setN} />
      </Controls>
      <p className="mono-line">
        ΔA = {fmt(dx)} × {fmt(dy)} = {fmt(dx * dy)}; Riemann sum = <span className="hot">{fmt(sum, 4)}</span>; double integral = {fmt(exact, 4)}; error = {fmt(sum - exact, 4)}
      </p>
      <SpaceView R={R} label={`Boxes of a double Riemann sum for ${name}, with m = ${m} and n = ${n}.`} initialTilt={25} initialTurn={-30}>
        {(p) => {
          const sorted = faces.map((F) => ({ F, k: p.depth(centre(F.pts)) })).sort((A, B) => A.k - B.k);
          return (
            <>
              <path d={p.path(floor, true)} fill="currentColor" fillOpacity={0.05} stroke="currentColor" strokeOpacity={0.3} />
              {sorted.map(({ F }, i) => (
                <path key={i} d={p.path(F.pts, true)} fill={F.neg ? "var(--error)" : "var(--link)"} fillOpacity={F.top ? 0.55 : 0.3} stroke={F.neg ? "var(--error)" : "var(--link)"} strokeWidth={0.8} strokeOpacity={0.8} />
              ))}
            </>
          );
        }}
      </SpaceView>
      <Readout>{`Each box stands on one subrectangle of the grid, with area ΔA, and its height is the value of f at the chosen sample point of that subrectangle. Blue boxes count positively; red boxes, where f is negative, hang below the floor and count negatively. The Riemann sum is the total signed volume of the boxes. Raise m and n: the boxes thin out, hug the surface, and the sum closes in on the double integral, whichever sample points you use. Midpoints usually get there fastest, because the overshoot on one side of each box roughly cancels the undershoot on the other.`}</Readout>
    </Viz>
  );
}
