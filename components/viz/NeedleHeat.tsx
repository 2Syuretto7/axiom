"use client";

import { useState } from "react";
import { abs, by, type C, c, conj, Curve, exp, I, log, minus, over, Paint, plus, polar, sample, sqrt, times } from "./complex";
import { Circ, Handle, Stage } from "./geo";
import { Choice, Controls, Readout, Viz } from "./parts";
import { fmt } from "./plot";

const PLATES = { disc: "disc", half: "half-disc", strip: "strip", quarter: "quadrant", plane: "half-plane" };
type Plate = keyof typeof PLATES;
/** Equivalence of the plate to the upper half-plane. */
const up = (k: Plate, z: C): C => {
  if (k === "disc") return times(I, over(minus(c(1), z), plus(c(1), z)));
  if (k === "half") { const w = over(plus(c(1), z), minus(c(1), z)); return times(w, w); }
  if (k === "strip") return exp(by(z, Math.PI));
  if (k === "quarter") return times(z, z);
  return z;
};
const down = (k: Plate, w: C): C => {
  if (k === "disc") return over(minus(I, w), plus(I, w));
  if (k === "half") { const v = sqrt(w); return over(minus(v, c(1)), plus(v, c(1))); }
  if (k === "strip") return by(log(w), 1 / Math.PI);
  if (k === "quarter") return sqrt(w);
  return w;
};
const inside = (k: Plate, z: C) => (k === "disc" ? abs(z) < 0.985 : k === "half" ? abs(z) < 0.985 && z.y > 0.015 : k === "strip" ? z.y > 0.015 && z.y < 0.985 : k === "quarter" ? z.x > 0.015 && z.y > 0.015 : z.y > 0.015);
const BOX: Record<Plate, [number, number, number, number]> = { disc: [-1.3, 1.3, -1.1, 1.1], half: [-1.25, 1.25, -0.2, 1.15], strip: [-1.6, 1.6, -0.3, 1.3], quarter: [-0.3, 2.7, -0.3, 1.9], plane: [-1.6, 1.6, -0.3, 1.7] };
const START: Record<Plate, [C, C]> = { disc: [c(0.35, 0.1), c(-0.4, 0.4)], half: [c(0.2, 0.45), c(-0.5, 0.3)], strip: [c(0, 0.5), c(0.7, 0.3)], quarter: [c(1, 0.7), c(0.4, 1.2)], plane: [c(0, 0.6), c(0.9, 0.9)] };
/** Isotherms and lines of heat from a needle at p, with Green's function at a second point q. */
export function NeedleHeat() {
  const [k, setK] = useState<Plate>("half");
  const [p, setP] = useState<C>(START.half[0]);
  const [q, setQ] = useState<C>(START.half[1]);
  const a = up(k, p);
  const back = (w: C) => down(k, over(minus(a, times(conj(a), w)), minus(c(1), w)));
  const green = (z: C, o: C) => { const u = up(k, z); const v = up(k, o); return -Math.log(abs(over(minus(u, v), minus(u, conj(v))))); };
  const h = 1e-5;
  const slope = abs(over(by(minus(up(k, plus(p, c(h))), up(k, minus(p, c(h)))), 1 / (2 * h)), c(2 * a.y)));
  const [xmin, xmax, ymin, ymax] = BOX[k];
  const move = (set: (z: C) => void) => (z: C) => { if (inside(k, z)) set(z); };
  return (
    <Viz label="heat from a needle">
      <Controls>
        <Choice label="plate" options={(Object.keys(PLATES) as Plate[]).map((v) => ({ value: v, label: PLATES[v] }))} value={k} onChange={(v) => { setK(v); setP(START[v][0]); setQ(START[v][1]); }} />
      </Controls>
      <Stage xmin={xmin} xmax={xmax} ymin={ymin} ymax={ymax} width={520} label="Isotherms and lines of heat of a plate with a cold rim" grid={false}>
        {(s) => (
          <>
            <Paint s={s} at={(z) => { if (!inside(k, z)) return [0, 0, 0, 0]; const t = 1 - Math.exp(-green(z, p)); return [70 + 175 * t, 130 - 30 * t, 220 - 160 * t, 120]; }} />
            {Array.from({ length: 9 }, (_, j) => <Curve key={j} pts={sample((t) => back(polar((j + 1) / 10, t)), 0, 2 * Math.PI, 360)} s={s} width={1.3} />)}
            {Array.from({ length: 24 }, (_, j) => <Curve key={`r${j}`} pts={sample((r) => back(polar(r, ((j + 0.5) * Math.PI) / 12)), 0, 0.9995, 200)} s={s} cls="tone-b" width={1} />)}
            {k === "disc" && <Circ c={c(0)} r={1} s={s} cls="tone-a" width={4} />}
            {k === "half" && <Curve pts={[...sample((t) => polar(1, t), 0, Math.PI, 120), c(1)]} s={s} cls="tone-a" width={4} />}
            {k === "strip" && [0, 1].map((y) => <Curve key={`e${y}`} pts={[c(-1.6, y), c(1.6, y)]} s={s} cls="tone-a" width={4} />)}
            {k === "quarter" && <Curve pts={[c(0, 1.9), c(0), c(2.7, 0)]} s={s} cls="tone-a" width={4} />}
            {k === "plane" && <Curve pts={[c(-1.6), c(1.6)]} s={s} cls="tone-a" width={4} />}
            <Handle p={p} s={s} name="p" onMove={move(setP)} />
            <Handle p={q} s={s} name="q" onMove={move(setQ)} />
          </>
        )}
      </Stage>
      <Readout>
        Needle at p, thermometer at q: {fmt(green(q, p), 4)}. Needle at q, thermometer at p: {fmt(green(p, q), 4)}. Always the same. Conformal radius at p: {fmt(1 / slope, 3)}. The black isotherms are |f| = 0.1, 0.2, …, 0.9, and each of the 24 gaps between green lines carries the same heat.
      </Readout>
    </Viz>
  );
}
