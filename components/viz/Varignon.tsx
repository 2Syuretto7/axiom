"use client";

import { useState } from "react";
import { Readout, Viz } from "./parts";
import { Dot, Handle, Poly, Seg, Stage, apart, dist, f, mid, type Pt } from "./geo";

/** Join the midpoints of the sides of any quadrilateral: the result is always a parallelogram. */
export function Varignon() {
  const [A, setA] = useState<Pt>({ x: -4, y: -2 });
  const [B, setB] = useState<Pt>({ x: 3, y: -3 });
  const [C, setC] = useState<Pt>({ x: 4, y: 2.5 });
  const [D, setD] = useState<Pt>({ x: -1.5, y: 3 });
  const P = mid(A, B);
  const Q = mid(B, C);
  const R = mid(C, D);
  const S = mid(D, A);
  const keep = (o: Pt[]) => (p: Pt) => apart(p, o, 0.6);
  return (
    <Viz>
      <Stage xmin={-5.5} xmax={5.5} ymin={-4} ymax={4} width={460} label={`A quadrilateral ABCD and the quadrilateral PQRS of its side midpoints. PQ and SR both measure ${f(dist(P, Q))}; QR and PS both measure ${f(dist(Q, R))}.`}>
        {(s) => (
          <>
            <Poly pts={[A, B, C, D]} s={s} fill="currentColor" opacity={0.05} />
            <Seg a={A} b={C} s={s} width={1} dash="4 4" cls="tone-b" />
            <Seg a={B} b={D} s={s} width={1} dash="4 4" cls="tone-e" />
            <Poly pts={[P, Q, R, S]} s={s} cls="tone-a" fill="currentColor" opacity={0.12} />
            <Dot p={P} s={s} name="P" offset={{ x: 0, y: 18 }} cls="tone-a" />
            <Dot p={Q} s={s} name="Q" offset={{ x: 14, y: 4 }} cls="tone-a" />
            <Dot p={R} s={s} name="R" offset={{ x: 0, y: -10 }} cls="tone-a" />
            <Dot p={S} s={s} name="S" offset={{ x: -14, y: 4 }} cls="tone-a" />
            <Handle p={A} s={s} name="A" onMove={setA} constrain={keep([B, C, D])} />
            <Handle p={B} s={s} name="B" onMove={setB} constrain={keep([A, C, D])} />
            <Handle p={C} s={s} name="C" onMove={setC} constrain={keep([A, B, D])} />
            <Handle p={D} s={s} name="D" onMove={setD} constrain={keep([A, B, C])} />
          </>
        )}
      </Stage>
      <p className="mono-line">
        <span className="tone-b">PQ = SR = {f(dist(P, Q))}, half of AC = {f(dist(A, C) / 2)}</span>
      </p>
      <p className="mono-line">
        <span className="tone-e">QR = PS = {f(dist(Q, R))}, half of BD = {f(dist(B, D) / 2)}</span>
      </p>
      <Readout>Drag the corners anywhere, even into a dart or a crossed shape. The midpoints still make a parallelogram, with sides parallel to the diagonals and half as long.</Readout>
    </Viz>
  );
}
