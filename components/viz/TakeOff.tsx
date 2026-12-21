"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "root" | "square";

/** Strogatz 2.5 and Arnold section 2.2: two ways a solution can misbehave. For x′ = x^(1/3), x(0) = 0 the solution may sit at 0 until any time t0 and then take off as ((2/3)(t − t0))^(3/2); for x′ = x², x(0) = x0 > 0 the solution x0/(1 − x0 t) reaches infinity at t = 1/x0. */
export function TakeOff() {
  const [key, setKey] = useState<Key>("root");
  const [t10, setT] = useState(10);
  const [x10, setX] = useState(5);
  const t0 = t10 / 10;
  const x0 = x10 / 10;
  return (
    <Viz label="When existence or uniqueness fails">
      <Controls>
        <Choice
          label="equation"
          value={key}
          onChange={setKey}
          options={[
            { value: "root", label: "x′ = x^(1/3), x(0) = 0" },
            { value: "square", label: "x′ = x², x(0) = x0" },
          ]}
        />
        {key === "root" ? (
          <Stepper label="take-off time" value={t10} min={0} max={30} onChange={setT} format={(v) => fmt(v / 10, 1)} />
        ) : (
          <Stepper label="x0" value={x10} min={1} max={20} onChange={setX} format={(v) => fmt(v / 10, 1)} />
        )}
      </Controls>
      <Plot xmin={0} xmax={4} ymin={0} ymax={key === "root" ? 3 : 10} width={420} height={300} label={key === "root" ? `Solutions of x′ = x^(1/3) through (0, 0), taking off at t0 = ${fmt(t0, 1)}.` : `The solution of x′ = x² from x0 = ${fmt(x0, 1)}, which blows up at t = ${fmt(1 / x0, 2)}.`}>
        {(s) =>
          key === "root" ? (
            <>
              {[0, 0.5, 1, 1.5, 2, 2.5, 3].map((c) => (
                <path key={c} d={curve((t) => (t < c ? 0 : ((2 / 3) * (t - c)) ** 1.5), 0, 4, s)} fill="none" stroke="currentColor" opacity={0.25} />
              ))}
              <path d={curve((t) => (t < t0 ? 0 : ((2 / 3) * (t - t0)) ** 1.5), 0, 4, s)} fill="none" stroke="var(--success)" strokeWidth={2.4} />
            </>
          ) : (
            <>
              <line x1={s.x(1 / x0)} x2={s.x(1 / x0)} y1={s.y(0)} y2={s.y(10)} stroke="var(--error)" strokeDasharray="5 4" />
              <path d={curve((t) => (t < 1 / x0 ? x0 / (1 - x0 * t) : NaN), 0, 4, s, 800, 40)} fill="none" stroke="var(--success)" strokeWidth={2.4} />
            </>
          )
        }
      </Plot>
      <Readout>
        {key === "root"
          ? `This solution stays at 0 until t = ${fmt(t0, 1)} and then rises as ((2/3)(t − ${fmt(t0, 1)}))^(3/2). Every take-off time gives a solution with the same initial condition: uniqueness fails, because x^(1/3) is not Lipschitz at 0.`
          : `The solution x(t) = ${fmt(x0, 1)}/(1 − ${fmt(x0, 1)}t) exists only for t < ${fmt(1 / x0, 3)} and goes to infinity there. The larger x0, the sooner the blow-up, though x² is perfectly smooth.`}
      </Readout>
    </Viz>
  );
}
