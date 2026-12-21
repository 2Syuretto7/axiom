"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "abs" | "power" | "powerOpen";

const EX: Record<Key, { name: string; xmin: number; xmax: number; ymin: number; ymax: number; fn: (x: number, n: number) => number; f: (x: number) => number; note: string }> = {
  abs: {
    name: "√(x² + 1/n) ↓ |x| on [−1, 1]",
    xmin: -1,
    xmax: 1,
    ymin: -0.15,
    ymax: 1.6,
    fn: (x, n) => Math.sqrt(x * x + 1 / n),
    f: Math.abs,
    note: "All of Dini's hypotheses hold: [−1, 1] is compact, the limit |x| is continuous, and the sequence decreases. The sets Kₙ shrink to nothing after finitely many steps, and the convergence is uniform (sup gap 1/√n).",
  },
  power: {
    name: "xⁿ ↓ on [0, 1], limit 0 on [0, 1) and 1 at 1",
    xmin: 0,
    xmax: 1,
    ymin: -0.15,
    ymax: 1.2,
    fn: (x, n) => Math.pow(x, n),
    f: (x) => (x < 1 ? 0 : 1),
    note: "The limit is discontinuous, so the sets Kₙ are not closed: each is an interval [ε^(1/n), 1) that shrinks towards 1 but is never empty. Dini's theorem does not apply, and the convergence is not uniform.",
  },
  powerOpen: {
    name: "xⁿ ↓ 0 on [0, 1)",
    xmin: 0,
    xmax: 1,
    ymin: -0.15,
    ymax: 1.2,
    fn: (x, n) => Math.pow(x, n),
    f: () => 0,
    note: "Here the limit 0 is continuous, but [0, 1) is not compact. The sets Kₙ = [ε^(1/n), 1) are closed in [0, 1), nested, with empty intersection, yet none is empty. Compactness is what forces one of them to be empty.",
  },
};

/** Rudin 7.13 (Dini's theorem): if K is compact, fₙ continuous, f continuous and fₙ decreases to f pointwise, the sets Kₙ = {x : fₙ(x) − f(x) ≥ ε} are compact, nested and have empty intersection, so one of them is empty. */
export function DiniSets() {
  const [key, setKey] = useState<Key>("abs");
  const [n, setN] = useState(4);
  const [e100, setE100] = useState(20);
  const eps = e100 / 100;
  const ex = EX[key];
  const N = 800;
  const xs = Array.from({ length: N + 1 }, (_, i) => ex.xmin + ((ex.xmax - ex.xmin) * i) / N).filter((x) => key !== "powerOpen" || x < 1);
  const bad = xs.map((x) => ex.fn(x, n) - ex.f(x) >= eps);
  const count = bad.filter(Boolean).length;
  const runs: [number, number][] = [];
  let start = -1;
  bad.forEach((b, i) => {
    if (b && start < 0) start = i;
    if ((!b || i === bad.length - 1) && start >= 0) {
      runs.push([xs[start], xs[b ? i : i - 1]]);
      start = -1;
    }
  });
  return (
    <Viz label="Dini's theorem: the shrinking sets Kₙ">
      <Controls>
        <Choice label="Sequence" value={key} onChange={setKey} options={(Object.keys(EX) as Key[]).map((k) => ({ value: k, label: EX[k].name }))} />
        <Stepper label="n" value={n} min={1} max={100} onChange={setN} />
        <Stepper label="ε" value={e100} min={5} max={50} step={5} onChange={setE100} format={(v) => fmt(v / 100, 2)} />
      </Controls>
      <Plot xmin={ex.xmin} xmax={ex.xmax} ymin={ex.ymin} ymax={ex.ymax} width={480} height={300} label={`${ex.name} for n = ${n}; the set Kₙ where fₙ − f is at least ${fmt(eps, 2)} is marked on the axis.`}>
        {(s) => (
          <>
            <polyline points={xs.filter((x) => key !== "power" || x < 1).map((x) => `${s.x(x)},${s.y(ex.f(x))}`).join(" ")} fill="none" stroke="var(--success)" strokeWidth={1.5} strokeDasharray="5 4" />
            {key === "power" ? <circle cx={s.x(1)} cy={s.y(1)} r={3.5} fill="var(--success)" /> : null}
            <polyline points={xs.map((x) => `${s.x(x)},${s.y(ex.fn(x, n))}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.8} />
            {runs.map(([a, b], i) => (
              <line key={i} x1={s.x(a)} x2={s.x(b)} y1={s.y(0) + 6} y2={s.y(0) + 6} stroke="var(--error)" strokeWidth={5} />
            ))}
          </>
        )}
      </Plot>
      <Readout>{`Kₙ is ${count === 0 ? "empty" : "the red set on the axis"} for n = ${n} and ε = ${fmt(eps, 2)}. ${ex.note}`}</Readout>
    </Viz>
  );
}
