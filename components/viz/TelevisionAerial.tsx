"use client";

import { useState } from "react";
import { Dot, Label, type Pt, Seg, Stage, Trace } from "./geo";
import { Controls, Readout, Viz } from "./parts";

const DIR: Record<string, Pt> = { x: { x: 1, y: 0 }, X: { x: -1, y: 0 }, y: { x: 0, y: 1 }, Y: { x: 0, y: -1 } };
const BACK: Record<string, string> = { x: "X", X: "x", y: "Y", Y: "y" };
const LET: Record<string, string> = { x: "x", X: "x⁻¹", y: "y", Y: "y⁻¹" };
const place = (w: string) => w.split("").reduce((p, l, i) => ({ x: p.x + (DIR[l].x * 1.6) / 2 ** i, y: p.y + (DIR[l].y * 1.6) / 2 ** i }), { x: 0, y: 0 });
const words = (n: number): string[] => (n === 0 ? [""] : words(n - 1).flatMap((w) => Object.keys(DIR).filter((l) => !w || BACK[w[w.length - 1]] !== l).map((l) => w + l)));
const BRANCHES = [1, 2, 3, 4, 5, 6].map((n) => words(n).map((w) => [place(w.slice(0, -1)), place(w)] as const));
const petal = (l: string, u: number): Pt => { const g = l.toLowerCase(); const v = 2 * Math.PI * (l === g ? u : 1 - u); const q = { x: 0.62 * (1 - Math.cos(v)), y: 0.62 * Math.sin(v) }; return g === "x" ? { x: 5.4 + q.x, y: q.y } : { x: 5.4 - q.x, y: q.y }; };
/** Walk in the tree of the free group on two letters. */
export function TelevisionAerial() {
  const [w, setW] = useState("xyX");
  const red = w.split("").reduce((o, l) => (o && BACK[o[o.length - 1]] === l ? o.slice(0, -1) : o + l), "");
  const track = w.split("").reduce<string[]>((o, l) => { const p = o[o.length - 1]; return [...o, p && BACK[p[p.length - 1]] === l ? p.slice(0, -1) : p + l]; }, [""]);
  const last = w[w.length - 1];
  const say = (v: string) => (v ? v.split("").map((l) => LET[l]).join(" ") : "1");
  return (
    <Viz label="the tree of the free group">
      <Controls>
        {Object.keys(DIR).map((l) => <button key={l} type="button" className="viz-button" disabled={w.length >= 14 || (red.length >= 6 && BACK[red[red.length - 1]] !== l)} onClick={() => setW(w + l)}>{LET[l]}</button>)}
        <button type="button" className="viz-button" onClick={() => setW("")}>Back to 1</button>
      </Controls>
      <Stage xmin={-3.4} xmax={7} ymin={-3.4} ymax={3.4} width={680} label="A tree with four branches at each point, and the figure eight">
        {(s) => (
          <>
            {BRANCHES.map((b, n) => <path key={n} d={b.map(([p, q]) => `M${s.x(p.x)} ${s.y(p.y)}L${s.x(q.x)} ${s.y(q.y)}`).join("")} stroke="currentColor" fill="none" strokeWidth={1.8 - 0.25 * n} />)}
            {track.slice(1).map((v, i) => <Seg key={i} a={place(track[i])} b={place(v)} s={s} cls="tone-a" width={4} />)}
            {red.split("").map((_, i) => (red ? <Seg key={i} a={place(red.slice(0, i))} b={place(red.slice(0, i + 1))} s={s} cls="tone-c" width={4} /> : null))}
            <Dot p={{ x: 0, y: 0 }} s={s} name="1" offset={{ x: 8, y: 18 }} />
            <Dot p={place(red)} s={s} />
            {["x", "y"].map((g) => <Trace key={g} pts={Array.from({ length: 49 }, (_, i) => petal(g, i / 48))} s={s} cls={last?.toLowerCase() === g ? "tone-c" : ""} width={last?.toLowerCase() === g ? 4 : 2} />)}
            <Dot p={{ x: 5.4, y: 0 }} s={s} />
            <Label p={{ x: 6.0, y: 0.9 }} s={s}>x</Label>
            <Label p={{ x: 4.8, y: 0.9 }} s={s}>y</Label>
          </>
        )}
      </Stage>
      <Readout>{`Walk: ${say(w)}. ${w === red ? "Nothing cancels." : `After cancelling: ${say(red)}.`} ${red ? `On the figure eight the walk is a loop, but in the tree it ends ${red.length} ${red.length === 1 ? "edge" : "edges"} away from 1, so the loop is not trivial.` : w ? "The walk is closed in the tree as well: the loop on the figure eight is trivial." : ""}`}</Readout>
    </Viz>
  );
}
