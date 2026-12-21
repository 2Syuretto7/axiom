"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type P = [number, number];
type Key = "spiral" | "squash" | "wave";
const MAPS: Record<Key, { name: string; f: (p: P) => P; c: number; note: string }> = {
  spiral: {
    name: "turn 40° and shrink by 0.8",
    f: ([x, y]) => {
      const a = (40 * Math.PI) / 180;
      return [0.8 * (Math.cos(a) * x - Math.sin(a) * y) + 1, 0.8 * (Math.sin(a) * x + Math.cos(a) * y) - 0.5];
    },
    c: 0.8,
    note: "Every distance shrinks by exactly 0.8, so the squares spiral in at a steady rate.",
  },
  squash: {
    name: "shear, shrinking unevenly",
    f: ([x, y]) => [0.4 * x + 0.3 * y + 1, 0.85 * y - 0.6],
    c: 0.92,
    note: "The linear part [0.4 0.3; 0 0.85] has operator norm about 0.913, so c = 0.92 works. The map shrinks unevenly: the images flatten quickly, then creep towards the fixed point at the slower rate.",
  },
  wave: {
    name: "(1 + cos(y)/2, sin(x)/2)",
    f: ([x, y]) => [1 + 0.5 * Math.cos(y), 0.5 * Math.sin(x)],
    c: 0.5,
    note: "A non-linear map. Its derivative has norm at most 0.5 everywhere, so by the mean value inequality it is a contraction with c = 0.5.",
  },
};

function square(): P[] {
  const out: P[] = [];
  const k = 40;
  for (let i = 0; i < k; i++) out.push([-3 + (6 * i) / k, -3]);
  for (let i = 0; i < k; i++) out.push([3, -3 + (6 * i) / k]);
  for (let i = 0; i < k; i++) out.push([3 - (6 * i) / k, 3]);
  for (let i = 0; i < k; i++) out.push([-3, 3 - (6 * i) / k]);
  return out;
}

/** Rudin 9.22 and 9.23, Pugh section 4.5 (Theorem 24, both proofs) and Apostol 4.48: a contraction of the plane applied again and again to a square. The images shrink to the unique fixed point, and the orbit of a corner converges to it at the rate cⁿ. */
export function ContractionPlane() {
  const [key, setKey] = useState<Key>("spiral");
  const [n, setN] = useState(3);
  const { f, c, note } = MAPS[key];
  let shapes: P[][] = [square()];
  for (let k = 1; k <= n; k++) shapes = [...shapes, shapes[k - 1].map(f)];
  const orbit: P[] = [[-3, 3]];
  for (let k = 1; k <= n; k++) orbit.push(f(orbit[k - 1]));
  let fp: P = [0, 0];
  for (let k = 0; k < 400; k++) fp = f(fp);
  const dist = (p: P, q: P) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const d01 = dist(orbit[0], f(orbit[0]));
  const bound = (Math.pow(c, n) / (1 - c)) * d01;
  const err = dist(orbit[n], fp);
  return (
    <Viz label="a contraction of the plane">
      <Controls>
        <Choice label="Map" value={key} onChange={setKey} options={(Object.keys(MAPS) as Key[]).map((k) => ({ value: k, label: MAPS[k].name }))} />
        <Stepper label="iterations n" value={n} min={0} max={12} onChange={setN} />
      </Controls>
      <Plot xmin={-3.5} xmax={3.5} ymin={-3.5} ymax={3.5} width={420} height={420} label={`The square and its first ${n} images under the map, with the orbit of the top-left corner.`}>
        {(s) => (
          <>
            {shapes.map((sh, k) => (
              <polygon key={k} points={sh.map(([x, y]) => `${s.x(x)},${s.y(y)}`).join(" ")} fill="var(--link)" fillOpacity={0.08} stroke="var(--link)" strokeWidth={k === n ? 2 : 1} opacity={0.35 + (0.65 * (k + 1)) / (n + 1)} />
            ))}
            <polyline points={orbit.map(([x, y]) => `${s.x(x)},${s.y(y)}`).join(" ")} fill="none" stroke="var(--error)" strokeWidth={1.2} />
            {orbit.map(([x, y], k) => (
              <circle key={k} cx={s.x(x)} cy={s.y(y)} r={3.5} fill="var(--error)" />
            ))}
            <circle cx={s.x(fp[0])} cy={s.y(fp[1])} r={5} fill="none" stroke="currentColor" strokeWidth={2} />
          </>
        )}
      </Plot>
      <Readout>
        {`Fixed point ≈ (${fmt(fp[0], 3)}, ${fmt(fp[1], 3)}), circled. After n = ${n} steps the corner is at distance ${fmt(err, 4)} from it; the a priori bound cⁿ d(x₀, x₁)/(1 − c) with c = ${c} gives ${fmt(bound, 4)}. ${note}`}
      </Readout>
    </Viz>
  );
}
