"use client";

import { useState } from "react";
import { Readout, Viz } from "./parts";
import { AngleMark, FullLine, Handle, Label, Stage, angleAt, apart, f, scale, type Pt } from "./geo";

/** Two crossing lines: opposite angles are equal and neighbours add to 180°. */
export function VerticalAngles() {
  const O: Pt = { x: 0, y: 0 };
  const [P, setP] = useState<Pt>({ x: 3.5, y: 1 });
  const [Q, setQ] = useState<Pt>({ x: 1, y: 3 });
  const P2 = scale(P, -1);
  const Q2 = scale(Q, -1);
  const a1 = angleAt(O, P, Q);
  const a2 = angleAt(O, Q, P2);
  const a3 = angleAt(O, P2, Q2);
  const a4 = angleAt(O, Q2, P);
  const keep = (p: Pt) => apart(p, [O], 1.2);
  return (
    <Viz>
      <Stage xmin={-5} xmax={5} ymin={-4} ymax={4} width={440} label={`Two lines crossing at O. Angles 1 and 3 measure ${f(a1, 1)} and ${f(a3, 1)} degrees; angles 2 and 4 measure ${f(a2, 1)} and ${f(a4, 1)} degrees.`}>
        {(s) => (
          <>
            <FullLine a={O} b={P} s={s} />
            <FullLine a={O} b={Q} s={s} />
            <AngleMark v={O} a={P} b={Q} s={s} r={30} cls="tone-a" label="1" />
            <AngleMark v={O} a={Q} b={P2} s={s} r={38} cls="tone-b" label="2" />
            <AngleMark v={O} a={P2} b={Q2} s={s} r={30} cls="tone-a" label="3" />
            <AngleMark v={O} a={Q2} b={P} s={s} r={38} cls="tone-b" label="4" />
            <Label p={O} s={s} dx={-12} dy={18}>
              O
            </Label>
            <Handle p={P} s={s} name="P" onMove={setP} constrain={keep} />
            <Handle p={Q} s={s} name="Q" onMove={setQ} constrain={keep} />
          </>
        )}
      </Stage>
      <p className="mono-line">
        <span className="tone-a">∠1 = {f(a1, 1)}°, ∠3 = {f(a3, 1)}°</span> · <span className="tone-b">∠2 = {f(a2, 1)}°, ∠4 = {f(a4, 1)}°</span>
      </p>
      <p className="mono-line">∠1 + ∠2 = {f(a1 + a2, 1)}°</p>
      <Readout>
        Opposite angles agree, {f(a1, 1)}° and {f(a3, 1)}°, and each pair of neighbours makes a straight line of 180°. Drag P or Q and try to break it.
      </Readout>
    </Viz>
  );
}
