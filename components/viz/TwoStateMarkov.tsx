"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";

const f3 = (n: number) => {
  const r = Math.round(n * 1000) / 1000;
  return r < 0 ? `−${-r}` : String(r);
};

/** Strang 5.3 (problem 13) and Lay 4.9 (exercise 18): every 2 × 2 Markov matrix is [1−α β; α 1−β], with eigenvalues 1 and 1 − α − β. The share p_k in state 1 obeys p_{k+1} = β + (1 − α − β)p_k, drawn here as a cobweb. */
export function TwoStateMarkov() {
  const [al, setAl] = useState(0.3);
  const [be, setBe] = useState(0.1);
  const [p0, setP0] = useState(1);
  const [k, setK] = useState(6);
  const lam = 1 - al - be;
  const next = (p: number) => be + lam * p;
  const ps = [p0];
  for (let j = 0; j < k; j++) ps.push(next(ps[j]));
  const q = al + be > 0 ? be / (al + be) : NaN;
  const path: string[] = [];
  ps.forEach((p, j) => {
    if (j === 0) return;
    const prev = ps[j - 1];
    path.push(`${prev},${prev}`, `${prev},${p}`, `${p},${p}`);
  });

  return (
    <Viz label="Two states: the cobweb of p(k+1) = β + (1 − α − β)p(k)">
      <Controls>
        <Stepper
          label="α"
          value={al}
          min={0}
          max={1}
          step={0.05}
          onChange={setAl}
          format={f3}
        />
        <Stepper
          label="β"
          value={be}
          min={0}
          max={1}
          step={0.05}
          onChange={setBe}
          format={f3}
        />
        <Stepper
          label="p0"
          value={p0}
          min={0}
          max={1}
          step={0.1}
          onChange={setP0}
          format={f3}
        />
        <Stepper label="k" value={k} min={0} max={20} onChange={setK} />
      </Controls>
      <p className="mono-line">
        P = [{f3(1 - al)} {f3(be)}; {f3(al)} {f3(1 - be)}]: a share α of state 1
        leaves each step, and a share β of state 2 arrives
      </p>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-0.08}
          xmax={1.08}
          ymin={-0.08}
          ymax={1.08}
          width={380}
          height={380}
          label="cobweb: horizontal axis p(k), vertical axis p(k+1)"
        >
          {(s) => (
            <>
              <line
                x1={s.x(0)}
                y1={s.y(0)}
                x2={s.x(1)}
                y2={s.y(1)}
                stroke="currentColor"
                opacity={0.35}
              />
              <line
                x1={s.x(0)}
                y1={s.y(next(0))}
                x2={s.x(1)}
                y2={s.y(next(1))}
                stroke="var(--link)"
                strokeWidth={2}
              />
              {Number.isFinite(q) ? (
                <circle cx={s.x(q)} cy={s.y(q)} r={5} fill="var(--success)" />
              ) : null}
              {path.length ? (
                <polyline
                  points={path
                    .map((pt) => {
                      const [a, b] = pt.split(",").map(Number);
                      return `${s.x(a)},${s.y(b)}`;
                    })
                    .join(" ")}
                  fill="none"
                  stroke="var(--error)"
                  opacity={0.8}
                />
              ) : null}
              <circle
                cx={s.x(ps[k])}
                cy={s.y(ps[k])}
                r={4}
                fill="var(--error)"
              />
            </>
          )}
        </Plot>
      </div>
      <Readout>
        Second eigenvalue λ = 1 − α − β = {f3(lam)}.{" "}
        {Number.isFinite(q)
          ? `Steady state q = β/(α + β) = ${f3(q)}, the green point where the blue line meets the diagonal. p(${k}) = ${f3(ps[k])}, and p(k) − q = λ^k (p0 − q) = ${f3(lam ** k * (p0 - q))}. `
          : "With α = β = 0 nothing ever moves: every vector is steady. "}
        {lam < -1e-9 && lam > -1 + 1e-9
          ? "λ is negative, so p(k) overshoots and the cobweb spirals in."
          : ""}
        {Math.abs(lam + 1) < 1e-9
          ? "λ = −1: the chain swaps states for ever and never settles."
          : ""}
        {Math.abs(lam) < 1e-9
          ? "λ = 0, so the chain reaches q in one step."
          : ""}
        {lam > 1e-9 && lam < 1 - 1e-9
          ? "λ is positive, so p(k) creeps towards q from one side."
          : ""}
      </Readout>
    </Viz>
  );
}
