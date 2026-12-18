"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "sqrt2" | "cos" | "cycle" | "cuberoot";
const FN: Record<
  Key,
  { name: string; f: (x: number) => number; d: (x: number) => number; starts: number[]; win: [number, number, number, number]; note: string }
> = {
  sqrt2: {
    name: "x² − 2",
    f: (x) => x * x - 2,
    d: (x) => 2 * x,
    starts: [2, 1, 0.5, -3],
    win: [-3.5, 3.5, -3, 8],
    note: "The number of correct digits roughly doubles at each step: quadratic convergence.",
  },
  cos: {
    name: "x − cos x",
    f: (x) => x - Math.cos(x),
    d: (x) => 1 + Math.sin(x),
    starts: [1, 0, -1, 3],
    win: [-1.5, 3.5, -2.5, 4],
    note: "From any of these starts the iterates close in on 0.739085. Near the root, each step roughly squares the error.",
  },
  cycle: {
    name: "x³ − 2x + 2",
    f: (x) => x ** 3 - 2 * x + 2,
    d: (x) => 3 * x * x - 2,
    starts: [0, -2, 0.5, 1.5],
    win: [-2.5, 2, -4, 6],
    note: "From 0 the iterates bounce 0, 1, 0, 1 for ever: the tangent at 0 points to 1 and the tangent at 1 points back to 0. From −2 they converge to the real root −1.769292.",
  },
  cuberoot: {
    name: "∛x",
    f: (x) => Math.cbrt(x),
    d: (x) => 1 / (3 * Math.cbrt(x) ** 2),
    starts: [0.5, 1, -0.2],
    win: [-6, 6, -2.2, 2.2],
    note: "Here x − f/f′ = x − 3x = −2x, so every step doubles the distance from the root and flips its side. The tangent is too steep near 0 and overshoots.",
  },
};

/** Newton's method drawn step by step: from each iterate, follow the tangent line down to the axis. */
export function NewtonSteps() {
  const [key, setKey] = useState<Key>("sqrt2");
  const [si, setSi] = useState(0);
  const [n, setN] = useState(1);
  const F = FN[key];
  const x0 = F.starts[si] ?? F.starts[0];
  const xs: number[] = [x0];
  for (let k = 0; k < 8; k++) {
    const x = xs[xs.length - 1];
    const dx = F.d(x);
    if (!Number.isFinite(dx) || dx === 0) break;
    const nx = x - F.f(x) / dx;
    if (!Number.isFinite(nx)) break;
    xs.push(nx);
  }
  const shown = Math.min(n, xs.length - 1);
  const [a, b, c, d] = F.win;
  return (
    <Viz label="Newton's method, step by step">
      <Controls>
        <Choice
          label="Function"
          value={key}
          onChange={(k) => {
            setKey(k);
            setSi(0);
            setN(1);
          }}
          options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: `f(x) = ${FN[k].name}` }))}
        />
      </Controls>
      <Controls>
        <Stepper label="x₀" value={si} min={0} max={F.starts.length - 1} onChange={(v) => { setSi(v); setN(1); }} format={(v) => String(F.starts[v])} />
        <Stepper label="steps" value={n} min={0} max={Math.max(0, xs.length - 1)} onChange={setN} />
      </Controls>
      <Plot xmin={a} xmax={b} ymin={c} ymax={d} width={460} height={300} label={`Graph of ${F.name} with ${shown} Newton steps from x₀ = ${x0}.`}>
        {(s) => (
          <>
            <path d={curve(F.f, a, b, s, 400)} fill="none" stroke="currentColor" strokeWidth={2.2} />
            {xs.slice(0, shown).map((x, k) => {
              const y = F.f(x);
              const nx = xs[k + 1];
              return (
                <g key={k} opacity={k === shown - 1 ? 1 : 0.45}>
                  <line x1={s.x(x)} x2={s.x(x)} y1={s.y(0)} y2={s.y(y)} stroke="currentColor" strokeDasharray="3 3" />
                  <line x1={s.x(x)} y1={s.y(y)} x2={s.x(nx)} y2={s.y(0)} stroke="var(--link)" strokeWidth={1.8} />
                  <circle cx={s.x(x)} cy={s.y(y)} r={3.5} fill="var(--link)" />
                </g>
              );
            })}
            {xs.slice(0, shown + 1).map((x, k) => (
              <circle key={`p${k}`} cx={s.x(x)} cy={s.y(0)} r={k === shown ? 5 : 3} fill={k === shown ? "var(--error)" : "currentColor"} />
            ))}
          </>
        )}
      </Plot>
      <table className="viz-table">
        <thead>
          <tr>
            <th>n</th>
            <th>xₙ</th>
            <th>f(xₙ)</th>
          </tr>
        </thead>
        <tbody>
          {xs.slice(0, shown + 1).map((x, k) => (
            <tr key={k} className={k === shown ? "hot" : undefined}>
              <td className="num">{k}</td>
              <td className="num">{fmt(x, 9)}</td>
              <td className="num">{fmt(F.f(x), 9)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>{F.note}</Readout>
    </Viz>
  );
}
