"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt, type Scale } from "./plot";

type P = { name: string; f: (t: number) => number; t1: number; R: number; note: string };

const PI = Math.PI;
const CURVES: Record<string, P> = {
  circle: { name: "r = 4 sin θ", f: (t) => 4 * Math.sin(t), t1: 2 * PI, R: 5, note: "Multiplying by r gives x² + y² = 4y: the circle of radius 2 centred at (0, 2). For π < θ < 2π, r is negative and the point retraces the same circle, so the curve is drawn twice." },
  shifted: { name: "r = 6 cos θ − 8 sin θ", f: (t) => 6 * Math.cos(t) - 8 * Math.sin(t), t1: PI, R: 11, note: "x² + y² = 6x − 8y: the circle of radius 5 centred at (3, −4), which passes through the pole. Half a turn of θ traces it once." },
  cardioid: { name: "cardioid: r = 2 + 2 cos θ", f: (t) => 2 + 2 * Math.cos(t), t1: 2 * PI, R: 4.6, note: "r is never negative and reaches 0 only at θ = π, where the curve has a cusp at the pole. Symmetric about the polar axis, since cos(−θ) = cos θ." },
  dimpled: { name: "limaçon: r = 3 − 2 cos θ", f: (t) => 3 - 2 * Math.cos(t), t1: 2 * PI, R: 5.6, note: "Since 3 > 2, r stays between 1 and 5 and never reaches the pole: a dimpled limaçon." },
  looped: { name: "limaçon: r = 1 + 2 cos θ", f: (t) => 1 + 2 * Math.cos(t), t1: 2 * PI, R: 3.6, note: "Here r is negative for 2π/3 < θ < 4π/3, and those points land on the opposite side of the pole: the inner loop." },
  rose2: { name: "rose: r = 3 sin 2θ", f: (t) => 3 * Math.sin(2 * t), t1: 2 * PI, R: 3.6, note: "Four petals. While sin 2θ < 0 the point is drawn on the opposite side of the pole, which fills in the petals in the 2nd and 4th quadrants instead of retracing." },
  rose3: { name: "rose: r = 2 cos 3θ", f: (t) => 2 * Math.cos(3 * t), t1: PI, R: 2.6, note: "Three petals, all traced by θ in [0, π]. For odd n, r(θ + π) = −r(θ), so the second half-turn retraces the first: n petals, not 2n." },
  lemniscate: { name: "lemniscate: r² = 4 cos 2θ (r ≥ 0)", f: (t) => (Math.cos(2 * t) >= 0 ? 2 * Math.sqrt(Math.cos(2 * t)) : NaN), t1: 2 * PI, R: 2.6, note: "r is defined only where cos 2θ ≥ 0. The figure eight is symmetric about both axes and the pole, since the equation is unchanged by θ → −θ and by θ → π + θ." },
  spiral: { name: "spiral of Archimedes: r = θ", f: (t) => t, t1: 4 * PI, R: 13, note: "The distance from the pole grows in step with the angle, so successive turns are a constant 2π apart. In Cartesian form this is x tan √(x² + y²) = y, which is hopeless." },
  logspiral: { name: "logarithmic spiral: r = e^(θ/6)", f: (t) => Math.exp(t / 6), t1: 4 * PI, R: 8.5, note: "Each turn multiplies r by e^(2π/6) ≈ 2.85. The curve meets every ray from the pole at the same angle, which is why shells grow in this shape: stretch problem 12." },
  butterfly: { name: "r = e^(sin θ) − 2 cos 4θ", f: (t) => Math.exp(Math.sin(t)) - 2 * Math.cos(4 * t), t1: 2 * PI, R: 4.8, note: "A curve with no simple Cartesian description at all. Polar coordinates handle it as easily as a circle." },
};

const N = 96;

function polarPath(f: (t: number) => number, a: number, b: number, s: Scale, n: number): string {
  let d = "";
  let pen = false;
  for (let i = 0; i <= n; i++) {
    const t = a + ((b - a) * i) / n;
    const r = f(t);
    if (!Number.isFinite(r)) { pen = false; continue; }
    d += `${pen ? "L" : "M"}${s.x(r * Math.cos(t)).toFixed(1)},${s.y(r * Math.sin(t)).toFixed(1)}`;
    pen = true;
  }
  return d;
}

/** A polar curve r = f(θ) traced as θ turns, beside the ordinary graph of r against θ. */
export function PolarCurve() {
  const [key, setKey] = useState("cardioid");
  const [k, setK] = useState(24);
  const c = CURVES[key];
  const t = (c.t1 * k) / N;
  const r = c.f(t);
  const ok = Number.isFinite(r);
  const R = c.R;
  const rings: number[] = [];
  const ringStep = R > 8 ? 2 : 1;
  for (let q = ringStep; q < R; q += ringStep) rings.push(q);
  const rays = Array.from({ length: 12 }, (_, i) => (i * PI) / 6);
  let rmin = 0;
  let rmax = 0;
  for (let i = 0; i <= 200; i++) {
    const v = c.f((c.t1 * i) / 200);
    if (Number.isFinite(v)) { rmin = Math.min(rmin, v); rmax = Math.max(rmax, v); }
  }
  const pad = 0.15 * (rmax - rmin || 1);
  return (
    <Viz label="Polar curves">
      <Controls>
        <Choice label="Curve" value={key} onChange={(v) => { setKey(v); setK(24); }} options={Object.keys(CURVES).map((q) => ({ value: q, label: CURVES[q].name }))} />
        <Stepper label="θ" value={k} min={0} max={N} onChange={setK} format={() => `${fmt(t, 3)} (${fmt((t * 180) / PI, 1)}°)`} />
      </Controls>
      <p className="mono-line">
        θ = {fmt(t, 3)} · r = {ok ? fmt(r, 3) : "undefined"}
        {ok ? <span className="hot"> · (x, y) = ({fmt(r * Math.cos(t), 3)}, {fmt(r * Math.sin(t), 3)})</span> : null}
        {ok && r < 0 ? " · r < 0: plotted on the opposite ray" : ""}
      </p>
      <Plot xmin={0} xmax={c.t1} ymin={rmin - pad} ymax={rmax + pad} width={520} height={150} label={`The graph of r against θ for ${c.name}.`}>
        {(s) => (
          <>
            <path d={(() => { let d = ""; let pen = false; for (let i = 0; i <= 400; i++) { const q = (c.t1 * i) / 400; const v = c.f(q); if (!Number.isFinite(v)) { pen = false; continue; } d += `${pen ? "L" : "M"}${s.x(q).toFixed(1)},${s.y(v).toFixed(1)}`; pen = true; } return d; })()} fill="none" stroke="var(--link)" strokeWidth={1.8} />
            <line x1={s.x(t)} x2={s.x(t)} y1={s.y(rmin - pad)} y2={s.y(rmax + pad)} stroke="var(--error)" strokeDasharray="3 4" />
            {ok ? <circle cx={s.x(t)} cy={s.y(r)} r={4} fill="var(--error)" /> : null}
          </>
        )}
      </Plot>
      <Plot xmin={-R} xmax={R} ymin={-R} ymax={R} width={400} height={400} label={`The polar curve ${c.name}, traced from θ = 0 to θ = ${fmt(t, 3)}.`}>
        {(s) => {
          const u = (v: number) => Math.abs(s.x(v) - s.x(0));
          const far = 2 * R;
          return (
            <>
              {rings.map((q) => <circle key={`ring${q}`} cx={s.x(0)} cy={s.y(0)} r={u(q)} fill="none" stroke="currentColor" opacity={0.1} />)}
              {rays.map((a, i) => <line key={`ray${i}`} x1={s.x(0)} y1={s.y(0)} x2={s.x(far * Math.cos(a))} y2={s.y(far * Math.sin(a))} stroke="currentColor" opacity={0.08} />)}
              <path d={polarPath(c.f, 0, c.t1, s, 800)} fill="none" stroke="currentColor" opacity={0.25} strokeWidth={1.5} />
              {k > 0 ? <path d={polarPath(c.f, 0, t, s, 600)} fill="none" stroke="var(--link)" strokeWidth={2.4} /> : null}
              <line x1={s.x(0)} y1={s.y(0)} x2={s.x(far * Math.cos(t))} y2={s.y(far * Math.sin(t))} stroke="var(--success)" strokeWidth={1.2} />
              {ok && r < 0 ? <line x1={s.x(0)} y1={s.y(0)} x2={s.x(r * Math.cos(t))} y2={s.y(r * Math.sin(t))} stroke="var(--error)" strokeWidth={1.4} strokeDasharray="4 3" /> : null}
              {ok ? <circle cx={s.x(r * Math.cos(t))} cy={s.y(r * Math.sin(t))} r={4.5} fill="var(--error)" /> : null}
            </>
          );
        }}
      </Plot>
      <Readout>{`Top: r as an ordinary function of θ. Bottom: the same function drawn in polar coordinates. The green ray points in direction θ; the red point is at signed distance r along it (dashed when r < 0, which puts the point on the opposite side of the pole). ${c.note}`}</Readout>
    </Viz>
  );
}
