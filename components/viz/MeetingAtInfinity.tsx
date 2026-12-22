"use client";

import { useState } from "react";
import { Dot, type Pt, Seg, Stage, Trace } from "./geo";
import { Choice, Controls, Readout, Viz } from "./parts";

const COMP: Record<string, { label: string; g: (x: number) => Pt }> = {
  circle: { label: "circle", g: (x) => { const t = 2 * Math.atan(x / 9); return { x: 1.35 * Math.sin(t), y: -1.35 * Math.cos(t) }; } },
  interval: { label: "interval [−∞, ∞]", g: (x) => ({ x: (2.7 * x) / (9 + Math.abs(x)), y: 0 }) },
  sine: { label: "sine curve", g: (x) => (x > 0 ? { x: (2.7 * x) / (9 + x), y: 1.1 * Math.sin(x) } : { x: (2.7 * x) / (9 + Math.abs(x)), y: 0 }) },
};
const SETS: Record<string, { label: string; f: (k: number) => number; meets: Record<string, string> }> = {
  half: { label: "2πk + π/2", f: (k) => 2 * Math.PI * k + Math.PI / 2, meets: { circle: "∞", interval: "+∞", sine: "" } },
  pi: { label: "2πk + π", f: (k) => 2 * Math.PI * k + Math.PI, meets: { circle: "∞", interval: "+∞", sine: "the middle of the vertical segment" } },
  minus: { label: "−2πk", f: (k) => -2 * Math.PI * k, meets: { circle: "∞", interval: "", sine: "" } },
};
/** Do two sequences that run to infinity meet there? It depends on the compactification. */
export function MeetingAtInfinity() {
  const [c, setC] = useState("circle");
  const [b, setB] = useState("half");
  const g = COMP[c].g;
  const line = Array.from({ length: 6001 }, (_, i) => { const u = -1 + i / 3000; return g((9 * u) / (1.012 - Math.abs(u))); });
  const ks = Array.from({ length: 60 }, (_, i) => i + 1);
  const m = SETS[b].meets[c];
  return (
    <Viz label="meeting at infinity">
      <Controls>
        <Choice label="compactification" options={Object.keys(COMP).map((v) => ({ value: v, label: COMP[v].label }))} value={c} onChange={setC} />
        <Choice label="points of B" options={Object.keys(SETS).map((v) => ({ value: v, label: `B: ${SETS[v].label}` }))} value={b} onChange={setB} />
      </Controls>
      <Stage xmin={-3.1} xmax={3.1} ymin={-1.7} ymax={1.7} width={600} label="The line inside a compactification, with two sequences">
        {(s) => (
          <>
            <Trace pts={line} s={s} width={1.2} />
            {c === "sine" && <Seg a={{ x: 2.7, y: -1.1 }} b={{ x: 2.7, y: 1.1 }} s={s} width={3} />}
            {ks.map((k) => <circle key={`a${k}`} className="tone-a" cx={s.x(g(2 * Math.PI * k).x)} cy={s.y(g(2 * Math.PI * k).y)} r={3.6} fill="currentColor" />)}
            {ks.map((k) => { const p = g(SETS[b].f(k)); return <circle key={`b${k}`} className="tone-c" cx={s.x(p.x)} cy={s.y(p.y)} r={3.6} fill="currentColor" />; })}
            {c === "circle" ? <Dot p={{ x: 0, y: 1.35 }} s={s} name="∞" /> : <><Dot p={{ x: -2.7, y: 0 }} s={s} name="−∞" offset={{ x: -14, y: -12 }} />{c === "interval" && <Dot p={{ x: 2.7, y: 0 }} s={s} name="+∞" offset={{ x: -4, y: -12 }} />}</>}
          </>
        )}
      </Stage>
      <Readout>{`A (blue): the points 2πk. B (red): the points ${SETS[b].label}. ${m ? `The closures meet in ${m}: A and B are near.` : "The closures do not meet: A and B are far from each other."}`}</Readout>
    </Viz>
  );
}
