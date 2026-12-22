"use client";

import { useState } from "react";
import { by, type C, c, cos, Curve, inv, minus, Pair, plus, sample, sin, times } from "./complex";
import { Dot, FullLine, Handle, Poly, Seg, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

const SQUEEZE = 10;
const mod = (x: number) => x - Math.floor(x);
/** Points of the torus and the points (℘, ℘′) of the cubic curve: adding is drawing a line. */
export function WpCurve() {
  const [h, setH] = useState(1);
  const [z1, setZ1] = useState<C>(c(0.1, 0.5));
  const [z2, setZ2] = useState<C>(c(0.72, 0));
  const P = (z: C): C => {
    let p = c(-lattice(h));
    let d = c(0);
    for (let m = -6; m <= 6; m++) {
      const w = by(c(z.x, z.y * h + m * h), Math.PI);
      const s = inv(sin(w));
      const s2 = times(s, s);
      p = plus(p, by(s2, Math.PI ** 2));
      d = minus(d, by(times(cos(w), times(s, s2)), 2 * Math.PI ** 3));
    }
    return c(p.x, d.x / SQUEEZE);
  };
  const z3 = c(mod(-(z1.x + z2.x) + 1e-12), mod(-(z1.y + z2.y) + 1e-12) > 0.25 ? 0.5 : 0);
  const infinite = z3.y === 0 && Math.min(z3.x, 1 - z3.x) < 0.004;
  const [p1, p2, p3] = [z1, z2, z3].map(P);
  const e = [P(c(0.5, 0)).x, P(c(0.5, 0.5)).x, P(c(0, 0.5)).x];
  const same = Math.hypot(z1.x - z2.x, z1.y - z2.y) < 1e-6;
  const slope = same ? (12 * p1.x ** 2 - 4 * (e[0] ** 2 + e[1] ** 2 + e[2] ** 2) / 2) / (2 * p1.y * SQUEEZE) / SQUEEZE : (p2.y - p1.y) / (p2.x - p1.x);
  const upright = infinite || !Number.isFinite(slope) || Math.abs(slope) > 1e4;
  const real = sample((t) => P(c(t, 0)), 0.12, 0.88, 200);
  const oval = sample((t) => P(c(t, 0.5)), 0, 1, 160);
  const box = { xmin: -12, xmax: 20, ymin: -16, ymax: 16 };
  const along = (x: number) => c(x, p1.y + slope * (x - p1.x));
  const hold = (q: C) => c(Math.max(0, Math.min(0.99, q.x)), q.y > h / 4 ? 0.5 : 0);
  const set = (f: (z: C) => void) => (q: C) => { const w = hold(q); f(w.y === 0 ? c(Math.max(0.14, Math.min(0.86, w.x)), 0) : w); };
  const place = (z: C) => c(z.x, z.y * h);
  const outside = p3.x > box.xmax || Math.abs(p3.y) > box.ymax;
  return (
    <Viz label="adding points of a cubic curve">
      <Controls>
        <Stepper label="height of the cell" value={h} min={0.8} max={1.6} step={0.1} onChange={setH} format={(v) => fmt(v, 1)} />
        <button type="button" className="viz-button" onClick={() => setZ2(z1)}>Put z₂ on z₁</button>
      </Controls>
      <Pair names={["the torus", `the curve, y drawn ${SQUEEZE} times smaller`]}
        left={<Stage xmin={-0.15} xmax={1.15} ymin={-0.15 + (h - 1) / 2} ymax={1.15 + (h - 1) / 2} label="Fundamental cell with the two real circles">{(s) => (
          <>
            <Poly pts={[c(0), c(1), c(1, h), c(0, h)]} s={s} width={1.5} />
            <Seg a={c(0)} b={c(1)} s={s} cls="tone-a" width={3} />
            <Seg a={c(0, h / 2)} b={c(1, h / 2)} s={s} cls="tone-b" width={3} />
            <Dot p={place(z3)} s={s} name="z₃" cls="tone-c" offset={{ x: 0, y: 20 }} />
            <Handle p={place(z1)} s={s} name="z₁" onMove={set(setZ1)} step={0.05} snap={0.01} />
            <Handle p={place(z2)} s={s} name="z₂" onMove={set(setZ2)} step={0.05} snap={0.01} />
          </>
        )}</Stage>}
        right={<Stage {...box} label="Cubic curve with a line through three points">{(s) => (
          <>
            <Seg a={c(-12)} b={c(20)} s={s} width={0.8} />
            <Seg a={c(0, -16)} b={c(0, 16)} s={s} width={0.8} />
            <Curve pts={real} s={s} cls="tone-a" width={2.5} />
            <Curve pts={oval} s={s} cls="tone-b" width={2.5} closed />
            {upright ? <Seg a={c(p1.x, -16)} b={c(p1.x, 16)} s={s} cls="tone-c" width={1.5} /> : <FullLine a={along(0)} b={along(1)} s={s} cls="tone-c" />}
            <Dot p={p1} s={s} name="P(z₁)" offset={{ x: 24, y: -8 }} />
            {same ? null : <Dot p={p2} s={s} name="P(z₂)" offset={{ x: 24, y: 16 }} />}
            {infinite || outside ? null : <Dot p={p3} s={s} name="P(z₃)" cls="tone-c" offset={{ x: 4, y: 22 }} />}
          </>
        )}</Stage>} />
      <Readout>
        z₃ = −(z₁ + z₂) = {fmt(z3.x, 2)}{z3.y ? " + τ/2" : ""} up to a period. {infinite ? "This is the pole: the line is upright and meets the curve again only at infinity." : `℘(z₃) = ${fmt(p3.x, 3)}; from the slope m of the line: m²/4 − ℘(z₁) − ℘(z₂) = ${fmt((slope * SQUEEZE) ** 2 / 4 - p1.x - p2.x, 3)}.`} {!infinite && outside ? "The third point lies outside the picture." : ""} {same ? "z₁ = z₂: the line is the tangent." : ""} The curve cuts the axis at e₃ = {fmt(e[2], 2)}, e₂ = {fmt(e[1], 2)}, e₁ = {fmt(e[0], 2)}.
      </Readout>
    </Viz>
  );
}
/** The conditionally convergent sum of 1/(n + m·ih)², summed over n first. */
function lattice(h: number): number {
  let f = Math.PI ** 2 / 3;
  for (let k = 1; k < 40; k++) f -= (8 * Math.PI ** 2 * k) / (Math.exp(2 * Math.PI * k * h) - 1);
  return f;
}
