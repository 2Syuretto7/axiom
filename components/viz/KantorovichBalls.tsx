"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { levelSegments, segPath } from "./surface";

type Key = "hub" | "circle";
type V = [number, number];

// Each system F = (F1, F2) with its Jacobian and a global Lipschitz ratio M for the Jacobian, in Hubbard's length |A| = (Σ a²)^½.
const SYS: Record<Key, { name: string; F: (p: V) => V; J: (p: V) => [number, number, number, number]; M: number; note: string }> = {
  hub: {
    name: "x + cos y = 1.1, x² − sin y = −0.1",
    F: ([x, y]) => [x + Math.cos(y) - 1.1, x * x - Math.sin(y) + 0.1],
    J: ([x, y]) => [1, -Math.sin(y), 2 * x, -Math.cos(y)],
    M: 2,
    note: "Hubbard exercise 2.7.11. Here |DF(u) − DF(v)|² = 4(x₁ − x₂)² + 4 sin²((y₁ − y₂)/2) ≤ 4|u − v|², so M = 2.",
  },
  circle: {
    name: "x² + y² = 1, x = y",
    F: ([x, y]) => [x * x + y * y - 1, x - y],
    J: ([x, y]) => [2 * x, 2 * y, 1, -1],
    M: 2,
    note: "The circle meets the diagonal at ±(1/√2, 1/√2). DF changes by exactly 2(u − v) in its first row, so M = 2.",
  },
};

/** Hubbard section 2.7, Theorem 2.7.11: Newton's method x ↦ x − [DF(x)]⁻¹F(x) in the plane, its iterates, and the balls U₀ ⊃ U₁ ⊃ … of radius |hₙ| about aₙ₊₁. Kantorovich's theorem guarantees convergence when |F(a₀)| |[DF(a₀)]⁻¹|² M ≤ ½. */
export function KantorovichBalls() {
  const [key, setKey] = useState<Key>("hub");
  const [x4, setX4] = useState(0);
  const [y4, setY4] = useState(0);
  const sys = SYS[key];
  const a0: V = [x4 / 4, y4 / 4];
  const step = (p: V): { next: V; h: V; ok: boolean } => {
    const [a, b, c, d] = sys.J(p);
    const det = a * d - b * c;
    if (Math.abs(det) < 1e-12) return { next: p, h: [0, 0], ok: false };
    const [f1, f2] = sys.F(p);
    const h: V = [-(d * f1 - b * f2) / det, -(-c * f1 + a * f2) / det];
    return { next: [p[0] + h[0], p[1] + h[1]], h, ok: true };
  };
  const pts: V[] = [a0];
  const hs: number[] = [];
  let ok = true;
  for (let i = 0; i < 6 && ok; i++) {
    const s = step(pts[pts.length - 1]);
    ok = s.ok;
    if (ok) {
      pts.push(s.next);
      hs.push(Math.hypot(...s.h));
    }
  }
  const [a, b, c, d] = sys.J(a0);
  const det = a * d - b * c;
  const invLen = Math.abs(det) < 1e-12 ? Infinity : Math.hypot(a, b, c, d) / Math.abs(det);
  const kq = Math.hypot(...sys.F(a0)) * invLen * invLen * sys.M;
  const R = 2.2;
  const g1 = (x: number, y: number) => sys.F([x, y])[0];
  const g2 = (x: number, y: number) => sys.F([x, y])[1];
  return (
    <Viz label="Newton's method and Kantorovich's balls">
      <Controls>
        <Choice label="System" value={key} onChange={setKey} options={(Object.keys(SYS) as Key[]).map((q) => ({ value: q, label: SYS[q].name }))} />
        <Stepper label="start x₀" value={x4} min={-8} max={8} onChange={setX4} format={(v) => fmt(v / 4, 2)} />
        <Stepper label="start y₀" value={y4} min={-8} max={8} onChange={setY4} format={(v) => fmt(v / 4, 2)} />
      </Controls>
      <Plot xmin={-R} xmax={R} ymin={-R} ymax={R} width={380} height={380} label={`The curves F₁ = 0 and F₂ = 0 for the system ${sys.name}, Newton iterates from (${fmt(a0[0], 2)}, ${fmt(a0[1], 2)}), and the first Kantorovich balls.`}>
        {(s) => (
          <>
            <path d={segPath(levelSegments(g1, -R, R, -R, R, 0, 120), s)} stroke="var(--link)" fill="none" strokeWidth={1.4} />
            <path d={segPath(levelSegments(g2, -R, R, -R, R, 0, 120), s)} stroke="var(--error)" fill="none" strokeWidth={1.4} />
            {hs.slice(0, 3).map((r, i) => (
              <circle key={i} cx={s.x(pts[i + 1][0])} cy={s.y(pts[i + 1][1])} r={Math.abs(s.x(r) - s.x(0))} fill="none" stroke="currentColor" strokeDasharray="3 3" opacity={0.6} />
            ))}
            <polyline points={pts.map((p) => `${s.x(p[0])},${s.y(p[1])}`).join(" ")} fill="none" stroke="currentColor" strokeWidth={1.2} />
            {pts.map((p, i) => (
              <circle key={i} cx={s.x(p[0])} cy={s.y(p[1])} r={i === 0 ? 4 : 2.5} fill="currentColor" />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        {!Number.isFinite(invLen)
          ? "DF(a₀) is not invertible here, so Newton's method cannot even take its first step."
          : `Kantorovich's number |F(a₀)| |DF(a₀)⁻¹|² M is ${fmt(kq, 4)}, ${kq <= 0.5 ? "at most ½: convergence to a root in the first ball is guaranteed" : "more than ½: the theorem gives no guarantee from this start (Newton's method may still converge)"}. The step lengths are ${hs.map((h) => fmt(h, 6)).join(", ")}. ${sys.note}`}
      </Readout>
    </Viz>
  );
}
