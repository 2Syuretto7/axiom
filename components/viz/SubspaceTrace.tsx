"use client";

import { useState } from "react";
import { Handle, Label, Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Viz } from "./parts";
import { fmt } from "./plot";

type Piece = { a: number; b: number; ca: boolean; cb: boolean };
const SPACES: Record<string, { label: string; p: Piece[] }> = {
  dot: { label: "[0, 1) ∪ {2}", p: [{ a: 0, b: 1, ca: true, cb: false }, { a: 2, b: 2, ca: true, cb: true }] },
  shut: { label: "[0, 1] ∪ (2, 3]", p: [{ a: 0, b: 1, ca: true, cb: true }, { a: 2, b: 3, ca: false, cb: true }] },
  gap: { label: "[0, 1) ∪ (2, 3]", p: [{ a: 0, b: 1, ca: true, cb: false }, { a: 2, b: 3, ca: false, cb: true }] },
  full: { label: "[0, 3]", p: [{ a: 0, b: 3, ca: true, cb: true }] },
};
/** The trace of an open interval on Y, and whether the order of Y alone sees it as open. */
export function SubspaceTrace() {
  const [name, setName] = useState("dot");
  const [l, setL] = useState(1.5);
  const [r, setR] = useState(2.4);
  const Y = SPACES[name].p;
  const trace = Y.map((q) => ({ a: Math.max(l, q.a), b: Math.min(r, q.b), ca: l < q.a && q.ca, cb: r > q.b && q.cb })).filter((q) => q.a < q.b || (q.a === q.b && q.ca && q.cb));
  let trouble = "";
  if (Y.length === 2) {
    const [p, q] = Y;
    if (p.cb && !q.ca && l < p.b && r > p.b && r <= q.a) trouble = `the point ${p.b}: in the order of Y nothing lies between it and the points just above ${q.a}, so each neighbourhood contains such points`;
    if (q.ca && !p.cb && l < q.a && r > q.a && l >= p.b) trouble = `the point ${q.a}: in the order of Y nothing lies between it and the points just below ${p.b}, so each neighbourhood contains such points`;
  }
  return (
    <Viz label="what Y sees of an open interval">
      <Controls><Choice label="Y" options={Object.keys(SPACES).map((v) => ({ value: v, label: SPACES[v].label }))} value={name} onChange={setName} /></Controls>
      <Stage xmin={-0.7} xmax={3.7} ymin={-0.8} ymax={0.9} width={560} label="Number line with the subspace Y and a movable open interval">
        {(s) => (
          <>
            <Seg a={{ x: -0.7, y: 0 }} b={{ x: 3.7, y: 0 }} s={s} width={1} cls="" dash="2 5" />
            {[0, 1, 2, 3].map((n) => <Label key={n} p={{ x: n, y: -0.42 }} s={s}>{n}</Label>)}
            {Y.map((q, i) => (
              <g key={i}>
                <Seg a={{ x: q.a, y: 0 }} b={{ x: q.b, y: 0 }} s={s} width={5} />
                {[[q.a, q.ca], [q.b, q.cb]].map(([t, c], j) => <circle key={j} cx={s.x(t as number)} cy={s.y(0)} r={5} fill={c ? "currentColor" : "var(--canvas)"} stroke="currentColor" strokeWidth={1.5} />)}
              </g>
            ))}
            {trace.map((q, i) => (
              <g key={i} className="tone-a">
                <Seg a={{ x: q.a, y: 0 }} b={{ x: q.b, y: 0 }} s={s} width={9} />
                {q.a === q.b ? <circle cx={s.x(q.a)} cy={s.y(0)} r={7} fill="currentColor" /> : null}
              </g>
            ))}
            <Seg a={{ x: l, y: 0.5 }} b={{ x: r, y: 0.5 }} s={s} cls="tone-c" width={3} />
            <Handle p={{ x: l, y: 0.5 }} s={s} name="l" onMove={(q) => setL(Math.min(q.x, r - 0.1))} constrain={(q) => ({ x: q.x, y: 0.5 })} step={0.1} />
            <Handle p={{ x: r, y: 0.5 }} s={s} name="r" onMove={(q) => setR(Math.max(q.x, l + 0.1))} constrain={(q) => ({ x: q.x, y: 0.5 })} step={0.1} />
          </>
        )}
      </Stage>
      <Readout>
        {trace.length === 0 ? "The interval misses Y: its trace is empty." : `The blue set is open in Y, because it is the trace of the open interval (${fmt(l, 2)}, ${fmt(r, 2)}). `}
        {trace.length ? (trouble ? `In the order topology of Y it is not open. The trouble is ${trouble}.` : "It is open in the order topology of Y as well.") : ""}
      </Readout>
    </Viz>
  );
}
