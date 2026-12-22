"use client";

import { useState } from "react";
import { type C, c, Curve, log, Pair, polar, sample, show } from "./complex";
import { Dot, Seg, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** The Riemann surface of the logarithm as a spiral staircase, with a point walking on it. */
export function LogSheets() {
  const [t, setT] = useState(60);
  const [r, setR] = useState(1);
  const turns = 2;
  const pr = (rad: number, a: number): C => c(rad * Math.cos(a) * 1.9, rad * Math.sin(a) * 0.62 + (a / (2 * Math.PI)) * 1.25);
  const strips: { d: C[]; far: number; a: number }[] = [];
  const da = Math.PI / 18;
  for (let a = -turns * 2 * Math.PI; a < turns * 2 * Math.PI - 1e-9; a += da) {
    strips.push({ d: [pr(0.12, a), pr(1.25, a), pr(1.25, a + da), pr(0.12, a + da)], far: Math.floor(a / (2 * Math.PI) + 1e-9) * 10 - Math.sin(a + da / 2), a });
  }
  strips.sort((x, y) => x.far - y.far);
  const a = (t / 180) * Math.PI;
  const p = pr(r, a);
  const sheet = Math.round(a / (2 * Math.PI));
  const value = c(Math.log(r), a);
  return (
    <Viz label="the staircase of the logarithm">
      <Controls>
        <Stepper label="angle walked" value={t} min={-720} max={720} step={30} onChange={setT} format={(v) => `${String(v).replace("-", "−")}°`} />
        <Stepper label="distance from 0" value={r} min={0.2} max={1.2} step={0.1} onChange={setR} format={(v) => v.toFixed(1)} />
      </Controls>
      <Pair names={["the surface", "the plane below"]}
        left={
          <Stage xmin={-2.6} xmax={2.6} ymin={-3.4} ymax={3.4} width={340} label="A spiral surface over the punctured plane">
            {(s) => (
              <>
                {strips.map((q, j) => {
                  const h = Math.floor(q.a / (2 * Math.PI) + 0.5 + 1e-9);
                  return <path key={j} d={`${q.d.map((v, i) => `${i ? "L" : "M"}${s.x(v.x).toFixed(1)} ${s.y(v.y).toFixed(1)}`).join("")}Z`} fill={["#8fb3e6", "#9fd3b0", "#f0c98a", "#e8a9a0", "#c7b2e2"][h + 2]} stroke="#fff" strokeWidth={0.4} opacity={0.93} />;
                })}
                <Seg a={p} b={c(p.x, -3.4)} s={s} width={1} dash="3 4" />
                <Dot p={p} s={s} name="P" cls="tone-c" />
              </>
            )}
          </Stage>
        }
        right={
          <Stage xmin={-1.5} xmax={1.5} ymin={-1.5} ymax={1.5} width={320} label="The point z in the plane with its path" axes>
            {(s) => (
              <>
                <Curve pts={sample((u) => polar(r * (0.75 + (0.25 * Math.abs(u)) / Math.max(0.01, Math.abs(a))), u), 0, a, 300)} s={s} cls="tone-a" />
                <Seg a={c(-1.5)} b={c(0)} s={s} cls="tone-c" width={2.4} dash="5 4" />
                <Dot p={polar(r, a)} s={s} name="z" cls="tone-c" />
              </>
            )}
          </Stage>
        }
      />
      <Readout>
        z = {show(polar(r, a))}. On this floor log z = {show(value)}, while the principal value is {show(log(polar(r, a)))}. {sheet === 0 ? "You are on the principal floor." : `You are ${Math.abs(sheet)} ${Math.abs(sheet) === 1 ? "floor" : "floors"} ${sheet > 0 ? "above" : "below"} the principal one: the difference is ${String(2 * sheet).replace("-", "−")}πi.`} Each colour is one copy of the cut plane.
      </Readout>
    </Viz>
  );
}
