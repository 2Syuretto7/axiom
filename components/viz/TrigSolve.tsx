"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Fn = "sin" | "cos" | "tan";
const F: Record<Fn, (x: number) => number> = { sin: Math.sin, cos: Math.cos, tan: Math.tan };
const L = 2 * Math.PI;

/** The value of x/π as a short fraction when it is one, else a decimal. */
function piName(x: number): string {
  const q = x / Math.PI;
  for (const d of [1, 2, 3, 4, 6]) {
    const n = Math.round(q * d);
    if (Math.abs(q * d - n) < 1e-9) {
      if (n === 0) return "0";
      const top = Math.abs(n) === 1 ? "π" : `${Math.abs(n)}π`;
      return `${n < 0 ? "−" : ""}${top}${d === 1 ? "" : `/${d}`}`;
    }
  }
  return fmt(x, 3);
}

/** A trigonometric graph cut by the line y = c: the principal solution and the whole repeating family. */
export function TrigSolve() {
  const [fn, setFn] = useState<Fn>("sin");
  const [c, setC] = useState(0.5);
  const lim = fn === "tan" ? 3 : 1.5;
  const val = Math.max(-lim, Math.min(lim, c));
  let alpha: number | null = null;
  const sols: number[] = [];
  if (fn === "tan") {
    alpha = Math.atan(val);
    for (let k = -3; k <= 3; k++) sols.push(alpha + k * Math.PI);
  } else if (Math.abs(val) <= 1 + 1e-12) {
    const v = Math.max(-1, Math.min(1, val));
    if (fn === "sin") {
      alpha = Math.asin(v);
      for (let k = -2; k <= 2; k++) sols.push(alpha + k * L, Math.PI - alpha + k * L);
    } else {
      alpha = Math.acos(v);
      for (let k = -2; k <= 2; k++) sols.push(alpha + k * L, -alpha + k * L);
    }
  }
  const shown = Array.from(new Set(sols.filter((x) => x >= -L - 1e-9 && x <= L + 1e-9).map((x) => Math.round(x * 1e9) / 1e9))).sort((a, b) => a - b);
  const family =
    alpha === null
      ? "no solutions"
      : fn === "sin"
        ? `x = ${piName(alpha)} + 2kπ or x = ${piName(Math.PI - alpha)} + 2kπ`
        : fn === "cos"
          ? `x = ±${piName(alpha)} + 2kπ`
          : `x = ${piName(alpha)} + kπ`;
  const inv = fn === "sin" ? "arcsin" : fn === "cos" ? "arccos" : "arctan";
  return (
    <Viz>
      <Controls>
        <Choice
          label="Function"
          value={fn}
          onChange={(v) => {
            setFn(v);
            if (v !== "tan") setC(Math.max(-1.5, Math.min(1.5, c)));
          }}
          options={[
            { value: "sin", label: "sin x" },
            { value: "cos", label: "cos x" },
            { value: "tan", label: "tan x" },
          ]}
        />
        <Stepper label="c" value={val} min={-lim} max={lim} step={0.1} onChange={setC} format={(v) => fmt(v, 2)} />
      </Controls>
      <p className="mono-line">
        {fn} x = {fmt(val, 2)}
      </p>
      <Plot xmin={-6.6} xmax={6.6} ymin={-3.2} ymax={3.2} width={480} height={260} label={`Graph of ${fn} x on [−2π, 2π] and the line y = ${fmt(val, 2)}; ${shown.length} solutions shown.`}>
        {(s) => (
          <>
            {fn === "tan"
              ? [-1.5, -0.5, 0.5, 1.5].map((k) => (
                  <line key={k} x1={s.x(k * Math.PI)} x2={s.x(k * Math.PI)} y1={s.y(-3.2)} y2={s.y(3.2)} stroke="var(--error)" strokeDasharray="4 4" opacity={0.6} />
                ))
              : null}
            <path d={curve(F[fn], -6.6, 6.6, s, 1200, 50, 3)} fill="none" stroke="var(--link)" strokeWidth={2.5} />
            <line x1={s.x(-6.6)} x2={s.x(6.6)} y1={s.y(val)} y2={s.y(val)} stroke="var(--success)" strokeWidth={1.5} />
            {shown.map((x) => (
              <circle key={x} cx={s.x(x)} cy={s.y(val)} r={alpha !== null && Math.abs(x - alpha) < 1e-6 ? 7 : 4.5} fill={alpha !== null && Math.abs(x - alpha) < 1e-6 ? "var(--text)" : "var(--success)"} />
            ))}
          </>
        )}
      </Plot>
      <p className="mono-line">
        principal value {inv}({fmt(val, 2)}) = <span className="hot">{alpha === null ? "undefined" : piName(alpha)}</span>
      </p>
      <p className="mono-line">all solutions: {family}</p>
      <Readout>
        {alpha === null
          ? `The ${fn === "sin" ? "sine" : "cosine"} never goes above 1 or below −1, so the line misses the wave: no solutions at all.`
          : fn === "tan"
            ? `One solution in every period of length π. The large dot is ${inv}(${fmt(val, 2)}), the one between −π/2 and π/2.`
            : shown.length && Math.abs(Math.abs(val) - 1) < 1e-9
              ? `The line just touches the wave at its ${val > 0 ? "crests" : "troughs"}: one solution per period.`
              : `Two solutions in each period of 2π, and the pattern repeats. The large dot is the principal value ${inv}(${fmt(val, 2)}).`}
      </Readout>
    </Viz>
  );
}
