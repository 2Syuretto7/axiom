"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "twox" | "expo" | "xy" | "sq";
type Eq = { name: string; general: string; sol: (x: number, x0: number, y0: number) => number; note: string };
const EQS: Record<Key, Eq> = {
  twox: { name: "y′ = 2x", general: "y = x² + C", sol: (x, x0, y0) => x * x + (y0 - x0 * x0), note: "Every solution is a vertical shift of every other: the right side does not involve y, so solving is just integrating." },
  expo: { name: "y′ = y", general: "y = Ceˣ", sol: (x, x0, y0) => y0 * Math.exp(x - x0), note: "The solutions are stretched copies of eˣ. The zero solution y = 0 is one of them (C = 0), and no other solution ever touches it." },
  xy: { name: "y′ = x + y", general: "y = Ceˣ − x − 1", sol: (x, x0, y0) => (y0 + x0 + 1) * Math.exp(x - x0) - x - 1, note: "The straight line y = −x − 1 is a solution (C = 0). Solutions above it bend upwards away from it, solutions below it bend downwards." },
  sq: { name: "y′ = y²", general: "y = 1/(C − x), and y = 0", sol: (x, x0, y0) => (y0 === 0 ? 0 : y0 / (1 - y0 * (x - x0))), note: "A positive solution blows up in finite time, at x = x₀ + 1/y₀, even though the equation looks perfectly tame. Solutions of differential equations need not exist for all x." },
};

/** A family of solutions of a first-order equation, with the one through a chosen initial point picked out. */
export function SolutionFamily() {
  const [key, setKey] = useState<Key>("twox");
  const [x0i, setX0i] = useState(4);
  const [y0i, setY0i] = useState(6);
  const E = EQS[key];
  const x0 = (x0i - 4) / 2;
  const y0 = (y0i - 4) / 2;
  const cs = [-3, -2.5, -2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2, 2.5, 3];
  return (
    <Viz label="a family of solutions and an initial-value problem">
      <Controls>
        <Choice label="Equation" value={key} onChange={setKey} options={(Object.keys(EQS) as Key[]).map((k) => ({ value: k, label: EQS[k].name }))} />
        <Stepper label="x₀" value={x0i} min={0} max={8} onChange={setX0i} format={(i) => fmt((i - 4) / 2, 1)} />
        <Stepper label="y₀" value={y0i} min={0} max={8} onChange={setY0i} format={(i) => fmt((i - 4) / 2, 1)} />
      </Controls>
      <p className="mono-line">
        general solution {E.general} · <span className="hot">the solution through ({fmt(x0, 1)}, {fmt(y0, 1)}) is picked out in colour</span>
      </p>
      <Plot xmin={-3} xmax={3} ymin={-4} ymax={4} width={480} height={320} label={`Solutions of ${E.name} through the points (0, c), with the solution through (${x0}, ${y0}) highlighted.`}>
        {(s) => (
          <>
            {cs.map((c) => (
              <path key={c} d={curve((x) => E.sol(x, 0, c), -3, 3, s, 300, 40, 6)} fill="none" stroke="currentColor" strokeWidth={1} opacity={0.35} />
            ))}
            <path d={curve((x) => E.sol(x, x0, y0), -3, 3, s, 600, 40, 6)} fill="none" stroke="var(--link)" strokeWidth={2.8} />
            <circle cx={s.x(x0)} cy={s.y(y0)} r={5} fill="var(--error)" />
          </>
        )}
      </Plot>
      <Readout>
        {`The grey curves are members of the family, one for each value of the constant. The initial condition y(${fmt(x0, 1)}) = ${fmt(y0, 1)} singles out exactly one of them. ${E.note}`}
      </Readout>
    </Viz>
  );
}
