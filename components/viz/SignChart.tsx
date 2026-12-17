"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Rel = "> 0" | "< 0";

export function SignChart({ p: p0 = "-1", q: q0 = "3" }: Record<string, string>) {
  const [p, setP] = useState(Number(p0));
  const [q, setQ] = useState(Number(q0));
  const [lead, setLead] = useState<"1" | "-1">("1");
  const [rel, setRel] = useState<Rel>("< 0");
  const k = Number(lead);
  const lo = Math.min(p, q);
  const hi = Math.max(p, q);
  const f = (x: number) => k * (x - p) * (x - q);
  const want = (v: number) => (rel === "> 0" ? v > 0 : v < 0);
  const regions = [
    { name: `x < ${fmt(lo)}`, at: lo - 1, from: -8, to: lo },
    ...(lo !== hi ? [{ name: `${fmt(lo)} < x < ${fmt(hi)}`, at: (lo + hi) / 2, from: lo, to: hi }] : []),
    { name: `x > ${fmt(hi)}`, at: hi + 1, from: hi, to: 8 },
  ];
  const sign = (v: number) => (v > 0 ? "+" : "−");
  const chosen = regions.filter((r) => want(f(r.at))).map((r) => r.name);
  const br = (n: number) => (n === 0 ? "x" : n > 0 ? `(x − ${fmt(n)})` : `(x + ${fmt(-n)})`);

  return (
    <Viz>
      <Controls>
        <Choice label="Leading sign" value={lead} onChange={setLead} options={[{ value: "1", label: "+" }, { value: "-1", label: "−" }]} />
        <Stepper label="p" value={p} min={-6} max={6} onChange={setP} format={fmt} />
        <Stepper label="q" value={q} min={-6} max={6} onChange={setQ} format={fmt} />
        <Choice<Rel> label="Want" value={rel} onChange={setRel} options={[{ value: "> 0", label: "> 0" }, { value: "< 0", label: "< 0" }]} />
      </Controls>
      <p className="mono-line">
        {k < 0 ? "−" : ""}{br(p)}{br(q)} {rel}
      </p>
      <Plot xmin={-8} xmax={8} ymin={-10} ymax={10} width={460} height={300} label={`Graph of y = ${k < 0 ? "−" : ""}(x − ${p})(x − ${q}), with the part where y ${rel} marked on the axis`}>
        {(s) => (
          <>
            {regions
              .filter((r) => want(f(r.at)))
              .map((r) => (
                <line key={r.name} x1={s.x(r.from)} x2={s.x(r.to)} y1={s.y(0)} y2={s.y(0)} stroke="var(--success)" strokeWidth={8} opacity={0.6} />
              ))}
            <path d={curve(f, -8, 8, s)} fill="none" stroke="var(--link)" strokeWidth={2} />
            <circle cx={s.x(p)} cy={s.y(0)} r={5} fill="var(--canvas)" stroke="currentColor" strokeWidth={2} />
            <circle cx={s.x(q)} cy={s.y(0)} r={5} fill="var(--canvas)" stroke="currentColor" strokeWidth={2} />
          </>
        )}
      </Plot>
      <table className="viz-table">
        <thead>
          <tr>
            <th>Region</th>
            <th>{br(lo)}</th>
            <th>{br(hi)}</th>
            <th>product</th>
          </tr>
        </thead>
        <tbody>
          {regions.map((r) => (
            <tr key={r.name} className={want(f(r.at)) ? "now" : undefined}>
              <td>{r.name}</td>
              <td className="num">{sign(r.at - lo)}</td>
              <td className="num">{sign(r.at - hi)}</td>
              <td className={`num ${want(f(r.at)) ? "hot" : ""}`}>{sign(f(r.at))}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        {chosen.length ? `The expression is ${rel} exactly when ${chosen.join(" or ")}.` : `The expression is never ${rel}.`} Between the roots it cannot change sign, because it could only do so by passing through zero, and its only zeros are the roots.
      </Readout>
    </Viz>
  );
}
