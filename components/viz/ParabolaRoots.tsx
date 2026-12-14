"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

const bracket = (p: number) => (p === 0 ? "x" : p > 0 ? `(x − ${fmt(p)})` : `(x + ${fmt(-p)})`);
const term = (n: number, unit: string) => (n === 0 ? "" : `${n < 0 ? " − " : " + "}${Math.abs(n) === 1 && unit ? "" : fmt(Math.abs(n))}${unit}`);

export function ParabolaRoots({ p: p0 = "-1", q: q0 = "3" }: Record<string, string>) {
  const [p, setP] = useState(Number(p0));
  const [q, setQ] = useState(Number(q0));
  const [x, setX] = useState(0);
  const f = (t: number) => (t - p) * (t - q);
  const b = -(p + q);
  const c = p * q;
  const fx = f(x);
  return (
    <Viz>
      <Controls>
        <Stepper label="p" value={p} min={-6} max={6} onChange={setP} format={fmt} />
        <Stepper label="q" value={q} min={-6} max={6} onChange={setQ} format={fmt} />
        <Stepper label="Try x" value={x} min={-8} max={8} onChange={setX} format={fmt} />
      </Controls>
      <p className="mono-line">
        y = {p === q ? `${bracket(p)}²` : `${bracket(p)}${bracket(q)}`} = x²{term(b, "x")}{term(c, "")}
      </p>
      <Plot xmin={-8} xmax={8} ymin={-12} ymax={12} width={460} height={340} label={`Parabola crossing the x-axis at ${fmt(p)} and ${fmt(q)}`}>
        {(s) => (
          <>
            <path d={curve(f, -8, 8, s)} fill="none" stroke="var(--link)" strokeWidth={2} />
            <circle cx={s.x(p)} cy={s.y(0)} r={5} fill="var(--success)" />
            <circle cx={s.x(q)} cy={s.y(0)} r={5} fill="var(--success)" />
            {Math.abs(fx) <= 12 ? <circle cx={s.x(x)} cy={s.y(fx)} r={5} fill="var(--text)" /> : null}
            <line x1={s.x(x)} x2={s.x(x)} y1={s.y(0)} y2={s.y(Math.max(-12, Math.min(12, fx)))} stroke="currentColor" strokeDasharray="3 3" opacity={0.6} />
          </>
        )}
      </Plot>
      <p className="mono-line">
        ({fmt(x)} − {p < 0 ? `(${fmt(p)})` : fmt(p)}) × ({fmt(x)} − {q < 0 ? `(${fmt(q)})` : fmt(q)}) = {fmt(x - p)} × {fmt(x - q)} = <span className="hot">{fmt(fx)}</span>
      </p>
      <Readout>
        {fx === 0
          ? `At x = ${fmt(x)} one of the two factors is zero, so the product is zero and the curve meets the axis.`
          : `At x = ${fmt(x)} neither factor is zero, so neither is the product. The curve meets the x-axis only at x = ${fmt(p)}${p === q ? " (a repeated root)" : ` and x = ${fmt(q)}`}.`}
      </Readout>
    </Viz>
  );
}
