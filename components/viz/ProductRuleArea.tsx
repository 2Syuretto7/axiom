"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

type Key = "sq" | "mixed";
const PAIRS: Record<Key, { name: string; f: (x: number) => number; g: (x: number) => number; fd: (x: number) => number; gd: (x: number) => number }> = {
  sq: { name: "f(x) = x, g(x) = x (area x²)", f: (x) => x, g: (x) => x, fd: () => 1, gd: () => 1 },
  mixed: { name: "f(x) = 1 + x, g(x) = 1 + x²/4", f: (x) => 1 + x, g: (x) => 1 + (x * x) / 4, fd: () => 1, gd: (x) => x / 2 },
};
const HS = [1, 0.5, 0.25, 0.1, 0.05, 0.01];

/** The product f·g as a rectangle: a small change in x adds two strips and a tiny corner. */
export function ProductRuleArea() {
  const [key, setKey] = useState<Key>("mixed");
  const [xi, setXi] = useState(4);
  const [hi, setHi] = useState(0);
  const P = PAIRS[key];
  const x = xi / 4;
  const h = HS[hi];
  const f = P.f(x);
  const g = P.g(x);
  const df = P.f(x + h) - f;
  const dg = P.g(x + h) - g;
  const W = 400;
  const H = 300;
  const maxF = P.f(2 + 1);
  const maxG = P.g(2 + 1);
  const k = Math.min((W - 40) / maxF, (H - 40) / maxG);
  const X = (v: number) => 20 + v * k;
  const Y = (v: number) => H - 20 - v * k;
  const stripA = df * g;
  const stripB = f * dg;
  const corner = df * dg;
  return (
    <Viz label="the product rule as area">
      <Controls>
        <Choice label="Factors" value={key} onChange={setKey} options={(Object.keys(PAIRS) as Key[]).map((k2) => ({ value: k2, label: PAIRS[k2].name }))} />
      </Controls>
      <Controls>
        <Stepper label="x" value={xi} min={2} max={8} onChange={setXi} format={(n) => fmt(n / 4, 2)} />
        <Stepper label="h" value={hi} min={0} max={HS.length - 1} onChange={setHi} format={(n) => String(HS[n])} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`A rectangle of sides f = ${fmt(f, 3)} and g = ${fmt(g, 3)}, enlarged by ${fmt(df, 3)} and ${fmt(dg, 3)}.`} style={{ width: "100%", maxWidth: W }}>
        <rect x={X(0)} y={Y(g)} width={f * k} height={g * k} fill="currentColor" opacity={0.1} stroke="currentColor" />
        <rect x={X(f)} y={Y(g)} width={df * k} height={g * k} fill="var(--link)" opacity={0.35} />
        <rect x={X(0)} y={Y(g + dg)} width={f * k} height={dg * k} fill="var(--success)" opacity={0.35} />
        <rect x={X(f)} y={Y(g + dg)} width={df * k} height={dg * k} fill="var(--error)" opacity={0.6} />
        <text x={X(f / 2)} y={Y(g / 2)} fontSize={13} textAnchor="middle" fill="currentColor">f·g = {fmt(f * g, 3)}</text>
        <text x={X(f / 2)} y={Y(0) + 16} fontSize={12} textAnchor="middle" fill="currentColor" opacity={0.7}>f = {fmt(f, 3)}</text>
        <text x={X(0) - 4} y={Y(g / 2)} fontSize={12} textAnchor="end" fill="currentColor" opacity={0.7} transform={`rotate(-90 ${X(0) - 8} ${Y(g / 2)})`}>g = {fmt(g, 3)}</text>
      </svg>
      <table className="viz-table">
          <thead>
            <tr><th>piece</th><th>area</th><th>area ÷ h</th><th>as h → 0</th></tr>
          </thead>
          <tbody>
            <tr><td>blue strip, Δf · g</td><td>{fmt(stripA, 5)}</td><td>{fmt(stripA / h, 5)}</td><td>f′g = {fmt(P.fd(x) * g, 4)}</td></tr>
            <tr><td>green strip, f · Δg</td><td>{fmt(stripB, 5)}</td><td>{fmt(stripB / h, 5)}</td><td>fg′ = {fmt(f * P.gd(x), 4)}</td></tr>
            <tr><td>red corner, Δf · Δg</td><td>{fmt(corner, 6)}</td><td>{fmt(corner / h, 6)}</td><td>0</td></tr>
          </tbody>
      </table>
      <Readout>
        {`Total change in area divided by h: ${fmt((stripA + stripB + corner) / h, 5)}. As h shrinks, the two strips give f′g + fg′ = ${fmt(P.fd(x) * g + f * P.gd(x), 4)}, and the corner, ${fmt(corner / h, 6)}, vanishes: it is small in both directions at once.`}
      </Readout>
    </Viz>
  );
}
