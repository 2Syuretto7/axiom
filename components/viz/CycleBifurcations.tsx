"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { type Pt, pts } from "./ode";

type Case = {
  label: string;
  F: (m: number) => (p: Pt) => Pt;
  range: [number, number, number];
  start: number;
  W: [number, number, number, number];
  starts: Pt[];
  text: string;
  section: (p: Pt, q: Pt) => boolean;
  rest: Pt;
  note: (m: number) => string;
};

const CASES: Record<string, Case> = {
  fold: {
    label: "fold of cycles",
    F: (m) => ([x, y]) => {
      const q = x * x + y * y;
      const g = m + q - q * q;
      return [g * x - y, x + g * y];
    },
    range: [-0.4, 0.1, 0.01],
    start: 13,
    W: [-1.5, 1.5, -1.5, 1.5],
    starts: [[1.4, 0], [0.75, 0], [0.3, 0]],
    text: "r′ = μr + r³ − r⁵, θ′ = 1",
    section: (p, q) => p[1] < 0 && q[1] >= 0 && q[0] > 0,
    rest: [0, 0],
    note: (m) =>
      m < -0.25
        ? "Below μ_c = −1/4 there are no cycles: every solution spirals into the origin."
        : m < 0
          ? `Two cycles, at r² = (1 ± √(1 + 4μ))/2: r = ${fmt(Math.sqrt((1 + Math.sqrt(1 + 4 * m)) / 2), 3)} (stable) and r = ${fmt(Math.sqrt((1 - Math.sqrt(1 + 4 * m)) / 2), 3)} (unstable). They were born together, at amplitude O(1), as μ rose through −1/4.`
          : "For μ > 0 the unstable cycle has vanished into the origin (a subcritical Hopf bifurcation), and the large cycle is the only attractor.",
  },
  infinite: {
    label: "infinite period",
    F: (m) => ([x, y]) => {
      const r = Math.hypot(x, y);
      const th = Math.atan2(y, x);
      const rd = r * (1 - r * r);
      const td = m - Math.sin(th);
      return [rd * Math.cos(th) - r * td * Math.sin(th), rd * Math.sin(th) + r * td * Math.cos(th)];
    },
    range: [0.8, 1.4, 0.02],
    start: 15,
    W: [-1.5, 1.5, -1.5, 1.5],
    starts: [[0.2, -0.1], [1.4, -0.1]],
    text: "r′ = r(1 − r²), θ′ = μ − sin θ",
    section: (p, q) => p[1] < 0 && q[1] >= 0 && q[0] > 0,
    rest: [0, 0],
    note: (m) =>
      m > 1
        ? `The cycle r = 1 has a bottleneck near θ = π/2; its period 2π/√(μ² − 1) = ${fmt((2 * Math.PI) / Math.sqrt(m * m - 1), 3)} blows up like (μ − 1)^(−1/2) as μ → 1.`
        : "For μ ≤ 1 a saddle and a node have appeared on the circle: the oscillation has stopped, and solutions come to rest at the node.",
  },
  homoclinic: {
    label: "homoclinic",
    F: (m) => ([x, y]) => [y, m * y + x - x * x + x * y],
    range: [-0.98, -0.8, 0.005],
    start: 12,
    W: [-1, 2.2, -1.6, 1.6],
    starts: [[1.05, 0]],
    text: "x′ = y, y′ = μy + x − x² + xy",
    section: (p, q) => p[0] < 1 && q[0] >= 1 && q[1] > 0,
    rest: [1, 0],
    note: (m) =>
      m < -0.8645
        ? "A stable cycle surrounds the spiral at (1, 0). As μ rises towards μ_c ≈ −0.8645 it swells towards the saddle at the origin, and its period grows like ln(1/(μ_c − μ))."
        : "Past μ_c the cycle has struck the saddle, become a homoclinic loop and broken: the solution now escapes past the saddle.",
  },
};

/** Strogatz section 8.4: global bifurcations of cycles. A fold (saddle-node) of cycles creates a stable and an unstable cycle at finite amplitude; an infinite-period bifurcation stops a cycle by putting a saddle-node on it; a homoclinic bifurcation destroys a cycle when it collides with a saddle. The readout measures the period of the attracting cycle when there is one. */
export function CycleBifurcations({ example = "fold" }: Record<string, string>) {
  const [key, setKey] = useState(CASES[example] ? example : "fold");
  const C = CASES[key];
  const [lo, , step] = C.range;
  const count = Math.round((C.range[1] - lo) / step);
  const [k, setK] = useState(C.start);
  const kk = Math.min(k, count);
  const m = lo + kk * step;
  const F = C.F(m);
  const h = 0.01;
  const orbits: Pt[][] = [];
  let period = NaN;
  C.starts.forEach((s0, j) => {
    let p: Pt = s0;
    const path: Pt[] = [p];
    const hits: number[] = [];
    let escaped = false;
    for (let i = 0; i < 30000; i++) {
      const k1 = F(p);
      const k2 = F([p[0] + (h / 2) * k1[0], p[1] + (h / 2) * k1[1]]);
      const k3 = F([p[0] + (h / 2) * k2[0], p[1] + (h / 2) * k2[1]]);
      const k4 = F([p[0] + h * k3[0], p[1] + h * k3[1]]);
      const q: Pt = [p[0] + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), p[1] + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])];
      if (!Number.isFinite(q[0]) || Math.abs(q[0]) > 20 || Math.abs(q[1]) > 20) {
        escaped = true;
        break;
      }
      if (C.section(p, q)) hits.push(i * h);
      p = q;
      if (i % 3 === 0) path.push(p);
    }
    orbits.push(path);
    if (j === 0 && !escaped && Math.hypot(p[0] - C.rest[0], p[1] - C.rest[1]) > 0.1 && hits.length >= 3 && hits[hits.length - 1] > 200) period = hits[hits.length - 1] - hits[hits.length - 2];
  });
  const [x0, x1, y0, y1] = C.W;
  return (
    <Viz label="Global bifurcations of cycles">
      <Controls>
        <Choice
          label="bifurcation"
          options={Object.entries(CASES).map(([value, v]) => ({ value, label: v.label }))}
          value={key}
          onChange={(v) => {
            setKey(v);
            setK(CASES[v].start);
          }}
        />
        <Stepper label="μ" value={kk} min={0} max={count} onChange={setK} format={(v) => fmt(lo + v * step, 3)} />
      </Controls>
      <Plot xmin={x0} xmax={x1} ymin={y0} ymax={y1} width={420} height={380} label={`Solutions of ${C.text} for μ = ${fmt(m, 3)}.`}>
        {(s) => (
          <>
            {orbits.map((o, i) => (
              <polyline key={i} points={pts(o, s)} fill="none" stroke={i === 0 ? "var(--link)" : "currentColor"} strokeOpacity={i === 0 ? 0.9 : 0.4} strokeWidth={1.1} />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        {C.text}, μ = {fmt(m, 3)}. {C.note(m)} {Number.isFinite(period) ? `Measured period of the highlighted solution: ${fmt(period, 3)}.` : ""}
      </Readout>
    </Viz>
  );
}
