"use client";

import { useState } from "react";
import { Readout, Viz } from "./parts";
import { AngleMark, Circ, Dot, FullLine, Handle, Seg, Stage, add, dist, f, scale, type Pt } from "./geo";

/** A line at distance d from the centre of a circle of radius r: two, one or no common points. */
export function LineCircle() {
  const r = 3;
  const O: Pt = { x: 0, y: 0 };
  const [F, setF] = useState<Pt>({ x: 1.2, y: 1.6 });
  const d = dist(O, F);
  const u = d < 1e-9 ? { x: 1, y: 0 } : scale(F, 1 / d);
  const along = { x: -u.y, y: u.x };
  const G = add(F, along);
  const half = d < r ? Math.sqrt(r * r - d * d) : 0;
  const X = add(F, scale(along, half));
  const Y = add(F, scale(along, -half));
  const near = Math.abs(d - r) < 0.03;
  const kind = near ? "tangent" : d < r ? "two" : "none";
  const text =
    kind === "two"
      ? `The distance d = ${f(d)} is less than r = 3: the line cuts the circle at two points, and F is the midpoint of the chord, of length 2√(r² − d²) = ${f(2 * half)}.`
      : kind === "tangent"
        ? "The distance equals the radius: the line touches the circle at exactly one point, F, and is perpendicular to the radius there. It is a tangent."
        : `The distance d = ${f(d)} is more than r = 3: every point of the line is outside the circle, and they never meet.`;
  return (
    <Viz>
      <Stage xmin={-5.5} xmax={5.5} ymin={-4.5} ymax={4.5} width={440} label={text}>
        {(s) => (
          <>
            <Circ c={O} r={r} s={s} width={2} />
            <FullLine a={F} b={G} s={s} cls={kind === "tangent" ? "tone-b" : "tone-a"} width={2} />
            <Seg a={O} b={F} s={s} width={1.5} dash="4 4" />
            {d > 0.2 ? <AngleMark v={F} a={O} b={G} s={s} right /> : null}
            {kind === "two" ? <Seg a={X} b={Y} s={s} cls="tone-a" width={4} /> : null}
            {kind === "two" ? <Dot p={X} s={s} /> : null}
            {kind === "two" ? <Dot p={Y} s={s} /> : null}
            <Dot p={O} s={s} name="O" offset={{ x: -10, y: 16 }} />
            <Handle p={F} s={s} name="F" onMove={setF} step={0.1} snap={0.05} labelOffset={{ x: 12, y: 16 }} />
          </>
        )}
      </Stage>
      <p className="mono-line">
        r = 3 · d = OF = <span className="hot">{f(d)}</span> · common points: {kind === "two" ? 2 : kind === "tangent" ? 1 : 0}
      </p>
      <Readout>{text}</Readout>
    </Viz>
  );
}
