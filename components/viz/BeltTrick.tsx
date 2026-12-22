"use client";

import { useState } from "react";
import { Circ, Dot, Label, Poly, type Pt, Stage, Trace } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type V3 = [number, number, number];
/** Turn w about the axis (vx, vy, 0) by 180 r degrees, where r is the length of v. */
function turn(v: Pt, w: V3): V3 {
  const r = Math.hypot(v.x, v.y);
  if (r < 1e-9) return w;
  const [kx, ky] = [v.x / r, v.y / r];
  const [c, s] = [Math.cos(Math.PI * r), Math.sin(Math.PI * r)];
  const d = (kx * w[0] + ky * w[1]) * (1 - c);
  return [w[0] * c + ky * w[2] * s + kx * d, w[1] * c - kx * w[2] * s + ky * d, w[2] * c + (kx * w[1] - ky * w[0]) * s];
}
/** The path in the disc: pieces between crossings of the rim. */
function pieces(two: boolean, t: number): [Pt, Pt][] {
  const O = { x: 0, y: 0 };
  const dir = (f: number, k = 1) => ({ x: k * Math.cos(f), y: k * Math.sin(f) });
  if (!two) { const f = (Math.PI * t) / 2; return [[O, dir(f)], [dir(f, -1), O]]; }
  if (t > 1) { const q = dir(0, 2 - t); return [[O, q], [q, q], [q, O]]; }
  const f = Math.PI * t;
  return [[O, dir(0)], [dir(0, -1), dir(f)], [dir(f, -1), O]];
}
function at(ps: [Pt, Pt][], u: number): Pt {
  const w = ps.length === 3 ? [0.25, 0.5, 0.25] : [0.5, 0.5];
  const i = u <= w[0] ? 0 : ps.length === 3 && u > 0.75 ? 2 : 1;
  const from = i === 0 ? 0 : i === 1 ? w[0] : 0.75;
  const k = Math.min(1, (u - from) / w[i]);
  const [a, b] = ps[i];
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
}
const N = 41;
const flat = (p: V3): Pt => ({ x: p[0] + 0.25 * p[2], y: 0.9 * p[1] + 0.45 * p[2] });
const depth = (p: V3) => p[2] - 0.25 * p[0] - 0.5 * p[1];
/** Two full turns of a belt can be undone, one cannot. */
export function BeltTrick() {
  const [two, setTwo] = useState("2");
  const [t, setT] = useState(0);
  const ps = pieces(two === "2", t);
  const cards = Array.from({ length: N }, (_, i) => {
    const v = at(ps, i / (N - 1));
    const c = -3 + (6 * i) / (N - 1);
    const [l, w, n] = [turn(v, [0.1, 0, 0]), turn(v, [0, 0.55, 0]), turn(v, [0, 0, 1])];
    const corner = (x: number, y: number): V3 => [c + x * l[0] + y * w[0], x * l[1] + y * w[1], x * l[2] + y * w[2]];
    return { i, pts: [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)].map(flat), front: depth(n) > 0, z: -0.25 * c };
  }).sort((p, q) => p.z - q.z);
  const shape = Math.hypot(ps[0][1].x, ps[0][1].y);
  const say = two === "2"
    ? t === 0 ? "Two full turns about the length of the belt: the path runs through the diameter twice." : t < 1 ? "The second crossing of the rim moves round. The ends stay fixed; each card still turns only as the path says." : t === 1 ? "The path now goes out to the rim and comes back the same way. The two crossings have cancelled." : shape > 0.001 ? "Nothing holds the path at the rim any more. It shrinks." : "The path is constant and the belt is flat."
    : t === 0 ? "One full turn: the path crosses the rim once." : t < 2 ? "The crossing moves round the rim, but one crossing cannot disappear." : "The crossing has gone half way round: a full turn in the other direction. The belt is still twisted.";
  return (
    <Viz label="the belt">
      <Controls>
        <Choice label="turns" options={[{ value: "2", label: "two full turns" }, { value: "1", label: "one full turn" }]} value={two} onChange={(v) => { setTwo(v); setT(0); }} />
        <Stepper label="deform" value={t} min={0} max={2} step={0.1} onChange={(v) => setT(Math.round(v * 10) / 10)} format={(v) => v.toFixed(1)} />
      </Controls>
      <Stage xmin={-1.4} xmax={1.4} ymin={-1.35} ymax={1.35} width={320} label="The disc of rotations with the path in it">
        {(s) => (
          <>
            <Circ c={{ x: 0, y: 0 }} r={1} s={s} />
            {ps.map(([a, b], i) => <Trace key={i} pts={[a, b]} s={s} cls={["tone-a", "tone-c", "tone-b"][ps.length === 2 && i === 1 ? 2 : i]} width={4} />)}
            {(two === "1" || t <= 1) && ps.slice(0, -1).flatMap(([, b], i) => [b, { x: -b.x, y: -b.y }].map((q, k) => <Label key={`${i}${k}`} p={{ x: q.x * (i ? 1.25 : 1.11), y: q.y * (i ? 1.25 : 1.11) - 0.03 }} s={s}>{i ? "2" : "1"}</Label>))}
            <Dot p={{ x: 0, y: 0 }} s={s} />
          </>
        )}
      </Stage>
      <Stage xmin={-3.8} xmax={3.8} ymin={-1.15} ymax={1.15} width={620} label="A belt drawn as a row of cards, each turned as the path says">
        {(s) => cards.map((c) => <Poly key={c.i} pts={c.pts} s={s} cls={c.front ? "tone-a" : "tone-c"} fill="currentColor" opacity={0.55} width={1.2} />)}
      </Stage>
      <Readout>{say}</Readout>
    </Viz>
  );
}
