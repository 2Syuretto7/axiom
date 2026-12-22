"use client";

import { useState } from "react";
import { Circ, Label, type Pt, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

const ANGLES = {
  fifth: { label: "2/5", v: 2 / 5, q: 5 },
  near: { label: "0.4001", v: 0.4001, q: 10000 },
  gold: { label: "(√5 − 1)/2", v: (Math.sqrt(5) - 1) / 2, q: 0 },
  root: { label: "√2", v: Math.SQRT2 % 1, q: 0 },
} as const;
type AngleName = keyof typeof ANGLES;
/** The turns by multiples of one angle: a finite group, or a dense set. */
export function CircleSubgroup() {
  const [a, setA] = useState<AngleName>("gold");
  const [n, setN] = useState(12);
  const { v, q } = ANGLES[a];
  const pts = Array.from({ length: n }, (_, k) => (k * v) % 1);
  const sorted = [...new Set(pts.map((p) => Math.round(p * 1e9) / 1e9))].sort((x, y) => x - y);
  const gap = Math.max(...sorted.map((p, i) => (i + 1 < sorted.length ? sorted[i + 1] - p : 1 + sorted[0] - p)));
  const at = (p: number, r = 1): Pt => ({ x: r * Math.cos(2 * Math.PI * p), y: r * Math.sin(2 * Math.PI * p) });
  return (
    <Viz label="turning again and again">
      <Controls>
        <Choice label="angle, in full turns" options={(Object.keys(ANGLES) as AngleName[]).map((k) => ({ value: k, label: ANGLES[k].label }))} value={a} onChange={setA} />
        <Stepper label="turns" value={n} min={1} max={400} onChange={setN} />
        <button type="button" className="choice-option" onClick={() => setN(Math.min(400, n * 2))}>twice as many</button>
      </Controls>
      <Stage xmin={-1.35} xmax={1.35} ymin={-1.2} ymax={1.2} width={380} label="Points on a circle reached by repeated turns">
        {(s) => (
          <>
            <Circ c={{ x: 0, y: 0 }} r={1} s={s} width={1} />
            {pts.map((p, k) => <circle key={k} cx={s.x(at(p).x)} cy={s.y(at(p).y)} r={n > 120 ? 2 : 4} fill={k === n - 1 ? "var(--error)" : "var(--link)"} />)}
            <Label p={at(0, 1.14)} s={s}>0</Label>
          </>
        )}
      </Stage>
      <Readout>{sorted.length} different points, the largest gap is {fmt(gap, 4)} of the circle. {q === 5 ? "After five turns we are back at the start: a finite subgroup." : q ? "This number is rational too, so the group is finite, but it has 10 000 elements." : "The angle is irrational, so no point is hit twice, and the gaps become as small as we like: the subgroup is dense."}</Readout>
    </Viz>
  );
}
