"use client";

import { useState } from "react";
import { type Pt, Stage, Trace } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const ring = (n: number): Pt[] => Array.from({ length: n }, (_, i) => ({ x: 1.35 * Math.cos(Math.PI / 2 - (2 * Math.PI * i) / n), y: 1.35 * Math.sin(Math.PI / 2 - (2 * Math.PI * i) / n) }));
const row = (n: number): Pt[] => Array.from({ length: n }, (_, i) => ({ x: 1.6 * (i - (n - 1) / 2), y: 0 }));
type Cover = { label: string; a: number[]; b: number[]; at: Pt[] };
const LIST: Record<string, Cover> = {
  two: { label: "2 sheets", a: [2, 1], b: [1, 2], at: row(2) },
  three: { label: "3 in a row", a: [2, 1, 3], b: [1, 3, 2], at: row(3) },
  four: { label: "4 in a row", a: [1, 3, 2, 4], b: [2, 1, 4, 3], at: row(4) },
  ring: { label: "4 in a ring", a: [2, 1, 4, 3], b: [4, 3, 2, 1], at: ring(4) },
  loop: { label: "3 with loops", a: [2, 3, 1], b: [1, 2, 3], at: ring(3) },
  mix: { label: "a = (1 2 3), b = (1 2)", a: [2, 3, 1], b: [2, 1, 3], at: ring(3) },
  square: { label: "a = (1 2 3 4), b = (1 3)", a: [2, 3, 4, 1], b: [3, 2, 1, 4], at: ring(4) },
  six: { label: "6 sheets, S₃", a: [2, 1, 4, 3, 6, 5], b: [6, 3, 2, 5, 4, 1], at: ring(6) },
};
type Step = { from: number; by: "a" | "b" };
/** The edges in the order in which they are reached from the point 1. */
function walk(c: Cover): Step[] {
  const seen = [1];
  const steps: Step[] = [];
  for (let i = 0; i < seen.length; i++) for (const by of ["a", "b"] as const) { steps.push({ from: seen[i], by }); const w = c[by][seen[i] - 1]; if (!seen.includes(w)) seen.push(w); }
  return steps;
}
/** Follow the edges and record where the points must go. */
function force(c: Cover, target: number, steps: Step[]) {
  const img: Record<number, number> = { 1: target };
  for (const st of steps) {
    const [w, need] = [c[st.by][st.from - 1], c[st.by][img[st.from] - 1]];
    if (img[w] === undefined) img[w] = need;
    else if (img[w] !== need) return { img, bad: { ...st, to: w, need } };
  }
  return { img, bad: null };
}
function curve(p: Pt, q: Pt, bend: number): Pt[] {
  if (p === q) {
    const r = Math.hypot(p.x, p.y) || 1;
    const o = { x: p.x + (0.36 * p.x) / r, y: p.y + (0.36 * p.y) / r };
    const f = Math.atan2(-p.y, -p.x);
    return Array.from({ length: 33 }, (_, i) => ({ x: o.x + 0.36 * Math.cos(f + (i * Math.PI) / 16), y: o.y + 0.36 * Math.sin(f + (i * Math.PI) / 16) }));
  }
  const [dx, dy] = [q.x - p.x, q.y - p.y];
  return Array.from({ length: 25 }, (_, i) => { const k = i / 24; const h = 4 * k * (1 - k) * bend; return { x: p.x + k * dx - h * dy, y: p.y + k * dy + h * dx }; });
}
/** Which point of a fibre can the point 1 be moved to? */
export function CoveringSymmetries() {
  const [kind, setKind] = useState("three");
  const [target, setTarget] = useState(2);
  const [k, setK] = useState(0);
  const c = LIST[kind];
  const n = c.at.length;
  const steps = walk(c);
  const { img, bad } = force(c, target, steps.slice(0, k));
  const good = Array.from({ length: n }, (_, i) => i + 1).filter((v) => !force(c, v, steps).bad);
  const last = k ? steps[k - 1] : null;
  const arrow = (pts: Pt[], s: { x: (v: number) => number; y: (v: number) => number }) => {
    const [p, q] = [pts[Math.floor(pts.length / 2) - 1], pts[Math.floor(pts.length / 2) + 1]];
    const f = (Math.atan2(s.y(q.y) - s.y(p.y), s.x(q.x) - s.x(p.x)) * 180) / Math.PI;
    return <path d="M -6 -5 L 6 0 L -6 5 Z" fill="currentColor" transform={`translate(${s.x((p.x + q.x) / 2)} ${s.y((p.y + q.y) / 2)}) rotate(${f})`} />;
  };
  const say = bad
    ? `Contradiction. ${bad.by} leads from ${bad.from} to ${bad.to}, so ${bad.to} must go to ${bad.need}. But it already goes to ${img[bad.to]}. No covering transformation takes 1 to ${target}.`
    : k === steps.length ? `All edges fit. This is a covering transformation: ${Array.from({ length: n }, (_, i) => `${i + 1} → ${img[i + 1]}`).join(", ")}. In all, 1 can go to ${good.join(", ")}: ${good.length} transformation${good.length > 1 ? "s" : ""} for ${n} sheets, ${good.length === n ? "a regular covering" : "not regular"}.`
      : last ? `${last.by} leads from ${last.from} to ${c[last.by][last.from - 1]}, so the image of ${c[last.by][last.from - 1]} is what ${last.by} makes of ${img[last.from]}: ${img[c[last.by][last.from - 1]]}.` : `1 shall go to ${target}. Follow the edges one by one; the images are written in brackets.`;
  return (
    <Viz label="symmetries of a covering">
      <Controls>
        <Choice label="covering" options={Object.keys(LIST).map((v) => ({ value: v, label: LIST[v].label }))} value={kind} onChange={(v) => { setKind(v); setTarget(2); setK(0); }} />
        <Stepper label="send 1 to" value={target} min={1} max={n} onChange={(v) => { setTarget(v); setK(0); }} />
        <Stepper label="edges followed" value={k} min={0} max={bad ? k : steps.length} onChange={setK} />
      </Controls>
      <Stage xmin={-3.4} xmax={3.4} ymin={-2.3} ymax={2.3} width={580} label="A covering of the figure eight as a graph with two kinds of edges">
        {(s) => (
          <>
            {(["b", "a"] as const).flatMap((by) => c.at.map((p, i) => {
              const j = c[by][i] - 1;
              const hot = last !== null && last.by === by && last.from === i + 1;
              const pts = curve(p, c.at[j], by === "a" ? 0.13 : 0.28);
              return <g key={`${by}${i}`} className={by === "a" ? "tone-a" : "tone-b"}><Trace pts={pts} s={s} cls={by === "a" ? "tone-a" : "tone-b"} width={hot ? 5 : 2.2} />{arrow(pts, s)}</g>;
            }))}
            {c.at.map((p, i) => {
              const v = img[i + 1];
              const wrong = bad?.to === i + 1;
              return <g key={i} className={wrong ? "tone-c" : undefined}><circle cx={s.x(p.x)} cy={s.y(p.y)} r={19} fill="var(--canvas)" stroke="currentColor" strokeWidth={wrong ? 3 : 1.6} /><text x={s.x(p.x)} y={s.y(p.y) + 5} textAnchor="middle" fontSize={15} fill="currentColor">{v ? `${i + 1}(${v})` : i + 1}</text></g>;
            })}
          </>
        )}
      </Stage>
      <Readout>{say}</Readout>
    </Viz>
  );
}
