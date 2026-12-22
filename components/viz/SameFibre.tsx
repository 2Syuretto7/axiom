"use client";

import { useState } from "react";
import { Dot, Handle, type Pt, sampled, Seg, Stage, Trace } from "./geo";
import { Choice, Controls, Readout, Viz } from "./parts";

type Fn = { label: string; f: (t: number) => number };
const G: Record<string, Fn & { fibre: (t: number) => number[] }> = {
  id: { label: "g(t) = t", f: (t) => t, fibre: (t) => [t] },
  square: { label: "g(t) = (2t − 1)²", f: (t) => (2 * t - 1) ** 2, fibre: (t) => [t, 1 - t] },
  wave: { label: "g(t) = cos 4πt", f: (t) => Math.cos(4 * Math.PI * t), fibre: (t) => [t, 1 - t, t + 0.5, t - 0.5, 0.5 - t, 1.5 - t] },
};
const F: Record<string, Fn & { ok: string[] }> = {
  cube: { label: "f(t) = t³", f: (t) => t ** 3, ok: ["id"] },
  abs: { label: "f(t) = |2t − 1|", f: (t) => Math.abs(2 * t - 1), ok: ["id", "square"] },
  slow: { label: "f(t) = cos 2πt", f: (t) => Math.cos(2 * Math.PI * t), ok: ["id", "square"] },
  fast: { label: "f(t) = |cos 4πt|", f: (t) => Math.abs(Math.cos(4 * Math.PI * t)), ok: ["id", "square", "wave"] },
};
const snap = (p: Pt): Pt => ({ x: Math.min(4, Math.max(0, p.x)), y: -1.25 });
const wide = (f: (t: number) => number): Pt[] => sampled(f, 0, 1, 300).map((p) => ({ x: 4 * p.x, y: p.y }));
/** Which functions are uniform limits of polynomials in one given function? */
export function SameFibre() {
  const [g, setG] = useState("square");
  const [f, setF] = useState("cube");
  const [t, setT] = useState(0.18);
  const pts = [...new Set(G[g].fibre(t).filter((u) => u >= 0 && u <= 1).map((u) => +u.toFixed(4)))].sort((a, b) => a - b);
  const vals = pts.map(F[f].f);
  const same = vals.every((v) => Math.abs(v - vals[0]) < 1e-3);
  const ok = F[f].ok.includes(g);
  return (
    <Viz label="points that cannot be told apart">
      <Controls>
        <Choice label="generator" options={Object.keys(G).map((v) => ({ value: v, label: G[v].label }))} value={g} onChange={setG} />
        <Choice label="wanted function" options={Object.keys(F).map((v) => ({ value: v, label: F[v].label }))} value={f} onChange={setF} />
      </Controls>
      <Stage xmin={-0.15} xmax={4.15} ymin={-1.45} ymax={1.2} width={560} label="The generator g and the wanted function f">
        {(s) => (
          <>
            <Seg a={{ x: 0, y: -1.25 }} b={{ x: 4, y: -1.25 }} s={s} width={1.5} />
            {pts.map((u) => <Seg key={u} a={{ x: 4 * u, y: -1.25 }} b={{ x: 4 * u, y: 1.1 }} s={s} width={1} dash="3 4" />)}
            <Trace pts={wide(G[g].f)} s={s} cls="tone-a" width={2} />
            <Trace pts={wide(F[f].f)} s={s} cls="tone-c" width={2.6} />
            {pts.map((u) => <Dot key={u} p={{ x: 4 * u, y: G[g].f(u) }} s={s} cls="tone-a" />)}
            {pts.map((u) => <Dot key={`f${u}`} p={{ x: 4 * u, y: F[f].f(u) }} s={s} cls="tone-c" />)}
            <Handle p={{ x: 4 * t, y: -1.25 }} s={s} name="x" onMove={(p) => setT(snap(p).x / 4)} constrain={snap} />
          </>
        )}
      </Stage>
      <Readout>{`${pts.length === 1 ? "Only x itself has this value of g." : `${pts.length} points have the same value of g.`} f (red) takes ${same ? "one value" : "different values"} there. ${ok ? "f is constant on all fibres of g, so it is a uniform limit of polynomials in g." : same ? "Move x: at other places f takes different values on a fibre, so it cannot be reached." : "Every polynomial in g has equal values at these points, so f cannot be reached."}`}</Readout>
    </Viz>
  );
}
