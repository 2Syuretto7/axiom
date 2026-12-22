"use client";

import { useState } from "react";
import { abs, arg, Arrow, by, type C, c, conj, Curve, I, inv, minus, over, Pair, plus, polar, sample, times } from "./complex";
import { Circ, Handle, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const FIELDS = {
  source: { label: "z", f: (z: C) => z },
  whirl: { label: "iz", f: (z: C) => times(I, z) },
  square: { label: "z²", f: (z: C) => times(z, z) },
  pole: { label: "1/z", f: (z: C) => inv(z) },
  saddle: { label: "z̄", f: (z: C) => conj(z) },
  two: { label: "z² − 1", f: (z: C) => minus(times(z, z), c(1)) },
  mixed: { label: "(z − 1)/(z + 1)", f: (z: C) => over(minus(z, c(1)), plus(z, c(1))) },
};
type Field = keyof typeof FIELDS;

/** A complex function as a field of arrows, and its index along a loop. */
export function ComplexField() {
  const [k, setK] = useState<Field>("two");
  const [a, setA] = useState<C>(c(1, 0.2));
  const [r, setR] = useState(0.8);
  const { f } = FIELDS[k];
  const n = 480;
  const w = Array.from({ length: n + 1 }, (_, j) => f(plus(a, polar(r, (2 * Math.PI * j) / n))));
  let turn = 0;
  for (let j = 0; j < n; j++) turn += arg(over(w[j + 1], w[j]));
  const near = Math.min(...w.map(abs)) < 0.03 || Math.max(...w.map(abs)) > 30;
  const index = Math.round(turn / (2 * Math.PI));
  const unit = (z: C) => by(z, 1 / Math.max(1e-9, abs(z)));
  const grid: C[] = [];
  for (let x = -2.25; x <= 2.3; x += 0.375) for (let y = -1.875; y <= 1.9; y += 0.375) grid.push(c(x, y));
  return (
    <Viz label="the index of a loop">
      <Controls>
        <Choice label="field" options={(Object.keys(FIELDS) as Field[]).map((m) => ({ value: m, label: FIELDS[m].label }))} value={k} onChange={setK} />
        <Stepper label="radius of the loop" value={r} min={0.3} max={1.8} step={0.1} onChange={setR} format={(x) => x.toFixed(1)} />
      </Controls>
      <Pair names={["the field and the loop", "the arrows on the loop, moved to 0"]}
        left={
          <Stage xmin={-2.4} xmax={2.4} ymin={-2} ymax={2} width={380} label="Arrows of the field" grid={false} axes>
            {(s) => (
              <>
                {grid.map((z, j) => {
                  const v = f(z);
                  if (!(abs(v) > 1e-6) || !Number.isFinite(abs(v))) return null;
                  const h = by(unit(v), 0.15);
                  return <Arrow key={j} a={minus(z, h)} b={plus(z, h)} s={s} width={1.3} opacity={0.3 + 0.5 * Math.min(1, abs(v) / 2)} />;
                })}
                <Circ c={a} r={r} s={s} cls="tone-a" width={2.6} />
                {Array.from({ length: 16 }, (_, j) => {
                  const z = plus(a, polar(r, (Math.PI * j) / 8));
                  return <Arrow key={j} a={z} b={plus(z, by(unit(f(z)), 0.35))} s={s} cls="tone-c" />;
                })}
                <Handle p={a} s={s} name="a" onMove={setA} />
              </>
            )}
          </Stage>
        }
        right={
          <Stage xmin={-1.3} xmax={1.3} ymin={-1.3} ymax={1.3} width={260} label="Directions of the arrows along the loop" grid={false} axes>
            {(s) => (
              <>
                <Curve pts={sample((t) => { const j = Math.min(n, Math.round(t * n)); let u = arg(w[0]); for (let i = 0; i < j; i++) u += arg(over(w[i + 1], w[i])); return polar(0.45 + 0.5 * t, u); }, 0, 1, 160)} s={s} cls="tone-a" />
                {Array.from({ length: 16 }, (_, j) => <Arrow key={j} a={c(0)} b={by(unit(w[(j * n) / 16]), 0.4)} s={s} cls="tone-c" width={1.4} />)}
              </>
            )}
          </Stage>
        }
      />
      <Readout>
        {near ? "The loop runs through a zero or a pole, where the field has no direction. Move it a little." : `Once round the loop the arrow turns ${index === 0 ? "not at all, on balance" : `${Math.abs(index) === 1 ? "once" : `${Math.abs(index)} times`} ${index > 0 ? "counterclockwise" : "clockwise"}`} (the blue spiral on the right follows it from inside to outside). So the index of the loop is ${String(index).replace("-", "−")}: zeros minus poles inside, for a function of z alone.`}
      </Readout>
    </Viz>
  );
}
