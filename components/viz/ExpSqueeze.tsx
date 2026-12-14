"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type X = "sqrt2" | "pi" | "sqrt3";
const XS: Record<X, { name: string; v: number }> = {
  sqrt2: { name: "√2", v: Math.SQRT2 },
  pi: { name: "π", v: Math.PI },
  sqrt3: { name: "√3", v: Math.sqrt(3) },
};

const trunc = (v: number, n: number) => Math.floor(v * 10 ** n + 1e-9) / 10 ** n;
const dec = (v: number, n: number) => v.toFixed(n);

/** a^x for irrational x, trapped between rational powers a^r ≤ a^x ≤ a^s that close in as r and s gain digits. */
export function ExpSqueeze() {
  const [x, setX] = useState<X>("sqrt2");
  const [a, setA] = useState(2);
  const [n, setN] = useState(2);
  const v = XS[x].v;
  const rows = Array.from({ length: n + 1 }, (_, k) => {
    const r = trunc(v, k);
    const s = r + 10 ** -k;
    return { k, r, s, lo: a ** r, hi: a ** s };
  });
  const last = rows[n];
  const W = 460;
  const pad = 84;
  const rowH = 44;
  const H = 16 + rows.length * rowH;
  const exact = a ** v;
  return (
    <Viz>
      <Controls>
        <Choice label="Exponent x" value={x} onChange={setX} options={(Object.keys(XS) as X[]).map((k) => ({ value: k, label: `x = ${XS[k].name}` }))} />
      </Controls>
      <Controls>
        <Stepper label="Base a" value={a} min={1.5} max={5} step={0.5} onChange={setA} format={(t) => String(t)} />
        <Stepper label="Decimal places" value={n} min={0} max={6} onChange={setN} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Nested intervals for ${a} to the power ${XS[x].name}, each row magnified to fill the width. With ${n} decimal places, ${a}^${dec(last.r, n)} ≤ ${a}^${XS[x].name} ≤ ${a}^${dec(last.s, n)}.`} style={{ width: "100%", maxWidth: W }}>
        {rows.map((row, i) => {
          // Each row is drawn at its own magnification: its interval fills the width, and the next row's interval is marked inside it.
          const y = 24 + i * rowH;
          const X = (t: number) => pad + ((t - row.lo) / (row.hi - row.lo)) * (W - 2 * pad);
          const next = rows[i + 1];
          return (
            <g key={row.k}>
              <line x1={pad} x2={W - pad} y1={y} y2={y} stroke="currentColor" strokeWidth={4} opacity={0.3} />
              {next ? <line x1={X(next.lo)} x2={X(next.hi)} y1={y} y2={y} stroke="var(--link)" strokeWidth={6} /> : <line x1={X(exact)} x2={X(exact)} y1={y - 9} y2={y + 9} stroke="var(--success)" strokeWidth={2} />}
              <text x={pad - 6} y={y + 4} fontSize={12} textAnchor="end" fill="currentColor" opacity={0.75}>
                {row.lo.toFixed(Math.min(row.k + 2, 7))}
              </text>
              <text x={W - pad + 6} y={y + 4} fontSize={12} textAnchor="start" fill="currentColor" opacity={0.75}>
                {row.hi.toFixed(Math.min(row.k + 2, 7))}
              </text>
              <text x={W / 2} y={y + 21} fontSize={11} textAnchor="middle" fill="currentColor" opacity={0.55}>
                {`exponent between ${dec(row.r, row.k)} and ${dec(row.s, row.k)}`}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="mono-line">
        {a}<sup>{dec(last.r, n)}</sup> ≤ {a}<sup>{XS[x].name}</sup> ≤ {a}<sup>{dec(last.s, n)}</sup>
      </p>
      <p className="mono-line">
        {last.lo.toFixed(Math.min(n + 3, 9))} ≤ <span className="hot">
          {a}
          <sup>{XS[x].name}</sup>
        </span> ≤ {last.hi.toFixed(Math.min(n + 3, 9))}
      </p>
      <p className="mono-line">width of the trap: {(last.hi - last.lo).toPrecision(3)}</p>
      <Readout>
        Each row takes one more decimal place of {XS[x].name} and is magnified to fill the width; the blue piece is where the next row lies. The traps shrink about tenfold at each step, closing in on one number, {a} to the power {XS[x].name} ≈ {exact.toFixed(6)}, marked in green on the last row.
      </Readout>
    </Viz>
  );
}
