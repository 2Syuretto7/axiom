"use client";

import { useState } from "react";
import { Dot, Handle, type Pt, Seg, Stage, Trace } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

const TAU = 2 * Math.PI;
const rho = (a: number) => 1.55 + 0.42 * Math.cos(3 * a + 0.6) + 0.28 * Math.sin(5 * a);
const on = (a: number): Pt => ({ x: 1.12 * rho(a) * Math.cos(a), y: 0.88 * rho(a) * Math.sin(a) });
const N = 720;
const CURVE = Array.from({ length: N + 1 }, (_, i) => on((TAU * i) / N));
const inside = (p: Pt) => CURVE.slice(1).filter((b, i) => { const a = CURVE[i]; return (a.y > p.y) !== (b.y > p.y) && p.x < a.x + ((p.y - a.y) * (b.x - a.x)) / (b.y - a.y); }).length % 2 === 1;
/** A simple closed curve becomes part of a complete graph on four vertices. */
export function FourPointsOnCurve() {
  const [o, setO] = useState<Pt>({ x: 0.2, y: 0.1 });
  const [step, setStep] = useState(3);
  const cuts = CURVE.slice(1).flatMap((b, i) => { const a = CURVE[i]; return (a.y > o.y) !== (b.y > o.y) ? [{ i, x: a.x + ((o.y - a.y) * (b.x - a.x)) / (b.y - a.y) }] : []; });
  const left = cuts.filter((c) => c.x < o.x).sort((p, q) => q.x - p.x)[0];
  const right = cuts.filter((c) => c.x >= o.x).sort((p, q) => p.x - q.x)[0];
  const try_ = (p: Pt) => { if (inside(p)) setO(p); };
  const len = (left.i - right.i + N) % N;
  const upper = Array.from({ length: len + 1 }, (_, k) => CURVE[(right.i + k) % N]);
  const lower = Array.from({ length: N - len + 1 }, (_, k) => CURVE[(left.i + k) % N]);
  const a4i = (right.i + Math.round(len / 2)) % N;
  const a2i = (left.i + Math.round((N - len) / 2)) % N;
  const [w4, w2] = [(TAU * a4i) / N, (TAU * a2i) / N];
  const out = (a: number): Pt => ({ x: 2.75 * Math.cos(a), y: 2.1 * Math.sin(a) });
  const span = ((w2 - w4) % TAU + TAU) % TAU;
  const arc = [CURVE[a4i], ...Array.from({ length: 61 }, (_, k) => out(w4 + (span * k) / 60)), CURVE[a2i]];
  const [a1, a3] = [{ x: left.x, y: o.y }, { x: right.x, y: o.y }];
  return (
    <Viz label="a curve inside a complete graph">
      <Controls><Stepper label="step" value={step} min={1} max={3} onChange={setStep} /></Controls>
      <Stage xmin={-3} xmax={3} ymin={-2.35} ymax={2.35} width={560} label="A simple closed curve with four points, a chord inside and an arc outside">
        {(s) => (
          <>
            <Trace pts={CURVE} s={s} width={2.6} />
            {step >= 2 && <><Trace pts={upper} s={s} cls="tone-c" width={3.4} /><Trace pts={lower} s={s} cls="tone-a" width={3.4} /></>}
            <Seg a={a1} b={a3} s={s} width={2.2} />
            {step >= 3 && <Trace pts={arc} s={s} width={2.2} />}
            <Dot p={a1} s={s} name="a₁" offset={{ x: -20, y: -8 }} />
            <Dot p={a3} s={s} name="a₃" />
            {step >= 3 && <><Dot p={CURVE[a2i]} s={s} name="a₂" /><Dot p={CURVE[a4i]} s={s} name="a₄" /></>}
            <Handle p={o} s={s} name="0" onMove={try_} constrain={(p) => (inside(p) ? p : o)} />
          </>
        )}
      </Stage>
      <Readout>{step === 1 ? "From 0 go to the left and to the right until you meet the curve for the first time: a₁ and a₃." : step === 2 ? "a₁ and a₃ cut the curve into two arcs, C₁ (red) and C₂ (blue). Neither arc alone separates the plane." : "From outside we reach an inner point of each arc. The curve, the chord and the outer arc form a complete graph on a₁, a₂, a₃, a₄."}</Readout>
    </Viz>
  );
}
