"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { AngleMark, Label, Poly, Seg, Stage, f, type Pt } from "./geo";

/** A right triangle with angle θ: resizing it leaves the three ratios alone; turning θ changes them. */
export function TrigRatios() {
  const [deg, setDeg] = useState(35);
  const [hyp, setHyp] = useState(6);
  const t = (deg * Math.PI) / 180;
  const adj = hyp * Math.cos(t);
  const opp = hyp * Math.sin(t);
  const A: Pt = { x: 0, y: 0 };
  const C: Pt = { x: adj, y: 0 };
  const B: Pt = { x: adj, y: opp };
  const r = (n: number) => n.toFixed(4);
  return (
    <Viz>
      <Controls>
        <Stepper label="Angle θ" value={deg} min={5} max={85} step={5} onChange={setDeg} format={(v) => `${v}°`} />
        <Stepper label="Hypotenuse" value={hyp} min={1} max={8} step={0.5} onChange={setHyp} format={(v) => f(v)} />
      </Controls>
      <Stage xmin={-0.8} xmax={8.8} ymin={-0.9} ymax={8.4} width={420} label={`Right triangle with angle ${deg}° and hypotenuse ${f(hyp)}: opposite ${opp.toFixed(2)}, adjacent ${adj.toFixed(2)}.`}>
        {(s) => (
          <>
            <Poly pts={[A, C, B]} s={s} fill="currentColor" opacity={0.06} width={0} />
            <Seg a={A} b={B} s={s} cls="tone-d" width={2.5} />
            <Seg a={A} b={C} s={s} cls="tone-b" width={2.5} />
            <Seg a={C} b={B} s={s} cls="tone-a" width={2.5} />
            <AngleMark v={A} a={C} b={B} s={s} r={30} label="θ" />
            <AngleMark v={C} a={A} b={B} s={s} r={14} right />
            <Label p={{ x: adj / 2, y: 0 }} s={s} cls="tone-b" dy={16}>
              adjacent {adj.toFixed(2)}
            </Label>
            <Label p={{ x: adj, y: opp / 2 }} s={s} cls="tone-a" dx={8} anchor="start">
              opposite {opp.toFixed(2)}
            </Label>
            <Label p={{ x: adj / 2, y: opp / 2 }} s={s} dx={-10} dy={-6} anchor="end">
              hypotenuse {f(hyp)}
            </Label>
          </>
        )}
      </Stage>
      <p className="mono-line">
        sin θ = <span className="tone-a">opp</span> ÷ hyp = <span className="hot">{r(Math.sin(t))}</span>
      </p>
      <p className="mono-line">
        cos θ = <span className="tone-b">adj</span> ÷ hyp = <span className="hot">{r(Math.cos(t))}</span>
      </p>
      <p className="mono-line">
        tan θ = <span className="tone-a">opp</span> ÷ <span className="tone-b">adj</span> = <span className="hot">{r(Math.tan(t))}</span>
      </p>
      <Readout>
        Every right triangle with a {deg}° angle is similar to this one, so whatever the size, sin {deg}° = {r(Math.sin(t))}, cos {deg}° = {r(Math.cos(t))} and tan {deg}° = {r(Math.tan(t))}.
        {deg === 30 ? " At 30° the opposite side is exactly half the hypotenuse." : deg === 45 ? " At 45° the two legs are equal, so tan 45° = 1." : ""}
      </Readout>
    </Viz>
  );
}
