"use client";

import { useState } from "react";
import { Label, type Pt, Seg, Stage, Trace } from "./geo";
import { Controls, Readout, Viz } from "./parts";

/** Regions between A and B, one more between any two neighbours in each round; heights make a function. */
export function UrysohnStairs() {
  const [n, setN] = useState(1);
  const N = 2 ** n;
  const radius = (r: number) => 0.45 + 1.15 * (r + 0.18 * Math.sin(2 * Math.PI * r));
  const rs = Array.from({ length: N + 1 }, (_, i) => i / N);
  const step: Pt[] = [];
  rs.forEach((r, i) => {
    const a = i === 0 ? 0 : radius(rs[i - 1]);
    step.push({ x: a, y: r }, { x: radius(r), y: r });
  });
  step.push({ x: radius(1), y: 1 }, { x: 2.1, y: 1 });
  return (
    <Viz label="the stairs in Urysohn's lemma">
      <Controls>
        <button type="button" className="choice-option" disabled={n >= 6} onClick={() => setN(Math.min(6, n + 1))}>one more level</button>
        <button type="button" className="choice-option" onClick={() => setN(0)}>back to the beginning</button>
      </Controls>
      <Stage xmin={-2.2} xmax={6.9} ymin={-2.1} ymax={2.1} width={680} label="Nested regions and the graph of the function along a ray">
        {(s) => {
          const G = (p: Pt): Pt => ({ x: 2.7 + 1.9 * p.x, y: -1.3 + 2.6 * p.y });
          return (
            <>
              <rect className="tone-c" x={s.x(-2.1)} y={s.y(2)} width={4.2 * s.k} height={4 * s.k} fill="currentColor" fillOpacity={0.28} />
              {[...rs].reverse().map((r) => <ellipse key={r} cx={s.x(0)} cy={s.y(0)} rx={radius(r) * s.k} ry={radius(r) * s.k} fill="var(--canvas)" />)}
              {[...rs].reverse().map((r) => <circle key={r} className="tone-a" cx={s.x(0)} cy={s.y(0)} r={radius(r) * s.k} fill="currentColor" fillOpacity={0.9 / (N + 6)} stroke="currentColor" strokeWidth={n > 4 ? 0.5 : 1.2} />)}
              <circle className="tone-a" cx={s.x(0)} cy={s.y(0)} r={0.3 * s.k} fill="currentColor" />
              <text x={s.x(0)} y={s.y(0) + 5} textAnchor="middle" fontSize={14} fill="var(--canvas)">A</text>
              <Label p={{ x: -1.95, y: 1.6 }} s={s}>B</Label>
              <Seg a={G({ x: 0, y: 0 })} b={G({ x: 2.1, y: 0 })} s={s} width={1} />
              <Seg a={G({ x: 0, y: 0 })} b={G({ x: 0, y: 1.1 })} s={s} width={1} />
              <Label p={G({ x: -0.16, y: 0.97 })} s={s}>1</Label>
              <Trace pts={step.map(G)} s={s} cls="tone-a" width={2.5} />
              <Label p={G({ x: 0.45, y: -0.17 })} s={s}>distance from the centre</Label>
            </>
          );
        }}
      </Stage>
      <Readout>{`${N + 1} regions U_r, for r = 0, ${N > 2 ? `1/${N}, …, ` : N === 2 ? "1/2, " : ""}1. The value at x is the smallest r with x in U_r, so the function has ${N} step${N > 1 ? "s" : ""} of height 1/${N}. Between two neighbouring regions there is always room for one more, since the closure of the smaller lies in the larger.`}</Readout>
    </Viz>
  );
}
