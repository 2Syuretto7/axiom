"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt, type Scale } from "./plot";

type Wheel = { cx: number; cy: number; r: number };
type C = {
  name: string;
  x: (t: number) => number;
  y: (t: number) => number;
  t0: number;
  t1: number;
  tName?: string;
  xr: [number, number];
  yr: [number, number];
  wheel?: (t: number) => Wheel;
  fixed?: Wheel;
  note: string;
};

const hypo = (a: number, b: number, turns: number, cusps: string): C => ({
  name: `hypocycloid, a/b = ${a / b}`,
  x: (t) => (a - b) * Math.cos(t) + b * Math.cos(((a - b) / b) * t),
  y: (t) => (a - b) * Math.sin(t) - b * Math.sin(((a - b) / b) * t),
  t0: 0,
  t1: 2 * Math.PI * turns,
  xr: [-a - 0.6, a + 0.6],
  yr: [-a - 0.6, a + 0.6],
  wheel: (t) => ({ cx: (a - b) * Math.cos(t), cy: (a - b) * Math.sin(t), r: b }),
  fixed: { cx: 0, cy: 0, r: a },
  note: `A wheel of radius b rolls inside a fixed circle of radius a. Its centre moves on the circle of radius a − b, and the point turns about the centre at rate (a − b)/b. ${cusps}`,
});

const cyc = (b: number, kind: string, note: string): C => ({
  name: kind,
  x: (t) => t - b * Math.sin(t),
  y: (t) => 1 - b * Math.cos(t),
  t0: 0,
  t1: 4 * Math.PI,
  xr: [-1, 13.6],
  yr: [-1.4, 3.4],
  wheel: (t) => ({ cx: t, cy: 1, r: 1 }),
  note,
});

const CURVES: Record<string, C> = {
  line: { name: "line: x = t − 1, y = 2t + 4", x: (t) => t - 1, y: (t) => 2 * t + 4, t0: -3, t1: 2, xr: [-6, 4], yr: [-3, 9], note: "Eliminate t = x + 1: y = 2x + 6. The restriction −3 ≤ t ≤ 2 cuts out the segment from (−4, −2) to (1, 8)." },
  parabola: { name: "parabola: x = t² − 3, y = 2t + 1", x: (t) => t * t - 3, y: (t) => 2 * t + 1, t0: -2, t1: 3, xr: [-4, 7], yr: [-4, 8], note: "Eliminate t = (y − 1)/2: x = (y² − 2y − 11)/4, a parabola opening to the right. The point slows to a stop in the x-direction at t = 0 and turns back." },
  circle: { name: "circle: x = 4 cos t, y = 4 sin t", x: (t) => 4 * Math.cos(t), y: (t) => 4 * Math.sin(t), t0: 0, t1: 2 * Math.PI, xr: [-5, 5], yr: [-5, 5], note: "cos²t + sin²t = 1 gives x² + y² = 16. The point goes once round, anticlockwise, starting and ending at (4, 0)." },
  ellipse: { name: "ellipse: x = 4 cos t, y = 3 sin t", x: (t) => 4 * Math.cos(t), y: (t) => 3 * Math.sin(t), t0: 0, t1: 2 * Math.PI, xr: [-5, 5], yr: [-4, 4], note: "(x/4)² + (y/3)² = cos²t + sin²t = 1: an ellipse with semi-axes 4 and 3, traced anticlockwise." },
  cycloid: cyc(1, "cycloid: x = t − sin t, y = 1 − cos t", "A wheel of radius 1 rolls to the right; t is the angle it has turned. The centre is at (t, 1) and the point sits at (−sin t, −cos t) relative to it. Each time the point touches the ground it stops dead: a cusp."),
  curtate: cyc(0.5, "curtate cycloid: x = t − ½ sin t, y = 1 − ½ cos t", "The point is half-way along a spoke (b = 0.5). Its path rises and falls less and never touches the ground, so there are no cusps."),
  prolate: cyc(1.6, "prolate cycloid: x = t − 1.6 sin t, y = 1 − 1.6 cos t", "The point is on a flange beyond the rim (b = 1.6), like a train wheel. Near the bottom it moves backwards while the train moves forwards: the loops."),
  astroid: hypo(4, 1, 1, "With a/b = 4 the curve closes after one lap with four cusps: the astroid, x^(2/3) + y^(2/3) = 4^(2/3)."),
  deltoid: hypo(3, 1, 1, "With a/b = 3 there are three cusps: the deltoid."),
  fivehalf: hypo(5, 2, 2, "With a/b = 5/2 the curve closes only after the wheel's centre goes round twice, with five cusps. An irrational ratio would never close."),
  lissajous: { name: "Lissajous: x = sin 4t, y = sin 3t", x: (t) => Math.sin(4 * t), y: (t) => Math.sin(3 * t), t0: 0, t1: 2 * Math.PI, xr: [-1.3, 1.3], yr: [-1.3, 1.3], note: "Two vibrations at right angles, with frequencies in the ratio 4 : 3. The curve fills a square and closes after t = 2π, when both have completed whole cycles." },
  witch: { name: "witch of Agnesi: x = 2 cot θ, y = 2 sin² θ", x: (t) => 2 / Math.tan(t), y: (t) => 2 * Math.sin(t) ** 2, t0: 0.12, t1: Math.PI - 0.12, tName: "θ", xr: [-8, 8], yr: [-1, 3], fixed: { cx: 0, cy: 1, r: 1 }, note: "With a = 1, eliminating θ gives y = 8/(x² + 4). The point comes in from the right as θ grows from 0 and leaves to the left as θ approaches π." },
  spiral: { name: "spiral: x = t cos t, y = t sin t", x: (t) => t * Math.cos(t), y: (t) => t * Math.sin(t), t0: 0, t1: 4 * Math.PI, xr: [-13, 13], yr: [-13, 13], note: "The distance from the origin is t and the direction is the angle t: the spiral of Archimedes. Successive turns are 2π apart." },
  hyperbola: { name: "x = cosh t, y = sinh t", x: Math.cosh, y: Math.sinh, t0: -2, t1: 2, xr: [-1, 5], yr: [-4, 4], note: "cosh²t − sinh²t = 1, so x² − y² = 1, and x = cosh t ≥ 1 picks out the right branch only. This is why cosh and sinh are called hyperbolic functions." },
};

const N = 60;

function trace(c: C, upTo: number, s: Scale, n = 600): string {
  let d = "";
  const steps = Math.max(2, Math.round((n * (upTo - c.t0)) / (c.t1 - c.t0)));
  for (let i = 0; i <= steps; i++) {
    const t = c.t0 + ((upTo - c.t0) * i) / steps;
    d += `${i ? "L" : "M"}${s.x(c.x(t)).toFixed(1)},${s.y(c.y(t)).toFixed(1)}`;
  }
  return d;
}

/** A point traced along a parametric curve as the parameter increases, with the rolling wheel for cycloids and hypocycloids. */
export function ParametricCurve() {
  const [key, setKey] = useState("cycloid");
  const [k, setK] = useState(30);
  const c = CURVES[key];
  const t = c.t0 + ((c.t1 - c.t0) * k) / N;
  const px = c.x(t);
  const py = c.y(t);
  const w = c.wheel ? c.wheel(t) : null;
  const width = 520;
  const ratio = (c.yr[1] - c.yr[0]) / (c.xr[1] - c.xr[0]);
  const height = Math.round(Math.min(440, Math.max(180, 48 + (width - 48) * ratio)));
  const tn = c.tName ?? "t";
  return (
    <Viz label="Parametric curves">
      <Controls>
        <Choice label="Curve" value={key} onChange={(v) => { setKey(v); setK(30); }} options={Object.keys(CURVES).map((q) => ({ value: q, label: CURVES[q].name }))} />
        <Stepper label={tn} value={k} min={0} max={N} onChange={setK} format={() => fmt(t, 3)} />
      </Controls>
      <p className="mono-line">
        {tn} = {fmt(t, 3)} · <span className="hot">(x, y) = ({fmt(px, 3)}, {fmt(py, 3)})</span>
      </p>
      <Plot xmin={c.xr[0]} xmax={c.xr[1]} ymin={c.yr[0]} ymax={c.yr[1]} width={width} height={height} label={`The curve ${c.name}, traced from ${tn} = ${fmt(c.t0, 3)} to ${tn} = ${fmt(t, 3)}.`}>
        {(s) => {
          const r = (q: number) => Math.abs(s.x(q) - s.x(0));
          return (
            <>
              {c.fixed ? <ellipse cx={s.x(c.fixed.cx)} cy={s.y(c.fixed.cy)} rx={r(c.fixed.r)} ry={Math.abs(s.y(c.fixed.r) - s.y(0))} fill="none" stroke="currentColor" opacity={0.35} /> : null}
              <path d={trace(c, c.t1, s)} fill="none" stroke="currentColor" opacity={0.18} strokeWidth={1.5} />
              <path d={trace(c, t, s)} fill="none" stroke="var(--link)" strokeWidth={2.2} />
              {w ? (
                <>
                  <ellipse cx={s.x(w.cx)} cy={s.y(w.cy)} rx={r(w.r)} ry={Math.abs(s.y(w.r) - s.y(0))} fill="none" stroke="var(--success)" strokeWidth={1.5} />
                  <line x1={s.x(w.cx)} y1={s.y(w.cy)} x2={s.x(px)} y2={s.y(py)} stroke="var(--success)" strokeWidth={1.2} />
                  <circle cx={s.x(w.cx)} cy={s.y(w.cy)} r={2.5} fill="var(--success)" />
                </>
              ) : null}
              <circle cx={s.x(c.x(c.t0))} cy={s.y(c.y(c.t0))} r={3} fill="currentColor" opacity={0.5} />
              <circle cx={s.x(px)} cy={s.y(py)} r={4.5} fill="var(--error)" />
            </>
          );
        }}
      </Plot>
      <Readout>{`Grey: the whole curve. Blue: the part traced so far, from the grey dot; its direction is the orientation. ${c.note}`}</Readout>
    </Viz>
  );
}
