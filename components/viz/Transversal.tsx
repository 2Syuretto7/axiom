"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { AngleMark, Dot, FullLine, Label, Stage, f, type Pt } from "./geo";

/** A transversal crossing two lines: the lines are parallel exactly when the alternate angles are equal. */
export function Transversal() {
  const [alpha, setAlpha] = useState(60);
  const [tilt, setTilt] = useState(8);
  const ta = (alpha * Math.PI) / 180;
  const cot = Math.cos(ta) / Math.sin(ta);
  const P: Pt = { x: -2 * cot, y: -2 };
  const Q: Pt = { x: 2 * cot, y: 2 };
  const tt = (tilt * Math.PI) / 180;
  const mDir = { x: Math.cos(tt), y: Math.sin(tt) };
  const atQ = alpha - tilt;
  // Where m meets l (y = −2), if anywhere.
  const meetX = tilt === 0 ? null : Q.x - 4 / Math.tan(tt);
  const verdict =
    tilt === 0
      ? `The alternate angles are equal, ${alpha}° and ${atQ}°, and the lines never meet: they are parallel.`
      : `The alternate angles are ${alpha}° and ${atQ}°, not equal, and the lines meet ${meetX! < P.x ? "on the left" : "on the right"}, at a distance of about ${f(Math.abs(meetX! - P.x), 1)} from P.`;
  return (
    <Viz>
      <Controls>
        <Stepper label="Transversal" value={alpha} min={35} max={145} step={5} onChange={setAlpha} format={(v) => `${v}°`} />
        <Stepper label="Tilt of m" value={tilt} min={-20} max={20} step={1} onChange={setTilt} format={(v) => `${v}°`} />
      </Controls>
      <Stage xmin={-6} xmax={6} ymin={-4} ymax={4} width={480} label={verdict}>
        {(s) => (
          <>
            <FullLine a={{ x: 0, y: -2 }} b={{ x: 1, y: -2 }} s={s} cls="tone-b" width={2} />
            <FullLine a={Q} b={{ x: Q.x + mDir.x, y: Q.y + mDir.y }} s={s} cls="tone-b" width={2} />
            <FullLine a={P} b={Q} s={s} />
            <AngleMark v={P} a={{ x: P.x + 1, y: P.y }} b={Q} s={s} r={28} cls="tone-a" label={`${alpha}°`} />
            <AngleMark v={Q} a={{ x: Q.x - mDir.x, y: Q.y - mDir.y }} b={P} s={s} r={28} cls={tilt === 0 ? "tone-a" : "tone-c"} label={`${atQ}°`} />
            <Dot p={P} s={s} name="P" offset={{ x: -8, y: 18 }} />
            <Dot p={Q} s={s} name="Q" offset={{ x: 8, y: -12 }} />
            <Label p={{ x: 5.5, y: -2 }} s={s} dy={-8} cls="tone-b">
              ℓ
            </Label>
            <Label p={{ x: 5.5, y: Q.y + (5.5 - Q.x) * Math.tan(tt) }} s={s} dy={-8} cls="tone-b">
              m
            </Label>
          </>
        )}
      </Stage>
      <Readout>{verdict}</Readout>
    </Viz>
  );
}
