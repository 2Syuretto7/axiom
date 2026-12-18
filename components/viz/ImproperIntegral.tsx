"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Mode = "tail" | "spike";
const PS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3];

/** Improper integrals of 1/xᵖ: the area out to t (or in to t) as t → ∞ (or t → 0⁺), converging exactly when p > 1 (or p < 1). */
export function ImproperIntegral() {
  const [mode, setMode] = useState<Mode>("tail");
  const [pi, setPi] = useState(5);
  const [k, setK] = useState(4);
  const p = PS[pi];
  const f = (x: number) => Math.pow(x, -p);
  // tail: t = 10^(k/4), k = 0..24 → t from 1 to 10⁶; spike: t = 10^(−k/4)
  const t = mode === "tail" ? Math.pow(10, k / 4) : Math.pow(10, -k / 4);
  const area = mode === "tail"
    ? (p === 1 ? Math.log(t) : (Math.pow(t, 1 - p) - 1) / (1 - p))
    : (p === 1 ? -Math.log(t) : (1 - Math.pow(t, 1 - p)) / (1 - p));
  const converges = mode === "tail" ? p > 1 : p < 1;
  const limit = mode === "tail" ? 1 / (p - 1) : 1 / (1 - p);
  const xmax = mode === "tail" ? 12 : 1.1;
  const ymax = mode === "tail" ? 1.2 : 8;
  const lo = mode === "tail" ? 1 : t;
  const hi = mode === "tail" ? Math.min(t, xmax) : 1;
  return (
    <Viz label="improper integrals of 1/x^p">
      <Controls>
        <Choice label="Integral" value={mode} onChange={(m) => { setMode(m); setK(4); }} options={[{ value: "tail", label: "∫ from 1 to t, t → ∞" }, { value: "spike", label: "∫ from t to 1, t → 0⁺" }]} />
        <Stepper label="p" value={pi} min={0} max={PS.length - 1} onChange={setPi} format={(i) => String(PS[i])} />
        <Stepper label="t" value={k} min={0} max={24} onChange={setK} format={(i) => (mode === "tail" ? Math.pow(10, i / 4) : Math.pow(10, -i / 4)).toPrecision(3)} />
      </Controls>
      <p className="mono-line">
        {mode === "tail" ? `∫₁ᵗ dx/x^${p}` : `∫ₜ¹ dx/x^${p}`} = <span className="hot">{fmt(area, 5)}</span> · {converges ? `converges to ${fmt(limit, 4)}` : "diverges to ∞"}
      </p>
      <Plot xmin={0} xmax={xmax} ymin={-0.04 * ymax} ymax={ymax} width={500} height={260} label={`The graph of 1/x^${p} with the area ${mode === "tail" ? "from 1 to t" : "from t to 1"} shaded.`}>
        {(s) => {
          const pts: string[] = [];
          pts.push(`${s.x(lo)},${s.y(0)}`);
          for (let i = 0; i <= 300; i++) { const x = lo + ((hi - lo) * i) / 300; pts.push(`${s.x(x)},${s.y(Math.min(f(x), ymax * 1.05))}`); }
          pts.push(`${s.x(hi)},${s.y(0)}`);
          return (
            <>
              <polygon points={pts.join(" ")} fill={converges ? "var(--success)" : "var(--error)"} opacity={0.28} />
              <path d={curve(f, 0.005, xmax, s, 500, ymax * 3)} fill="none" stroke="currentColor" strokeWidth={2} />
              {mode === "tail" && t > xmax ? <text x={s.x(xmax) - 4} y={s.y(ymax * 0.12)} textAnchor="end" fontSize={12} fill="currentColor">shading continues to t = {t.toPrecision(3)}</text> : null}
            </>
          );
        }}
      </Plot>
      <Readout>
        {mode === "tail"
          ? `Push t out towards a million. For p > 1 the area settles at 1/(p − 1); for p ≤ 1 it keeps growing, like ln t when p = 1 and like a power of t when p < 1. The graphs for p = 1 and p = 1.25 look almost alike, yet one area is infinite and the other is 4: what matters is how fast the tail dies.`
          : `Pull t in towards 0. Now the roles reverse: the spike at 0 has finite area when p < 1, namely 1/(1 − p), and infinite area when p ≥ 1. So 1/√x is integrable on (0, 1] but not on [1, ∞), and 1/x² is the other way round; 1/x fails at both ends.`}
      </Readout>
    </Viz>
  );
}
