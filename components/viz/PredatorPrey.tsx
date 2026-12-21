"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { type Pt, contour, pts, rk2 } from "./ode";

/** Hirsch, Smale and Devaney section 11.2 and Strogatz exercise 8.2.9: three predator–prey models with prey x and predators y. The Volterra–Lotka system x′ = x(1 − y), y′ = y(x − 1) has the first integral L = x − log x + y − log y, so every orbit in the open quadrant is closed. Adding overcrowding, x′ = x(1 − y − λx), y′ = y(−1 + x − μy), makes the coexistence point a sink. With a saturating predator response, x′ = x(4 − x − y/(1 + x)), y′ = y(x/(1 + x) − ay), the coexistence point loses stability in a Hopf bifurcation at a_c = 4(b − 2)/(b²(b + 2)) = 1/12 and the populations settle onto a limit cycle. */
export function PredatorPrey({ model = "lotka" }: Record<string, string>) {
  const [key, setKey] = useState(["lotka", "limited", "holling"].includes(model) ? model : "lotka");
  const [k, setK] = useState(key === "holling" ? 6 : 4);
  let F: (p: Pt) => Pt;
  let W: [number, number];
  let starts: Pt[];
  let text = "";
  let note = "";
  let levels: [number, number, number, number][] = [];
  if (key === "lotka") {
    F = ([x, y]) => [x * (1 - y), y * (x - 1)];
    W = [4, 4];
    starts = [[1.5, 1]];
    const L = (x: number, y: number) => x - Math.log(x) + y - Math.log(y);
    levels = [2.1, 2.4, 2.9, 3.6].flatMap((c) => contour(L, [0.02, 4, 0.02, 4], c, 90));
    text = "x′ = x(1 − y), y′ = y(x − 1)";
    note = "L = x − log x + y − log y is constant on solutions and has its minimum at (1, 1). Every solution in the open quadrant is a closed orbit round (1, 1): the populations oscillate forever, with an amplitude set by the initial state.";
  } else if (key === "limited") {
    const lam = k / 20;
    F = ([x, y]) => [x * (1 - y - lam * x), y * (-1 + x - lam * y)];
    W = [4, 4];
    starts = [[3, 0.3]];
    const x0 = (1 + lam) / (1 + lam * lam);
    const y0 = 1 - lam * x0;
    text = `x′ = x(1 − y − ${fmt(lam, 2)}x), y′ = y(−1 + x − ${fmt(lam, 2)}y)`;
    note =
      y0 > 0
        ? `The nullclines cross at Z ≈ (${fmt(x0, 3)}, ${fmt(y0, 3)}), where the trace −λ(x + y) is negative and the determinant (1 + λ²)xy positive: a sink. Solutions spiral into it; overcrowding damps the oscillation.`
        : "The nullclines do not meet in the quadrant: the predators die out and the prey settle at their carrying capacity.";
  } else {
    const a = 0.03 + k / 200;
    F = ([x, y]) => [x * (4 - x - y / (1 + x)), y * (x / (1 + x) - a * y)];
    W = [3, 10];
    starts = [[1, 1]];
    text = `x′ = x(4 − x − y/(1 + x)), y′ = y(x/(1 + x) − ${fmt(a, 3)}y)`;
    note =
      a > 1 / 12
        ? `a = ${fmt(a, 3)} is above a_c = 1/12 ≈ 0.083: predators limit themselves strongly enough that the coexistence point is a stable spiral.`
        : `a = ${fmt(a, 3)} is below a_c = 1/12 ≈ 0.083: the coexistence point is an unstable spiral, born from a Hopf bifurcation, and the populations settle onto a stable limit cycle, which grows as a decreases.`;
  }
  const orbit = rk2(F, starts[0], 0.01, 9000, 50);
  const tail = orbit.slice(6000);
  const xr = tail.length ? [Math.min(...tail.map((p) => p[0])), Math.max(...tail.map((p) => p[0]))] : [0, 0];
  return (
    <Viz label="Predators and prey">
      <Controls>
        <Choice
          label="model"
          options={[
            { value: "lotka", label: "Volterra–Lotka" },
            { value: "limited", label: "limited growth" },
            { value: "holling", label: "saturating predators" },
          ]}
          value={key}
          onChange={(v) => {
            setKey(v);
            setK(v === "holling" ? 6 : 4);
          }}
        />
        {key === "limited" && <Stepper label="overcrowding λ = μ" value={k} min={1} max={8} onChange={setK} format={(v) => fmt(v / 20, 2)} />}
        {key === "holling" && <Stepper label="predator self-limitation a" value={k} min={4} max={18} onChange={setK} format={(v) => fmt(0.03 + v / 200, 3)} />}
      </Controls>
      <Plot xmin={0} xmax={W[0]} ymin={0} ymax={W[1]} width={420} height={380} label={`Prey x horizontally, predators y vertically, for ${text}.`}>
        {(s) => (
          <>
            {levels.map(([x1, y1, x2, y2], i) => (
              <line key={i} x1={s.x(x1)} y1={s.y(y1)} x2={s.x(x2)} y2={s.y(y2)} stroke="currentColor" strokeOpacity={0.35} />
            ))}
            <polyline points={pts(orbit, s)} fill="none" stroke="var(--link)" strokeWidth={1.4} />
          </>
        )}
      </Plot>
      <Readout>
        {text}. {note} {key !== "lotka" && xr[1] - xr[0] > 0.05 ? `In the long run the prey oscillate between about ${fmt(xr[0], 2)} and ${fmt(xr[1], 2)}.` : ""}
      </Readout>
    </Viz>
  );
}
