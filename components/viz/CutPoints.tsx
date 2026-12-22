"use client";

import { useState } from "react";
import { type Pt, Stage, Trace } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Shape = { label: string; at: (t: number) => Pt; parts: Pt[][]; open: Pt[]; pieces: (t: number) => number; non: string };
const ring = (cx: number, r: number, from: number, to: number): Pt[] => Array.from({ length: 73 }, (_, i) => { const a = from + ((to - from) * i) / 72; return { x: cx + r * Math.cos(a), y: r * Math.sin(a) }; });
const L = -2.5;
const near = (a: number, b: number) => Math.abs(a - b) < 0.006;
const onLine = (t: number): Pt => ({ x: L + 5 * t, y: 0 });
const SHAPES: Record<string, Shape> = {
  open: { label: "(0, 1)", at: (t) => onLine(0.02 + 0.96 * t), parts: [[onLine(0), onLine(1)]], open: [onLine(0), onLine(1)], pieces: () => 2, non: "0" },
  half: { label: "[0, 1)", at: (t) => onLine(0.98 * t), parts: [[onLine(0), onLine(1)]], open: [onLine(1)], pieces: (t) => (near(t, 0) ? 1 : 2), non: "1" },
  closed: { label: "[0, 1]", at: onLine, parts: [[onLine(0), onLine(1)]], open: [], pieces: (t) => (near(t, 0) || near(t, 1) ? 1 : 2), non: "2" },
  circle: { label: "circle", at: (t) => ({ x: 1.4 * Math.cos(2 * Math.PI * t), y: 1.4 * Math.sin(2 * Math.PI * t) }), parts: [ring(0, 1.4, 0, 2 * Math.PI)], open: [], pieces: () => 1, non: "all points" },
  eight: {
    label: "figure eight",
    at: (t) => { const u = 2 * t; return u <= 1 ? { x: -1.2 + 1.2 * Math.cos(2 * Math.PI * u), y: 1.2 * Math.sin(2 * Math.PI * u) } : { x: 1.2 - 1.2 * Math.cos(2 * Math.PI * (u - 1)), y: 1.2 * Math.sin(2 * Math.PI * (u - 1)) }; },
    parts: [ring(-1.2, 1.2, 0, 2 * Math.PI), ring(1.2, 1.2, 0, 2 * Math.PI)], open: [], pieces: (t) => (near(t, 0) || near(t, 0.5) || near(t, 1) ? 2 : 1), non: "all points but one",
  },
  tee: {
    label: "letter T",
    at: (t) => (t <= 0.6 ? { x: -2 + (4 * t) / 0.6, y: 1.2 } : { x: 0, y: 1.2 - (2.5 * (t - 0.6)) / 0.4 }),
    parts: [[{ x: -2, y: 1.2 }, { x: 2, y: 1.2 }], [{ x: 0, y: 1.2 }, { x: 0, y: -1.3 }]], open: [],
    pieces: (t) => (near(t, 0) || near(t, 0.6) && t > 0.6 || near(t, 1) ? 1 : near(t, 0.3) ? 3 : 2), non: "3 (the ends)",
  },
};
/** Remove a point and count the pieces: a test that tells spaces apart. */
export function CutPoints() {
  const [name, setName] = useState("closed");
  const [i, setI] = useState(50);
  const sh = SHAPES[name];
  const t = i / 100;
  const p = sh.at(t);
  const n = sh.pieces(t);
  return (
    <Viz label="cut points">
      <Controls>
        <Choice label="space" options={Object.keys(SHAPES).map((v) => ({ value: v, label: SHAPES[v].label }))} value={name} onChange={(v) => { setName(v); setI(50); }} />
        <Stepper label="position of the removed point" value={i} min={0} max={100} step={5} onChange={setI} format={(v) => `${v} %`} />
      </Controls>
      <Stage xmin={-3.2} xmax={3.2} ymin={-1.7} ymax={1.7} width={520} label="A space with one point removed">
        {(s) => (
          <>
            {sh.parts.map((q, k) => <Trace key={k} pts={q} s={s} cls="tone-a" width={4} />)}
            {sh.open.map((q, k) => <circle key={k} className="tone-a" cx={s.x(q.x)} cy={s.y(q.y)} r={5} fill="var(--canvas)" stroke="currentColor" strokeWidth={2} />)}
            <circle cx={s.x(p.x)} cy={s.y(p.y)} r={8} fill="var(--canvas)" stroke="var(--error)" strokeWidth={2} strokeDasharray="3 3" />
          </>
        )}
      </Stage>
      <Readout>{`Without this point ${n === 1 ? "the space is still connected: it is not a cut point" : `${n} pieces remain: it is a cut point`}. Points of ${sh.label} that are not cut points: ${sh.non}. A homeomorphism keeps this number, so spaces with different numbers are not homeomorphic.`}</Readout>
    </Viz>
  );
}
