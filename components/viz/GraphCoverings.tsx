"use client";

import { useState } from "react";
import { Label, type Pt, Stage, Trace } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Edge = { from: number; to: number; k: number };
const TONE = ["tone-a", "tone-b", "tone-c"];
const NAME = ["a", "b", "c"];
const divisor = (a: number, b: number): number => (b === 0 ? a : divisor(b, a % b));
const bow = (p: Pt, q: Pt, h: number): Pt[] => Array.from({ length: 21 }, (_, i) => { const t = i / 20; const w = 4 * t * (1 - t) * h; return { x: p.x + t * (q.x - p.x) - w * (q.y - p.y), y: p.y + t * (q.y - p.y) + w * (q.x - p.x) }; });
/** Coverings of the graph with two vertices and three edges. */
export function GraphCoverings() {
  const [n, setN] = useState(3);
  const [sb, setB] = useState(1);
  const [sc, setC] = useState(0);
  const [hot, setHot] = useState("all");
  const shift = [0, sb % n, sc % n];
  const at = (i: number, q: boolean): Pt => { const f = Math.PI / 2 - (2 * Math.PI * (i + (q ? 0.5 : 0))) / n; return { x: 1.75 * Math.cos(f), y: 1.75 * Math.sin(f) }; };
  const edges: Edge[] = [0, 1, 2].flatMap((k) => Array.from({ length: n }, (_, i) => ({ from: i, to: (i + shift[k]) % n, k })));
  const g = divisor(divisor(n, shift[1]), shift[2]);
  const each = n / g;
  const parts = g === 1 ? "It is connected" : `It falls into ${g} pieces with ${each} ${each === 1 ? "sheet" : "sheets"} each`;
  return (
    <Viz label="coverings of a graph">
      <Controls>
        <Stepper label="sheets n" value={n} min={1} max={6} onChange={setN} />
        <Stepper label="shift of b" value={sb % n} min={0} max={n - 1} onChange={setB} />
        <Stepper label="shift of c" value={sc % n} min={0} max={n - 1} onChange={setC} />
        <Choice label="show" options={[{ value: "all", label: "all edges" }, ...NAME.map((v) => ({ value: v, label: `over ${v}` }))]} value={hot} onChange={setHot} />
      </Controls>
      <Stage xmin={-2.4} xmax={5.4} ymin={-2.3} ymax={2.3} width={620} label="On the left the covering space, on the right the graph below it">
        {(s) => {
          const [P, Q] = [{ x: 4.2, y: 1 }, { x: 4.2, y: -1 }];
          return (
            <>
              {edges.map((e) => <Trace key={`${e.k}${e.from}`} pts={bow(at(e.from, false), at(e.to, true), [0, 0.2, -0.2][e.k])} s={s} cls={TONE[e.k]} width={hot === NAME[e.k] ? 6 : hot === "all" ? 3 : 1} />)}
              {Array.from({ length: n }, (_, i) => [false, true].map((q) => { const p = at(i, q); return <g key={`${i}${q}`}><circle cx={s.x(p.x)} cy={s.y(p.y)} r={14} fill="var(--canvas)" stroke="currentColor" strokeWidth={q ? 1.2 : 2.6} /><text x={s.x(p.x)} y={s.y(p.y) + 4} textAnchor="middle" fontSize={12} fill="currentColor">{`${q ? "Q" : "P"}${i + 1}`}</text></g>; }))}
              {[0, 1, 2].map((k) => <Trace key={k} pts={bow(P, Q, [0, 0.38, -0.38][k])} s={s} cls={TONE[k]} width={hot === NAME[k] ? 6 : hot === "all" ? 3 : 1} />)}
              {[0, 1, 2].map((k) => <Label key={k} p={{ x: 4.2 + [0.13, 0.95, -0.95][k], y: 0 }} s={s} cls={TONE[k]}>{NAME[k]}</Label>)}
              {[P, Q].map((p, i) => <g key={i}><circle cx={s.x(p.x)} cy={s.y(p.y)} r={14} fill="var(--canvas)" stroke="currentColor" strokeWidth={i ? 1.2 : 2.6} /><text x={s.x(p.x)} y={s.y(p.y) + 4} textAnchor="middle" fontSize={12} fill="currentColor">{i ? "Q" : "P"}</text></g>)}
            </>
          );
        }}
      </Stage>
      <Readout>{`Below: 2 − 3 = −1. Above: ${2 * n} vertices, ${3 * n} edges, χ = ${2 * n} − ${3 * n} = −${n}. ${parts}. ${g === 1 ? "Its" : "Each piece has a"} fundamental group ${g === 1 ? "is free" : "that is free"} of rank ${1 + each}.`}</Readout>
    </Viz>
  );
}
