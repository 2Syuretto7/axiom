"use client";

import { useState } from "react";
import { Readout, Viz } from "./parts";
import { AngleMark, Circ, Dot, Handle, Poly, Seg, Stage, angleAt, f, orient, type Pt } from "./geo";

const R = 3.5;
const onCircle = (p: Pt): Pt => {
  const t = Math.atan2(p.y, p.x);
  return { x: R * Math.cos(t), y: R * Math.sin(t) };
};
const at = (deg: number): Pt => ({ x: R * Math.cos((deg * Math.PI) / 180), y: R * Math.sin((deg * Math.PI) / 180) });

/** An angle at the circle is half the angle at the centre on the same arc. */
export function InscribedAngle() {
  const O: Pt = { x: 0, y: 0 };
  const [A, setA] = useState<Pt>(at(205));
  const [B, setB] = useState<Pt>(at(-25));
  const [P, setP] = useState<Pt>(at(100));
  const inscribed = angleAt(P, A, B);
  // The arc AB not containing P: its measure is the central angle on the far side from P.
  const small = angleAt(O, A, B);
  const pSameSideAsO = Math.sign(orient(A, B, P)) === Math.sign(orient(A, B, O)) || Math.abs(orient(A, B, O)) < 1e-6;
  const arc = pSameSideAsO ? small : 360 - small;
  return (
    <Viz>
      <Stage xmin={-4.6} xmax={4.6} ymin={-4.6} ymax={4.6} width={420} label={`Inscribed angle APB measures ${f(inscribed, 1)} degrees; the arc AB not containing P measures ${f(arc, 1)} degrees, twice as much.`}>
        {(s) => (
          <>
            <Circ c={O} r={R} s={s} width={2} />
            <Poly pts={[A, P, B]} s={s} cls="tone-a" fill="currentColor" opacity={0.08} />
            <Seg a={A} b={O} s={s} cls="tone-b" width={1.5} />
            <Seg a={B} b={O} s={s} cls="tone-b" width={1.5} />
            <AngleMark v={P} a={A} b={B} s={s} r={26} cls="tone-a" label={`${f(inscribed, 0)}°`} />
            {pSameSideAsO ? <AngleMark v={O} a={A} b={B} s={s} r={22} cls="tone-b" label={`${f(small, 0)}°`} /> : null}
            <Dot p={O} s={s} name="O" offset={{ x: 0, y: -12 }} />
            <Handle p={A} s={s} name="A" onMove={setA} constrain={onCircle} step={0.3} snap={0.001} labelOffset={{ x: -12, y: 4 }} />
            <Handle p={B} s={s} name="B" onMove={setB} constrain={onCircle} step={0.3} snap={0.001} labelOffset={{ x: 12, y: 4 }} />
            <Handle p={P} s={s} name="P" onMove={setP} constrain={onCircle} step={0.3} snap={0.001} />
          </>
        )}
      </Stage>
      <p className="mono-line">
        <span className="tone-a">∠APB = {f(inscribed, 1)}°</span> · <span className="tone-b">arc AB (away from P) = {f(arc, 1)}°</span>
      </p>
      <Readout>
        {pSameSideAsO
          ? `P and the centre are on the same side of AB. The angle at P, ${f(inscribed, 1)}°, is half the angle at the centre, ${f(small, 1)}°. Slide P along its arc: it never changes.`
          : `P has crossed to the other side of AB. Now it looks at the major arc, of ${f(arc, 1)}°, and the angle at P is ${f(inscribed, 1)}°, half of that.`}
      </Readout>
    </Viz>
  );
}
