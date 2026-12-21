"use client";

import { useMemo, useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type M = [number, number, number, number];

/** The monodromy matrix (columns: the solutions starting at (1, 0) and (0, 1)) of x'' + kx' + ω²(1 + ε cos t)x = 0 over one period 2π. */
export function monodromy(w: number, e: number, k: number, steps = 200): M {
  const h = (2 * Math.PI) / steps;
  const F = (t: number, x: number, v: number): [number, number] => [v, -k * v - w * w * (1 + e * Math.cos(t)) * x];
  const run = (x0: number, v0: number): [number, number] => {
    let x = x0;
    let v = v0;
    for (let i = 0; i < steps; i++) {
      const t = i * h;
      const a = F(t, x, v);
      const b = F(t + h / 2, x + (h / 2) * a[0], v + (h / 2) * a[1]);
      const c = F(t + h / 2, x + (h / 2) * b[0], v + (h / 2) * b[1]);
      const d = F(t + h, x + h * c[0], v + h * c[1]);
      x += (h / 6) * (a[0] + 2 * b[0] + 2 * c[0] + d[0]);
      v += (h / 6) * (a[1] + 2 * b[1] + 2 * c[1] + d[1]);
    }
    return [x, v];
  };
  const [a, c] = run(1, 0);
  const [b, d] = run(0, 1);
  return [a, b, c, d];
}

/** A period map with determinant D and trace T is stable when both multipliers lie inside the unit circle (or on it, when D = 1 and |T| < 2). */
const stableMap = (T: number, D: number) => Math.abs(T) < 1 + D;

const W0 = 0.05;
const W1 = 2;
const E1 = 1;
const COLS = 78;
const ROWS = 30;

/** Arnold section 28: the swing x'' + ω²(1 + ε cos t)x = 0 (Mathieu's equation), optionally with friction kx'. The period map over 2π preserves area when k = 0, and the zero solution is stable when |tr| < 2. The shaded tongues of instability touch the ω-axis at ω = 1/2, 1, 3/2, ...: parametric resonance. */
export function ParametricResonance({ friction = "none" }: Record<string, string>) {
  const [fr, setFr] = useState(friction === "some" ? "some" : "none");
  const [w20, setW] = useState(10);
  const [e20, setE] = useState(6);
  const k = fr === "some" ? 0.05 : 0;
  const chart = useMemo(() => {
    const cells: { w: number; e: number; unstable: boolean }[] = [];
    for (let i = 0; i < COLS; i++)
      for (let j = 0; j < ROWS; j++) {
        const w = W0 + ((i + 0.5) * (W1 - W0)) / COLS;
        const e = ((j + 0.5) * E1) / ROWS;
        const m = monodromy(w, e, k, 120);
        cells.push({ w, e, unstable: !stableMap(m[0] + m[3], m[0] * m[3] - m[1] * m[2]) });
      }
    return cells;
  }, [k]);
  const w = w20 / 20;
  const e = e20 / 20;
  const m = monodromy(w, e, k);
  const tr = m[0] + m[3];
  const det = m[0] * m[3] - m[1] * m[2];
  const stable = stableMap(tr, det);
  // The solution from (1, 0) over ten periods.
  const path: [number, number][] = [];
  {
    const n = 2000;
    const h = (20 * Math.PI) / n;
    let x = 1;
    let v = 0;
    path.push([0, x]);
    for (let i = 0; i < n; i++) {
      const t = i * h;
      const F = (tt: number, xx: number, vv: number): [number, number] => [vv, -k * vv - w * w * (1 + e * Math.cos(tt)) * xx];
      const a = F(t, x, v);
      const b = F(t + h / 2, x + (h / 2) * a[0], v + (h / 2) * a[1]);
      const c = F(t + h / 2, x + (h / 2) * b[0], v + (h / 2) * b[1]);
      const d = F(t + h, x + h * c[0], v + h * c[1]);
      x += (h / 6) * (a[0] + 2 * b[0] + 2 * c[0] + d[0]);
      v += (h / 6) * (a[1] + 2 * b[1] + 2 * c[1] + d[1]);
      path.push([t + h, x]);
    }
  }
  const Y = Math.min(50, Math.max(1.5, ...path.map(([, x]) => Math.abs(x))) * 1.05);
  const dw = (W1 - W0) / COLS;
  const de = E1 / ROWS;
  return (
    <Viz label="Parametric resonance on a swing">
      <Controls>
        <Choice label="friction" options={[{ value: "none", label: "none" }, { value: "some", label: "k = 0.05" }]} value={fr} onChange={setFr} />
        <Stepper label="ω" value={w20} min={1} max={40} onChange={setW} format={(n) => fmt(n / 20, 2)} />
        <Stepper label="ε" value={e20} min={0} max={20} onChange={setE} format={(n) => fmt(n / 20, 2)} />
      </Controls>
      <Plot xmin={0} xmax={W1} ymin={0} ymax={E1} width={520} height={240} label="The (ω, ε) plane, with the unstable parameters shaded.">
        {(s) => (
          <>
            {chart
              .filter((c) => c.unstable)
              .map((c, i) => (
                <rect key={i} x={s.x(c.w - dw / 2)} y={s.y(c.e + de / 2)} width={s.x(dw) - s.x(0) + 0.5} height={s.y(0) - s.y(de) + 0.5} fill="var(--error)" opacity={0.45} />
              ))}
            <circle cx={s.x(w)} cy={s.y(e)} r={5} fill="none" stroke="var(--link)" strokeWidth={2.5} />
          </>
        )}
      </Plot>
      <Plot xmin={0} xmax={20 * Math.PI} ymin={-Y} ymax={Y} width={520} height={180} label="The solution with x(0) = 1, x'(0) = 0 over ten periods of the coefficient.">
        {(s) => (
          <polyline
            points={path
              .filter((_, i) => i % 4 === 0)
              .map(([t, x]) => `${s.x(t).toFixed(1)},${s.y(Math.max(-Y, Math.min(Y, x))).toFixed(1)}`)
              .join(" ")}
            fill="none"
            stroke="var(--link)"
            strokeWidth={1.4}
          />
        )}
      </Plot>
      <Readout>
        x&apos;&apos; {k ? "+ 0.05x' " : ""}+ ω²(1 + ε cos t)x = 0 with ω = {fmt(w, 2)}, ε = {fmt(e, 2)}. The map over one period 2π has trace {fmt(tr, 4)} and determinant {fmt(det, 4)}
        {k ? ` (= e^(−2πk) = ${fmt(Math.exp(-2 * Math.PI * k), 4)}, by Liouville)` : " (= 1: it preserves area)"}.{" "}
        {stable
          ? `Since |trace| < 1 + det, the multipliers lie ${k ? "inside" : "on"} the unit circle and the zero solution is stable: the swing ${k ? "settles down" : "keeps swinging with bounded amplitude"}.`
          : "Since |trace| > 1 + det, one multiplier lies outside the unit circle and the zero solution is unstable: pumping the swing makes it grow exponentially."}{" "}
        Shaded: the unstable parameters. {k ? "Friction lifts the tongues off the ω-axis: a small pumping no longer suffices." : "The tongues reach down to the ω-axis exactly at ω = 1/2, 1, 3/2, ...: a swing is pumped up most easily at twice its natural frequency."}
      </Readout>
    </Viz>
  );
}
