"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt, signed } from "./plot";

type Sol = { kind: "real" | "repeated" | "complex"; roots: [number, number][]; y: (x: number) => number; formula: string; general: string };

/** Solve y'' + b y' + c y = 0 with y(0) = y0, y'(0) = v0 in closed form. */
function solve(b: number, c: number, y0: number, v0: number): Sol {
  const disc = b * b - 4 * c;
  if (Math.abs(disc) < 1e-9) {
    const l = -b / 2;
    const c2 = v0 - l * y0;
    return {
      kind: "repeated",
      roots: [[l, 0], [l, 0]],
      y: (x) => (y0 + c2 * x) * Math.exp(l * x),
      general: `(c₁ + c₂x) e^(${fmt(l)}x)`,
      formula: `(${fmt(y0)}${signed(c2)}x) e^(${fmt(l)}x)`,
    };
  }
  if (disc > 0) {
    const r = Math.sqrt(disc);
    const l1 = (-b - r) / 2;
    const l2 = (-b + r) / 2;
    const c2 = (v0 - l1 * y0) / (l2 - l1);
    const c1 = y0 - c2;
    return {
      kind: "real",
      roots: [[l1, 0], [l2, 0]],
      y: (x) => c1 * Math.exp(l1 * x) + c2 * Math.exp(l2 * x),
      general: `c₁ e^(${fmt(l1)}x) + c₂ e^(${fmt(l2)}x)`,
      formula: `${fmt(c1)} e^(${fmt(l1)}x)${signed(c2)} e^(${fmt(l2)}x)`,
    };
  }
  const a = -b / 2;
  const w = Math.sqrt(-disc) / 2;
  const c2 = (v0 - a * y0) / w;
  return {
    kind: "complex",
    roots: [[a, w], [a, -w]],
    y: (x) => Math.exp(a * x) * (y0 * Math.cos(w * x) + c2 * Math.sin(w * x)),
    general: `e^(${fmt(a)}x)(c₁ cos ${fmt(w)}x + c₂ sin ${fmt(w)}x)`,
    formula: `e^(${fmt(a)}x)(${fmt(y0)} cos ${fmt(w)}x${signed(c2)} sin ${fmt(w)}x)`,
  };
}

const WORDS: Record<Sol["kind"], string> = {
  real: "two distinct real roots",
  repeated: "one repeated real root",
  complex: "a pair of complex conjugate roots",
};

/** The roots of the characteristic equation λ² + bλ + c = 0 in the complex plane, beside the solution of y'' + by' + cy = 0 that they produce. */
export function CharacteristicRoots() {
  const [b, setB] = useState(1);
  const [c, setC] = useState(4);
  const [y0, setY0] = useState(1);
  const [v0, setV0] = useState(0);
  const S = solve(b, c, y0, v0);
  const settles = S.roots.every(([re]) => re < 0);
  const grows = S.roots.some(([re]) => re > 0);
  return (
    <Viz label="Characteristic roots and solutions">
      <Controls>
        <Stepper label="b" value={b} min={-3} max={6} step={0.25} onChange={setB} format={(v) => fmt(v, 2)} />
        <Stepper label="c" value={c} min={-4} max={10} step={0.25} onChange={setC} format={(v) => fmt(v, 2)} />
        <Stepper label="y(0)" value={y0} min={-2} max={2} step={0.5} onChange={setY0} format={(v) => fmt(v, 1)} />
        <Stepper label="y′(0)" value={v0} min={-4} max={4} step={0.5} onChange={setV0} format={(v) => fmt(v, 1)} />
      </Controls>
      <p className="mono-line">
        y″{signed(b)}y′{signed(c)}y = 0; λ²{signed(b)}λ{signed(c)} = 0; b² − 4c = {fmt(b * b - 4 * c)}: <span className="hot">{WORDS[S.kind]}</span>
      </p>
      <p className="mono-line">
        general solution y = {S.general}; with these initial values y = {S.formula}
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
        <div style={{ flex: "1 1 220px", maxWidth: 300 }}>
          <Plot xmin={-6} xmax={3} ymin={-4} ymax={4} width={300} height={260} label={`The roots of λ² + ${fmt(b)}λ + ${fmt(c)} = 0 in the complex plane.`}>
            {(s) => (
              <>
                <rect x={s.x(-6)} y={s.y(4)} width={s.x(0) - s.x(-6)} height={s.y(-4) - s.y(4)} fill="var(--success)" opacity={0.07} />
                {S.roots.map(([re, im], i) => (
                  <circle key={i} cx={s.x(re)} cy={s.y(im)} r={S.kind === "repeated" ? 7 : 5} fill="none" stroke="var(--link)" strokeWidth={2.5} />
                ))}
                {S.roots.map(([re, im], i) => (
                  <circle key={`d${i}`} cx={s.x(re)} cy={s.y(im)} r={2.5} fill="var(--link)" />
                ))}
              </>
            )}
          </Plot>
        </div>
        <div style={{ flex: "2 1 300px", maxWidth: 460 }}>
          <Plot xmin={0} xmax={10} ymin={-3} ymax={3} width={460} height={260} label={`The solution y(x) with y(0) = ${y0} and y′(0) = ${v0}.`}>
            {(s) => (
              <>
                <path d={curve(S.y, 0, 10, s, 500, 50)} fill="none" stroke="var(--link)" strokeWidth={2.2} />
                <circle cx={s.x(0)} cy={s.y(y0)} r={4} fill="var(--link)" />
                <line x1={s.x(0)} y1={s.y(y0)} x2={s.x(0.8)} y2={s.y(y0 + 0.8 * v0)} stroke="var(--success)" strokeWidth={1.8} />
              </>
            )}
          </Plot>
        </div>
      </div>
      <Readout>{`Left: the two roots of the characteristic equation, plotted as points of the complex plane (real part across, imaginary part up); the shaded half is where the real part is negative. Right: the solution with the chosen starting height and slope (the green segment). Real roots give sums of exponentials; a repeated root brings in the factor x; complex roots α ± βi give oscillation at angular frequency β inside an envelope e^(αx). ${settles ? "Both roots have negative real part, so every solution dies away as x grows." : grows ? "A root has positive real part, so almost every solution grows without bound." : "A root sits on the imaginary axis, so solutions neither die away nor blow up."} Hold c fixed and raise b from 0: the roots slide in from the imaginary axis, meet on the real axis when b² = 4c, then split apart along it.`}</Readout>
    </Viz>
  );
}
