"use client";

import { useState } from "react";
import { Poly, type Pt, Stage, Trace } from "./geo";
import { arcs, crossings, KNOTS, piece, seifertCircles } from "./knots";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const TONE = ["tone-a", "tone-b", "tone-c", "tone-e", "tone-d"];
const SHAPES = ["trefoil", "eight", "five", "square", "stevedore", "clumsy"];
/** Seifert's recipe: directions, cut crossings, discs and strips. */
export function SeifertCircles() {
  const [kind, setKind] = useState("trefoil");
  const [step, setStep] = useState(1);
  const { pts } = KNOTS[kind];
  const { lines } = arcs(pts, 0.16);
  const cs = crossings(pts);
  const loops = seifertCircles(pts, step === 3 ? 0.36 : 0.24);
  const span = (p: Pt[]) => Math.abs(p.reduce((t, a, i) => { const b = p[(i + 1) % p.length]; return t + a.x * b.y - a.y * b.x; }, 0));
  const sorted = [...loops].sort((a, b) => span(b) - span(a));
  const [c, n] = [cs.length, loops.length];
  const g = (c - n + 1) / 2;
  const note = kind === "stevedore" ? " (For this knot another diagram gives a surface of genus 1: the recipe gives only an upper bound.)" : kind === "clumsy" ? " The knot is trivial." : "";
  const say = step === 1 ? `${c} ${c === 1 ? "crossing" : "crossings"}. The arrows show the direction of the knot.`
    : step === 2 ? `Each crossing is cut and joined the other way, along the arrows. ${n} Seifert circles remain.`
      : `${n} discs, the inner ones above the outer ones, and ${c} ${c === 1 ? "strip" : "strips"} with a half twist. χ = ${n} − ${c} = ${String(n - c).replace("-", "−")}, and the genus is (${c} − ${n} + 1)/2 = ${g}.${note}`;
  return (
    <Viz label="a surface with a knot as its edge">
      <Controls>
        <Choice label="knot" options={SHAPES.map((v) => ({ value: v, label: KNOTS[v].label }))} value={kind} onChange={(v) => { setKind(v); setStep(1); }} />
        <Stepper label="step" value={step} min={1} max={3} onChange={setStep} />
      </Controls>
      <Stage xmin={-3.7} xmax={3.7} ymin={-3.5} ymax={3.5} width={480} label="A knot diagram, its Seifert circles and the surface">
        {(s) => {
          const arrow = (l: Pt[], k: number, cls: string) => { const i = Math.max(1, Math.min(l.length - 2, k)); const f = (Math.atan2(s.y(l[i + 1].y) - s.y(l[i - 1].y), s.x(l[i + 1].x) - s.x(l[i - 1].x)) * 180) / Math.PI; return <g className={cls}><path d="M -9 -8 L 9 0 L -9 8 Z" fill="currentColor" transform={`translate(${s.x(l[i].x)} ${s.y(l[i].y)}) rotate(${f})`} /></g>; };
          return (
            <>
              {step === 1 && lines.map((l, i) => <g key={i}><Trace pts={l} s={s} width={5} />{arrow(l, Math.floor(l.length * 0.27), "tone-c")}</g>)}
              {step === 3 && sorted.map((l, i) => <Poly key={i} pts={l} s={s} cls={TONE[i % 5]} fill="currentColor" opacity={0.3} width={1} />)}
              {step === 3 && cs.map((k, i) => {
                // the strip crosses the cut: a small band with its two edges crossing
                const [u, v] = [piece(pts, k.under - 1.5 + pts.length, k.under + 1.5 + pts.length, 0), piece(pts, k.over - 1.5 + pts.length, k.over + 1.5 + pts.length, 0)];
                const dir = (l: Pt[]) => { const [a, b] = [l[0], l[l.length - 1]]; const d = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { x: (0.37 * (b.x - a.x)) / d, y: (0.37 * (b.y - a.y)) / d }; };
                const [d, e] = [dir(u), dir(v)];
                const P = (m: number, q: Pt): Pt => ({ x: k.p.x + m * q.x, y: k.p.y + m * q.y });
                return <g key={i} className="tone-d"><Poly pts={[P(-1, d), k.p, P(-1, e)]} s={s} fill="currentColor" opacity={0.45} width={0} /><Poly pts={[P(1, d), k.p, P(1, e)]} s={s} fill="currentColor" opacity={0.18} width={0} /><Trace pts={[P(-1, d), P(-0.3, d)]} s={s} width={4} /><Trace pts={[P(0.3, d), P(1, d)]} s={s} width={4} /><Trace pts={[P(-1, e), P(1, e)]} s={s} width={4} /></g>;
              })}
              {step > 1 && sorted.map((l, i) => <g key={i}><Trace pts={[...l, l[0]]} s={s} cls={TONE[i % 5]} width={5} />{step === 2 && arrow(l, Math.floor(l.length * 0.2), TONE[i % 5])}</g>)}
              {step === 2 && cs.map((k, i) => <circle key={i} cx={s.x(k.p.x)} cy={s.y(k.p.y)} r={18} fill="none" stroke="currentColor" strokeWidth={0.9} strokeDasharray="3 4" />)}
            </>
          );
        }}
      </Stage>
      <Readout>{say}</Readout>
    </Viz>
  );
}
