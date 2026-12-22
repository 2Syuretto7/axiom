"use client";

import { useState } from "react";
import { Circ, Dot, type Pt, Seg, Stage, Trace } from "./geo";
import { Choice, Controls, Readout, Viz } from "./parts";

type Step = "a" | "A" | "b" | "B";
const SHOW: Record<Step, string> = { a: "a", A: "a⁻¹", b: "b", B: "b⁻¹" };
const arc = (c: Pt, r: number, from: number, dir: number): Pt[] => Array.from({ length: 25 }, (_, i) => { const w = from + (dir * 2 * Math.PI * i) / 24; return { x: c.x + r * Math.cos(w), y: c.y + r * Math.sin(w) }; });
/** One step of a lifting from the integer point p. */
const step = (p: Pt, w: Step, grid: boolean): { path: Pt[]; to: Pt } => {
  const isA = w === "a" || w === "A";
  const sg = w === "a" || w === "b" ? 1 : -1;
  const free = grid || (isA ? p.y === 0 : p.x === 0);
  if (free) { const to = isA ? { x: p.x + sg, y: p.y } : { x: p.x, y: p.y + sg }; return { path: [p, to], to }; }
  return { path: isA ? arc({ x: p.x + 0.3, y: p.y }, 0.3, Math.PI, sg) : arc({ x: p.x, y: p.y + 0.3 }, 0.3, -Math.PI / 2, sg), to: p };
};
/** The whole lifting, step by step from the origin. */
const walk = (word: Step[], grid: boolean) => {
  const out: { w: Step; path: Pt[]; to: Pt }[] = [];
  for (const w of word) out.push({ w, ...step(out.length ? out[out.length - 1].to : { x: 0, y: 0 }, w, grid) });
  return out;
};
/** Lift a word in the loops a and b of the figure eight to a covering space. */
export function WordWalk() {
  const [word, setWord] = useState<Step[]>(["a", "b"]);
  const [cover, setCover] = useState("axes");
  const grid = cover === "grid";
  const parts = walk(word, grid);
  const p: Pt = parts.length ? parts[parts.length - 1].to : { x: 0, y: 0 };
  const K = [-3, -2, -1, 0, 1, 2, 3];
  const add = (w: Step) => { const to = step(p, w, grid).to; if (word.length < 14 && Math.max(Math.abs(to.x), Math.abs(to.y)) <= 3) setWord([...word, w]); };
  const pick = (v: string) => { setCover(v); setWord(word.slice(0, 4)); };
  return (
    <Viz label="walking a word">
      <Controls>
        <Choice label="covering space" options={[{ value: "axes", label: "two axes with circles" }, { value: "grid", label: "grid" }]} value={cover} onChange={pick} />
        {(Object.keys(SHOW) as Step[]).map((w) => <button key={w} type="button" className="viz-button" onClick={() => add(w)}>{SHOW[w]}</button>)}
        <button type="button" className="viz-button" onClick={() => setWord(word.slice(0, -1))}>Undo</button>
        <button type="button" className="viz-button" onClick={() => setWord([])}>Clear</button>
        <button type="button" className="viz-button" onClick={() => setWord(["a", "b", "A", "B"])}>a b a⁻¹ b⁻¹</button>
      </Controls>
      <Stage xmin={-3.7} xmax={3.7} ymin={-3.5} ymax={3.7} width={460} label="A covering space of the figure eight with the lifting of the word">
        {(s) => (
          <>
            {(grid ? K : [0]).map((k) => <g key={k}><Seg a={{ x: -3.5, y: k }} b={{ x: 3.5, y: k }} s={s} cls="tone-a" width={1.3} /><Seg a={{ x: k, y: -3.4 }} b={{ x: k, y: 3.4 }} s={s} cls="tone-c" width={1.3} /></g>)}
            {!grid && K.filter((k) => k !== 0).map((k) => <g key={`c${k}`}><g className="tone-c"><Circ c={{ x: k, y: 0.3 }} r={0.3} s={s} /></g><g className="tone-a"><Circ c={{ x: 0.3, y: k }} r={0.3} s={s} /></g></g>)}
            {parts.map((q, i) => <Trace key={i} pts={q.path} s={s} cls={q.w === "a" || q.w === "A" ? "tone-a" : "tone-c"} width={5} />)}
            <Dot p={{ x: 0, y: 0 }} s={s} name="start" offset={{ x: -20, y: 14 }} />
            <circle cx={s.x(p.x)} cy={s.y(p.y)} r={8} fill="none" stroke="currentColor" strokeWidth={2.5} />
          </>
        )}
      </Stage>
      <Readout>{`Word: ${word.length ? word.map((w) => SHOW[w]).join(" ") : "empty"}. The lifting ends at (${p.x}, ${p.y}). ${p.x || p.y ? "It is not closed, so the word is not 1 in the group." : word.length ? "It is closed. This covering space alone does not decide whether the word is 1." : "Press a and b (blue and red) to walk."}`.replace(/-(\d)/g, "−$1")}</Readout>
    </Viz>
  );
}
