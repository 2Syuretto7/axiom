"use client";

import { useState } from "react";
import { Readout, Viz } from "./parts";
import { AngleMark, Circ, Dot, Handle, Poly, Seg, Stage, dist, f, type Pt } from "./geo";

/** A right triangle on a diameter, with the altitude to the hypotenuse: h² = pq. */
export function Altitude() {
  const R = 4;
  const [C, setC] = useState<Pt>({ x: -1.6, y: Math.sqrt(R * R - 1.6 * 1.6) });
  const A: Pt = { x: -R, y: 0 };
  const B: Pt = { x: R, y: 0 };
  const D: Pt = { x: C.x, y: 0 };
  const onArc = (p: Pt): Pt => {
    let t = Math.atan2(Math.max(p.y, 0.001), p.x);
    t = Math.min(Math.PI - 0.12, Math.max(0.12, t));
    return { x: R * Math.cos(t), y: R * Math.sin(t) };
  };
  const p = dist(A, D);
  const q = dist(D, B);
  const h = dist(C, D);
  return (
    <Viz>
      <Stage xmin={-5} xmax={5} ymin={-1.2} ymax={5} width={460} label={`Right triangle ABC with altitude CD. AD is ${f(p)}, DB is ${f(q)}, CD is ${f(h)}, and CD squared equals AD times DB.`}>
        {(s) => (
          <>
            <Circ c={{ x: 0, y: 0 }} r={R} s={s} cls="faint-line" dash="3 5" />
            <Poly pts={[A, D, C]} s={s} cls="tone-a" fill="currentColor" opacity={0.14} width={1.5} />
            <Poly pts={[C, D, B]} s={s} cls="tone-b" fill="currentColor" opacity={0.14} width={1.5} />
            <Seg a={C} b={D} s={s} width={2.5} />
            <AngleMark v={C} a={A} b={B} s={s} right />
            <AngleMark v={D} a={B} b={C} s={s} right />
            <Dot p={A} s={s} name="A" offset={{ x: -10, y: 16 }} />
            <Dot p={B} s={s} name="B" offset={{ x: 10, y: 16 }} />
            <Dot p={D} s={s} name="D" offset={{ x: 0, y: 18 }} />
            <Handle p={C} s={s} name="C" onMove={setC} constrain={onArc} step={0.2} snap={0.001} labelOffset={{ x: 0, y: -14 }} />
          </>
        )}
      </Stage>
      <p className="mono-line">
        p = AD = {f(p)}, q = DB = {f(q)}, h = CD = {f(h)}
      </p>
      <p className="mono-line">
        h² = {f(h * h)} · pq = <span className="hot">{f(p * q)}</span>
      </p>
      <p className="mono-line">
        AC² = {f(dist(A, C) ** 2)} = AD × AB = {f(p * (p + q))} · BC² = {f(dist(B, C) ** 2)} = BD × BA = {f(q * (p + q))}
      </p>
      <Readout>Slide C round the semicircle. The angle at C stays right, the two shaded triangles stay similar to the whole, and h² always equals pq.</Readout>
    </Viz>
  );
}
