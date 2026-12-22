"use client";

import { useState } from "react";
import { Act, tint } from "./gparts";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { deg, mul, red, show } from "./gfp";

const TRY: { label: string; n: number; p: number[]; q: number[] }[] = [
  { label: "(2x + 1)² over ℤ/4", n: 4, p: [1, 2, 0], q: [1, 2, 0] },
  { label: "(2x + 1)(3x + 1) over ℤ/6", n: 6, p: [1, 2, 0], q: [1, 3, 0] },
  { label: "the same over ℤ/7", n: 7, p: [1, 2, 0], q: [1, 3, 0] },
];

/** Dummit and Foote 7.2, Proposition 4: degrees add when the coefficients form an integral domain. */
export function DegreeDrop() {
  const [n, setN] = useState(6);
  const [p, setP] = useState([1, 2, 0]);
  const [q, setQ] = useState([1, 3, 0]);
  const [f, g] = [red(p, n), red(q, n)];
  const h = mul(f, g, n);
  const lead = f.length && g.length ? f[f.length - 1] * g[g.length - 1] : 0;
  const poly = (c: number[], set: (c: number[]) => void, name: string) => (
    <div className="gp-row">
      <p className="gp-label">
        {name} = {show(red(c, n))}
      </p>
      <Controls>
        {[2, 1, 0].map((i) => (
          <Stepper key={i} label={["1", "x", "x²"][i]} value={c[i] % n} min={0} max={n - 1} onChange={(v) => set(c.map((x, j) => (j === i ? v : x)))} />
        ))}
      </Controls>
    </div>
  );
  return (
    <Viz label="when do degrees add?">
      <div className="gp-chips">
        {TRY.map((t) => (
          <Act key={t.label} onClick={() => {
            setN(t.n);
            setP(t.p);
            setQ(t.q);
          }}>
            {t.label}
          </Act>
        ))}
      </div>
      <Controls>
        <Stepper label="modulus" value={n} min={2} max={12} onChange={setN} />
      </Controls>
      {poly(p, setP, "p")}
      {poly(q, setQ, "q")}
      <table className="gp-table" style={{ margin: "8px auto" }}>
        <tbody>
          {[2, 1, 0].map((i) => (
            <tr key={i}>
              {[2, 1, 0].map((j) => {
                const [raw, v] = [(p[i] % n) * (q[j] % n), ((p[i] % n) * (q[j] % n)) % n];
                return (
                  <td key={j} className={raw && !v ? "gp-bad" : undefined} style={{ background: v ? tint(i + j, 5, 0.3) : undefined, padding: "6px 12px" }}>
                    {v || "0"}
                    {v ? ["", "x", "x²", "x³", "x⁴"][i + j] : ""}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        pq = {show(h)}. {!f.length || !g.length ? "One factor is 0." : deg(h) === deg(f) + deg(g) ? `Degrees add: ${deg(f)} + ${deg(g)} = ${deg(h)}. The leading coefficients multiply to ${lead % n}, not 0.` : `Degrees do not add: ${deg(f)} + ${deg(g)} = ${deg(f) + deg(g)}, but pq ${h.length ? `has degree ${deg(h)}` : "is 0"}. The leading coefficients ${f[f.length - 1]} and ${g[g.length - 1]} multiply to ${lead} ≡ 0 mod ${n}.`} {h.length === 1 && h[0] === 1 && deg(f) > 0 ? "And pq = 1, so p is a unit of positive degree." : ""} {[2, 3, 5, 7, 11].includes(n) ? `ℤ/${n} is a field, so no choice of p and q can make the degree drop.` : `ℤ/${n} has zero divisors. The outlined cells are where two non-zero coefficients multiply to 0.`}
      </Readout>
    </Viz>
  );
}
