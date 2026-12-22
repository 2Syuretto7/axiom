"use client";

import { useState } from "react";
import { Label, Poly, type Pt, Seg, Stage, Trace } from "./geo";
import { Controls, Readout, Viz } from "./parts";

type Spot = { at: "a" | "a'" | "b"; n: number };
const XS = { a: 0, "a'": 1.6, b: 3.6 };
const MOVES: { name: string; from: Spot["at"]; to: Spot["at"]; up: number; level: number }[] = [
  { name: "α", from: "a", to: "b", up: 0, level: 0 },
  { name: "β", from: "b", to: "a", up: 1, level: 1 },
  { name: "γ", from: "a", to: "a'", up: 0, level: 0 },
  { name: "δ", from: "a'", to: "a", up: 0, level: -1 },
];
/** Height of a gluing place: a and a' lie under the copy 2n of U, b over it. */
const high = (p: Spot) => 2 * p.n + (p.at === "b" ? 0.5 : -0.5);
/** Copies of U and V glued to a staircase, with paths lifted to it. */
export function StaircaseOfPieces() {
  const [walk, setWalk] = useState<{ name: string; pts: Pt[]; to: Spot }[]>([]);
  const here: Spot = walk.length ? walk[walk.length - 1].to : { at: "a", n: 0 };
  const go = (m: (typeof MOVES)[number]) => {
    const to: Spot = { at: m.to, n: here.n + m.up };
    if (to.n > 1) return;
    const y = 2 * here.n + m.level;
    setWalk([...walk.slice(-11), { name: m.name, to, pts: [{ x: XS[here.at], y: high(here) }, { x: XS[here.at], y }, { x: XS[to.at], y }, { x: XS[to.at], y: high(to) }] }]);
  };
  const levels = [-3, -2, -1, 0, 1, 2, 3];
  return (
    <Viz label="a staircase of copies">
      <Controls>
        {MOVES.map((m) => <button key={m.name} type="button" className="viz-button" disabled={here.at !== m.from} onClick={() => go(m)}>{m.name}</button>)}
        <button type="button" className="viz-button" onClick={() => setWalk([])}>Back to e₀</button>
      </Controls>
      <Stage xmin={-1.7} xmax={9.4} ymin={-3.8} ymax={3.6} width={620} label="Copies of U and V glued along A and B, and the space X beside them">
        {(s) => (
          <>
            {levels.map((l) => { const U = l % 2 === 0; return <g key={l}><Poly pts={[{ x: -0.5, y: l - 0.22 }, { x: 4.1, y: l - 0.22 }, { x: 4.1, y: l + 0.22 }, { x: -0.5, y: l + 0.22 }]} s={s} cls={U ? "tone-a" : "tone-c"} fill="currentColor" opacity={0.22} width={1.2} /><Label p={{ x: -1.05, y: l - 0.05 }} s={s}>{`${U ? "U" : "V"} ${String(l).replace("-", "−")}`}</Label></g>; })}
            {[-1, 0, 1].flatMap((n) => (["a", "a'", "b"] as const).map((at) => <Seg key={`${n}${at}`} a={{ x: XS[at], y: high({ at, n }) - 0.3 }} b={{ x: XS[at], y: high({ at, n }) + 0.3 }} s={s} width={7} cls="" />))}
            {walk.map((w, i) => <Trace key={i} pts={w.pts} s={s} width={2.6} />)}
            {[-1, 0, 1].map((n) => <Label key={n} p={{ x: XS.a - 0.36, y: high({ at: "a", n }) - 0.08 }} s={s}>{n === -1 ? "e₋₁" : n === 0 ? "e₀" : "e₁"}</Label>)}
            <circle cx={s.x(XS[here.at])} cy={s.y(high(here))} r={8} fill="var(--canvas)" stroke="currentColor" strokeWidth={3} />
            {[1, -1].map((y) => <Poly key={y} pts={[{ x: 5.4, y: y * 0.5 - 0.3 }, { x: 8.9, y: y * 0.5 - 0.3 }, { x: 8.9, y: y * 0.5 + 0.3 }, { x: 5.4, y: y * 0.5 + 0.3 }]} s={s} cls={y > 0 ? "tone-a" : "tone-c"} fill="currentColor" opacity={0.22} width={1.2} />)}
            {(["a", "a'", "b"] as const).map((at) => <g key={at}><Seg a={{ x: 5.8 + 0.75 * XS[at], y: -0.35 }} b={{ x: 5.8 + 0.75 * XS[at], y: 0.35 }} s={s} width={7} /><Label p={{ x: 5.8 + 0.75 * XS[at] + 0.25, y: -0.05 }} s={s}>{at}</Label></g>)}
            <circle cx={s.x(5.8 + 0.75 * XS[here.at])} cy={s.y(0)} r={8} fill="var(--canvas)" stroke="currentColor" strokeWidth={3} />
            <Label p={{ x: 9.15, y: 0.45 }} s={s}>U</Label>
            <Label p={{ x: 9.15, y: -0.55 }} s={s}>V</Label>
            <Label p={{ x: 7.1, y: 1.2 }} s={s}>X</Label>
          </>
        )}
      </Stage>
      <Readout>{`Path: ${walk.length ? walk.map((w) => w.name).join(" ") : "none yet"}. ${here.at === "a" ? (here.n === 0 ? (walk.length ? "Below the loop is closed, and above it is closed too." : "Start with α or γ from the point a.") : `Below the loop is closed, but above you stand at e${here.n === 1 ? "₁" : "₋₁"}, one floor higher. So the loop is not null-homotopic.`) : `You stand over ${here.at === "b" ? "b, where U is glued to the V above it" : "a', where U is glued to the V below it"}.`}`}</Readout>
    </Viz>
  );
}
