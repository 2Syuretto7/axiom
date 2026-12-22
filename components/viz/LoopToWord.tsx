"use client";

import { useState } from "react";
import { Label, type Pt, Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Viz } from "./parts";

const AT: Pt[] = [{ x: 0, y: 2.1 }, { x: 2.4, y: -1.5 }, { x: -2.4, y: -1.5 }, { x: 0, y: 0.75 }, { x: 0.9, y: -0.65 }, { x: -0.9, y: -0.65 }];
const ALL: [number, number][] = [[0, 1], [1, 2], [2, 0], [3, 4], [4, 5], [5, 3], [0, 3], [1, 4], [2, 5]];
const TREES = [{ out: [2, 3, 4, 5] }, { out: [2, 3, 6, 8] }];
const LET = ["a", "b", "c", "d"];
/** Read a walk on a graph as a word: only the edges outside the tree count. */
export function LoopToWord() {
  const [tree, setTree] = useState("0");
  const [walk, setWalk] = useState<number[]>([0]);
  const out = TREES[Number(tree)].out;
  const here = walk[walk.length - 1];
  const joined = (u: number, v: number) => ALL.findIndex(([p, q]) => (p === u && q === v) || (p === v && q === u));
  const letters = walk.slice(1).flatMap((v, i) => { const e = joined(walk[i], v); const k = out.indexOf(e); return k < 0 ? [] : [{ k, inv: ALL[e][0] !== walk[i] }]; });
  const red = letters.reduce<typeof letters>((w, l) => { const z = w[w.length - 1]; return z && z.k === l.k && z.inv !== l.inv ? w.slice(0, -1) : [...w, l]; }, []);
  const show = (w: typeof letters) => (w.length ? w.map((l) => LET[l.k] + (l.inv ? "⁻¹" : "")).join(" ") : "1");
  const step = (v: number) => { if (joined(here, v) >= 0 && walk.length < 25) setWalk([...walk, v]); };
  const turns = walk.some((v, i) => i > 1 && walk[i - 2] === v);
  return (
    <Viz label="from a walk to a word">
      <Controls>
        <Choice label="maximal tree" options={[{ value: "0", label: "first tree" }, { value: "1", label: "second tree" }]} value={tree} onChange={setTree} />
        <button type="button" className="viz-button" onClick={() => setWalk(walk.length > 1 ? walk.slice(0, -1) : walk)}>One step back</button>
        <button type="button" className="viz-button" onClick={() => setWalk([0])}>Start again</button>
      </Controls>
      <Stage xmin={-3} xmax={3} ymin={-2.1} ymax={2.7} width={520} label="A graph with six points; click a neighbouring point to walk there">
        {(s) => (
          <>
            {ALL.map(([u, v], i) => {
              const k = out.indexOf(i);
              const [p, q] = [AT[u], AT[v]];
              const f = (Math.atan2(s.y(q.y) - s.y(p.y), s.x(q.x) - s.x(p.x)) * 180) / Math.PI;
              const m = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
              const l = Math.hypot(q.x - p.x, q.y - p.y);
              return <g key={i}><Seg a={p} b={q} s={s} cls={k < 0 ? "" : "tone-c"} width={k < 0 ? 6 : 2} />{k >= 0 && <g className="tone-c"><path d="M -7 -6 L 7 0 L -7 6 Z" fill="currentColor" transform={`translate(${s.x(m.x)} ${s.y(m.y)}) rotate(${f})`} /></g>}{k >= 0 && <Label p={{ x: m.x + (0.24 * (p.y - q.y)) / l, y: m.y + (0.24 * (q.x - p.x)) / l - 0.05 }} s={s} cls="tone-c">{LET[k]}</Label>}</g>;
            })}
            {walk.slice(1).map((v, i) => <Seg key={i} a={AT[walk[i]]} b={AT[v]} s={s} cls="tone-a" width={i === walk.length - 2 ? 4 : 2} dash="4 5" />)}
            {AT.map((p, v) => {
              const near = joined(here, v) >= 0;
              return <g key={v} role="button" tabIndex={0} aria-label={`point ${v}${v === here ? ", you are here" : near ? ", go there" : ", not a neighbour"}`} style={{ cursor: near ? "pointer" : "not-allowed" }} onClick={() => step(v)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); step(v); } }}><circle cx={s.x(p.x)} cy={s.y(p.y)} r={15} className={v === here || near ? "tone-a" : undefined} fill="var(--canvas)" stroke="currentColor" strokeWidth={v === here ? 6 : near ? 2.4 : 1} /><text x={s.x(p.x)} y={s.y(p.y) + 5} textAnchor="middle" fontSize={14} fill="currentColor">{v}</text></g>;
            })}
          </>
        )}
      </Stage>
      <Readout>{`Walk ${walk.join(" ")}. Letters written: ${letters.length ? show(letters) : "none"}. ${here !== 0 ? "You are not at home yet (point 0)." : walk.length === 1 ? "Home is the point 0." : `Closed. Its class is ${show(red)}.${turns && red.length < letters.length ? " Where the walk turned back, letters have cancelled." : ""}`}`}</Readout>
    </Viz>
  );
}
