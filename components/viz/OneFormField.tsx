"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { Arrow } from "./VectorSum";
import { FieldArrows, type V2 } from "./field";

type Key = "xdy" | "angle" | "radial" | "ydx";
const FORMS: Record<Key, { name: string; PQ: V2 }> = {
  xdy: { name: "x dy", PQ: (x) => [0, x] },
  angle: { name: "(−y dx + x dy)/(x² + y²)", PQ: (x, y) => { const r2 = x * x + y * y || 1e-9; return [-y / r2, x / r2]; } },
  radial: { name: "x dx + y dy", PQ: (x, y) => [x, y] },
  ydx: { name: "y dx", PQ: (_x, y) => [y, 0] },
};
const deg = Math.PI / 180;

/** Munkres section 29 and Spivak chapter 4: a 1-form ω = P dx + Q dy assigns to each point p a linear function on the tangent vectors (p; v) there, ω(p)(p; v) = P(p)v₁ + Q(p)v₂. Its coefficient vector (P, Q) is drawn faintly at grid points; the value on (p; v) is the length of v times the component of (P, Q) along v, and vectors along the dashed line are sent to 0. */
export function OneFormField() {
  const [key, setKey] = useState<Key>("angle");
  const [px10, setPx10] = useState(10);
  const [py10, setPy10] = useState(5);
  const [ang, setAng] = useState(60);
  const F = FORMS[key];
  const p = [px10 / 10, py10 / 10];
  const v = [Math.cos(ang * deg), Math.sin(ang * deg)];
  const [P, Q] = F.PQ(p[0], p[1]);
  const val = P * v[0] + Q * v[1];
  const nrm = Math.hypot(P, Q);
  const ker = nrm > 1e-9 ? [-Q / nrm, P / nrm] : null;
  const box: [number, number, number, number] = [-2, 2, -2, 2];
  return (
    <Viz label="A 1-form evaluated on tangent vectors">
      <Controls>
        <Choice<Key> label="Form ω" value={key} onChange={setKey} options={(Object.keys(FORMS) as Key[]).map((k) => ({ value: k, label: FORMS[k].name }))} />
        <Stepper label="x of p" value={px10} min={-18} max={18} step={1} onChange={setPx10} format={(t) => fmt(t / 10, 1)} />
        <Stepper label="y of p" value={py10} min={-18} max={18} step={1} onChange={setPy10} format={(t) => fmt(t / 10, 1)} />
        <Stepper label="direction of v" value={ang} min={0} max={345} step={15} onChange={setAng} format={(t) => `${t}°`} />
      </Controls>
      <Plot xmin={-2} xmax={2} ymin={-2} ymax={2} width={420} height={420} label={`The coefficient vectors (P, Q) of ω = ${F.name} drawn faintly, the point p = (${fmt(p[0], 1)}, ${fmt(p[1], 1)}) with the unit tangent vector v at ${ang} degrees, and the line of vectors at p on which ω vanishes.`}>
        {(s) => (
          <>
            <FieldArrows s={s} F={F.PQ} box={box} n={13} opacity={0.35} />
            {ker ? <line x1={s.x(p[0] - 1.2 * ker[0])} y1={s.y(p[1] - 1.2 * ker[1])} x2={s.x(p[0] + 1.2 * ker[0])} y2={s.y(p[1] + 1.2 * ker[1])} stroke="var(--success)" strokeDasharray="5 4" strokeWidth={2} /> : null}
            <Arrow s={s} x0={p[0]} y0={p[1]} x1={p[0] + v[0]} y1={p[1] + v[1]} color="var(--link)" />
            <circle cx={s.x(p[0])} cy={s.y(p[1])} r={4} fill="var(--error)" />
          </>
        )}
      </Plot>
      <Readout>
        {key === "angle" && px10 === 0 && py10 === 0 ? "This form is not defined at the origin: its coefficients blow up there. Move p away from the origin." : `At p, ω = ${fmt(P, 3)} dx + ${fmt(Q, 3)} dy. On the tangent vector (p; v) with v = (${fmt(v[0], 3)}, ${fmt(v[1], 3)}): ω(p)(p; v) = ${fmt(P, 3)}·${fmt(v[0], 3)} + ${fmt(Q, 3)}·${fmt(v[1], 3)} = ${fmt(val, 4)}. ${ker ? "Tangent vectors along the dashed green line are sent to 0; turning v past it changes the sign of the value." : "Here ω(p) is the zero tensor, so every tangent vector at p is sent to 0."}`}
      </Readout>
    </Viz>
  );
}
