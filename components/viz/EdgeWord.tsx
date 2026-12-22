"use client";

import { useState } from "react";
import { Dot, Label, Poly, type Pt, Stage, Trace } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const WORDS: Record<string, { label: string; w: string }> = {
  torus: { label: "torus", w: "abAB" },
  klein: { label: "Klein bottle", w: "abAb" },
  proj: { label: "projective plane", w: "aa" },
  cap: { label: "threefold cap", w: "aaa" },
  hat: { label: "dunce hat", w: "aaA" },
};
const NAME: Record<string, string> = { a: "a", A: "a⁻¹", b: "b", B: "b⁻¹" };
const R0 = 1.7;
const rim = (t: number): Pt => ({ x: -2.6 + R0 * Math.cos(2 * Math.PI * t - Math.PI / 2), y: R0 * Math.sin(2 * Math.PI * t - Math.PI / 2) });
/** The place on the circle a (left) or b (right) at the part u of the way. */
const ring = (c: string, u: number): Pt => { const v = c === c.toLowerCase() ? u : 1 - u; const g = c.toLowerCase(); const sg = g === "a" ? -1 : 1; return { x: 2.5 + sg * 0.85 * (1 - Math.cos(2 * Math.PI * v)), y: 0.85 * Math.sin(2 * Math.PI * v) }; };
/** The edge of a disc runs along a word in the circles it is glued to. */
export function EdgeWord() {
  const [kind, setKind] = useState("torus");
  const [k, setK] = useState(9);
  const w = WORDS[kind].w;
  const n = w.length;
  const M = 12 * n;
  const kk = Math.min(k, M);
  const i = Math.min(n - 1, Math.floor(kk / 12));
  const u = kk / 12 - i;
  const pic = (c: string) => (c.toLowerCase() === "a" ? "tone-a" : "tone-c");
  const both = w.toLowerCase().includes("b");
  const head = (j: number) => { const fwd = w[j] === w[j].toLowerCase(); const t = (j + 0.5) / n; const [p, q] = [rim(t - 0.012), rim(t + 0.012)]; const [f, g] = fwd ? [p, q] : [q, p]; const d = Math.hypot(g.x - f.x, g.y - f.y); const v = { x: (g.x - f.x) / d, y: (g.y - f.y) / d }; const m = rim(t); return [{ x: m.x + 0.17 * v.x, y: m.y + 0.17 * v.y }, { x: m.x - 0.12 * v.x - 0.13 * v.y, y: m.y - 0.12 * v.y + 0.13 * v.x }, { x: m.x - 0.12 * v.x + 0.13 * v.y, y: m.y - 0.12 * v.y - 0.13 * v.x }]; };
  const same = w.split("").flatMap((c, j) => { if (c.toLowerCase() !== w[i].toLowerCase()) return []; const v = w[i] === c ? u : 1 - u; return [rim((j + v) / n)]; });
  const now = ring(w[i], u);
  const read = w.slice(0, i + (u > 0 ? 1 : 0)).split("").map((c) => NAME[c]).join(" ");
  const pick = (v: string) => { setKind(v); setK(0); };
  return (
    <Viz label="gluing a disc along a word">
      <Controls>
        <Choice label="space" options={Object.keys(WORDS).map((v) => ({ value: v, label: WORDS[v].label }))} value={kind} onChange={pick} />
        <Stepper label="way round the edge" value={kk} min={0} max={M} onChange={setK} format={(v) => `${Math.round((100 * v) / M)} %`} />
      </Controls>
      <Stage xmin={-4.8} xmax={4.7} ymin={-2.1} ymax={2.1} width={640} label="A disc whose edge is divided into arcs, and the circles to which the edge is glued">
        {(s) => (
          <>
            <circle cx={s.x(-2.6)} cy={s.y(0)} r={R0 * s.k} fill="currentColor" opacity={0.07} />
            {w.split("").map((c, j) => <g key={j}><Trace pts={Array.from({ length: 31 }, (_, m) => rim((j + m / 30) / n))} s={s} cls={pic(c)} width={3} /><Poly pts={head(j)} s={s} cls={pic(c)} fill="currentColor" opacity={1} width={0.5} /><Label p={{ x: -2.6 + 0.78 * (rim((j + 0.5) / n).x + 2.6), y: 0.78 * rim((j + 0.5) / n).y - 0.06 }} s={s}>{NAME[c]}</Label></g>)}
            {same.map((p, m) => <circle key={m} cx={s.x(p.x)} cy={s.y(p.y)} r={6} fill="var(--canvas)" stroke="currentColor" strokeWidth={2} />)}
            <Dot p={rim((i + u) / n)} s={s} />
            <Trace pts={Array.from({ length: 61 }, (_, m) => ring("a", m / 60))} s={s} cls="tone-a" width={3} />
            {both && <Trace pts={Array.from({ length: 61 }, (_, m) => ring("b", m / 60))} s={s} cls="tone-c" width={3} />}
            <Label p={{ x: 1.65, y: 1.1 }} s={s}>a</Label>
            {both && <Label p={{ x: 3.35, y: 1.1 }} s={s}>b</Label>}
            <Dot p={now} s={s} />
          </>
        )}
      </Stage>
      <Readout>{`Read so far: ${read || "nothing"}. ${same.length > 1 ? "The open circles mark the points of the edge that are glued to the moving point." : ""} ${kk === M ? `The whole relation is ${w.split("").map((c) => NAME[c]).join(" ")} = 1.` : ""}`}</Readout>
    </Viz>
  );
}
