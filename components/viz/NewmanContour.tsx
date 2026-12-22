"use client";

import { useState } from "react";
import { abs, c, Curve, exp, minus, over, Pair, polar, sample } from "./complex";
import { Dot, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { curve, fmt, Plot } from "./plot";

const TESTS = {
  exp: { label: "exp(−t)", f: (t: number) => Math.exp(-t), F: (t: number) => 1 - Math.exp(-t), g0: 1, B: 1, poles: [c(-1)] },
  damped: { label: "exp(−t/4) cos 2t", f: (t: number) => Math.exp(-t / 4) * Math.cos(2 * t), F: (t: number) => over(minus(exp(c(-t / 4, 2 * t)), c(1)), c(-0.25, 2)).x, g0: 4 / 65, B: 1, poles: [c(-0.25, 2), c(-0.25, -2)] },
  sin: { label: "sin t", f: (t: number) => Math.sin(t), F: (t: number) => 1 - Math.cos(t), g0: 1, B: 1, poles: [c(0, 1), c(0, -1)] },
};
type Test = keyof typeof TESTS;

/** Newman's contour, and the partial integrals it controls. */
export function NewmanContour() {
  const [k, setK] = useState<Test>("damped");
  const [R, setR] = useState(3);
  const [T, setT] = useState(6);
  const q = TESTS[k];
  const near = q.poles.filter((p) => abs(p) <= R + 0.2);
  const blocked = near.some((p) => p.x >= 0);
  const del = near.length ? Math.max(0, Math.min(...near.map((p) => -p.x)) * 0.7) : 0.7;
  const t0 = Math.acos(Math.max(-1, -del / R));
  const right = sample((t) => polar(R, t), -Math.PI / 2, Math.PI / 2, 80);
  const left = [...sample((t) => polar(R, t), Math.PI / 2, t0, 20), ...sample((t) => polar(R, t), -t0, -Math.PI / 2, 20)];
  const err = Math.abs(q.g0 - q.F(T));
  return (
    <Viz label="Newman's contour">
      <Controls>
        <Choice label="f(t)" options={(Object.keys(TESTS) as Test[]).map((m) => ({ value: m, label: TESTS[m].label }))} value={k} onChange={setK} />
        <Stepper label="R" value={R} min={0.5} max={4} step={0.5} onChange={setR} format={(x) => x.toFixed(1)} />
        <Stepper label="T" value={T} min={0} max={20} onChange={setT} />
      </Controls>
      <Pair names={["the contour in the z plane", "the integral of f from 0 to T, and g(0)"]}
        left={
          <Stage xmin={-4.4} xmax={4.4} ymin={-4.4} ymax={4.4} width={320} label="Newman's contour and the poles of g" grid={false} axes>
            {(s) => (
              <>
                <Curve pts={right} s={s} cls="tone-a" width={3} />
                <Curve pts={left} s={s} cls={blocked ? "tone-c" : "tone-b"} width={3} />
                {q.poles.map((p, j) => <Dot key={j} p={p} s={s} name={j === 0 ? "pole" : undefined} cls="tone-c" />)}
                <Dot p={c(0)} s={s} name="0" />
              </>
            )}
          </Stage>
        }
        right={
          <Plot xmin={0} xmax={20} ymin={-0.6} ymax={2.1} width={360} height={280} label="Partial integrals against T">
            {(s) => (
              <>
                {blocked ? null : <rect x={s.x(0)} y={s.y(q.g0 + (2 * q.B) / R)} width={s.x(20) - s.x(0)} height={s.y(q.g0 - (2 * q.B) / R) - s.y(q.g0 + (2 * q.B) / R)} fill="var(--link)" opacity={0.12} />}
                <line x1={s.x(0)} x2={s.x(20)} y1={s.y(q.g0)} y2={s.y(q.g0)} stroke="var(--error)" strokeWidth={1.6} strokeDasharray="6 4" />
                <path d={curve(q.F, 0, 20, s, 500)} fill="none" stroke="var(--link)" strokeWidth={2.2} />
                <circle cx={s.x(T)} cy={s.y(q.F(T))} r={4.5} fill="var(--link)" />
              </>
            )}
          </Plot>
        }
      />
      <Readout>
        {blocked ? "The poles ±i of g lie on the imaginary axis. No contour with this R can pass to the left of 0, and indeed the integral of sin t swings for ever." : `The contour leaves the poles outside. In the long run the integral must end in the shaded band of half-width 2B/R = ${fmt((2 * q.B) / R, 2)} about g(0) = ${fmt(q.g0, 3)}.`} At T = {T} the distance is {fmt(err, 4)}. {blocked ? "" : k === "sin" ? "For larger R the poles are in the way." : "R may be as large as you like, so the limit is g(0)."}
      </Readout>
    </Viz>
  );
}
