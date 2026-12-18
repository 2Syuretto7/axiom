"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

const NUMS = {
  sqrt2: { name: "√2", v: Math.SQRT2 },
  pi: { name: "π − 2", v: Math.PI - 2 },
  e: { name: "e − 2", v: Math.E - 2 },
  third: { name: "1/3", v: 1 / 3 },
} as const;
type Key = keyof typeof NUMS;

/** Rationals r < x and s < y with k decimal places: r + s fills out the rationals below x + y, which forces f(x + y) = f(x) + f(y). */
export function SumOfCuts() {
  const [a, setA] = useState<Key>("sqrt2");
  const [b, setB] = useState<Key>("pi");
  const [k, setK] = useState(1);
  const x = NUMS[a].v;
  const y = NUMS[b].v;
  const h = Math.pow(10, -k);
  const down = (t: number) => {
    const r = Math.floor(t / h) * h;
    return Math.abs(r - t) < 1e-12 ? r - h : r;
  };
  const r = down(x);
  const s = down(y);
  const rows: [string, number, number, number][] = [
    [NUMS[a].name, x, r, 0.78],
    [NUMS[b].name, y, s, 0.5],
    ["sum", x + y, r + s, 0.22],
  ];
  return (
    <Viz label="Adding two real numbers through rationals below them">
      <Controls>
        <Choice<Key> label="x" value={a} onChange={setA} options={(Object.keys(NUMS) as Key[]).map((q) => ({ value: q, label: NUMS[q].name }))} />
        <Choice<Key> label="y" value={b} onChange={setB} options={(Object.keys(NUMS) as Key[]).map((q) => ({ value: q, label: NUMS[q].name }))} />
        <Stepper label="decimal places k" value={k} min={0} max={6} onChange={setK} />
      </Controls>
      <Plot xmin={0} xmax={3.4} ymin={0} ymax={1} height={220} label={`The numbers ${NUMS[a].name}, ${NUMS[b].name} and their sum, each with the largest ${k}-place decimal below it.`}>
        {(sc) => (
          <>
            {rows.map(([, t, lo, yy], i) => (
              <g key={i}>
                <line x1={sc.x(0)} y1={sc.y(yy)} x2={sc.x(3.4)} y2={sc.y(yy)} stroke="currentColor" opacity={0.25} />
                <line x1={sc.x(0)} y1={sc.y(yy)} x2={sc.x(lo)} y2={sc.y(yy)} stroke="var(--link)" strokeWidth={5} opacity={0.6} />
                <circle cx={sc.x(t)} cy={sc.y(yy)} r={5} fill="var(--success)" />
                <circle cx={sc.x(lo)} cy={sc.y(yy)} r={4} fill="var(--link)" />
              </g>
            ))}
          </>
        )}
      </Plot>
      <table className="viz-table">
        <thead>
          <tr>
            <th></th>
            <th>number</th>
            <th>largest {k}-place decimal below it</th>
            <th>shortfall</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, t, lo], i) => (
            <tr key={i} className={i === 2 ? "hot" : undefined}>
              <td>{name}</td>
              <td>{fmt(t, 7)}</td>
              <td>{i === 2 ? `r + s = ${fmt(lo, k)}` : fmt(lo, k)}</td>
              <td>{fmt(t - lo, 7)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        {`Each r < x and s < y gives a rational r + s < x + y, and the shortfall of r + s is under 2·10^(−${k}) = ${fmt(2 * h, 7)}. So any rational t below x + y is beaten by some r + s once k is large enough, and then t = r' + s' with r' < x, s' < y. An order-preserving map that respects + on the rationals has no room to send x + y anywhere except f(x) + f(y).`}
      </Readout>
    </Viz>
  );
}
