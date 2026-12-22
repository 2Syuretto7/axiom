"use client";

import { useState } from "react";
import { add, mul, rem, show, type P } from "./gfp";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { sup } from "./poly";

// A primitive polynomial for each field: x generates the multiplicative group.
const FIELDS: Record<string, { p: number; f: P; label: string }> = {
  f8: { p: 2, f: [1, 1, 0, 1], label: "8 elements" },
  f16: { p: 2, f: [1, 1, 0, 0, 1], label: "16 elements" },
  f64: { p: 2, f: [1, 1, 0, 0, 0, 0, 1], label: "64 elements" },
  f9: { p: 3, f: [2, 1, 1], label: "9 elements" },
  f27: { p: 3, f: [1, 2, 0, 1], label: "27 elements" },
  f25: { p: 5, f: [2, 1, 1], label: "25 elements" },
};

/** Dummit and Foote 14.3: the non-zero elements of a finite field as powers of a generator g on a circle. Frobenius multiplies the exponent by p, and an orbit is the set of roots of one irreducible polynomial. */
export function FrobeniusOrbits({ start = "f16" }: Record<string, string>) {
  const [k, setK] = useState(start in FIELDS ? start : "f16");
  const [e, setE] = useState(1);
  const { p, f } = FIELDS[k];
  const n = f.length - 1;
  const q = p ** n;
  const m = q - 1;
  const pow: P[] = [[1]];
  for (let i = 1; i < m; i++) pow.push(rem(mul(pow[i - 1], [0, 1], p), f, p));
  const orbit = [e % m];
  for (let i = ((e % m) * p) % m; i !== orbit[0]; i = (i * p) % m) orbit.push(i);
  // The product of (T − g^j) over the orbit has coefficients in the field; they turn out to be constants.
  let poly: P[] = [[1]];
  for (const j of orbit) {
    const minus = pow[j].map((c) => (p - c) % p);
    const out: P[] = Array.from({ length: poly.length + 1 }, () => []);
    poly.forEach((c, i) => {
      out[i + 1] = add(out[i + 1], c, p);
      out[i] = add(out[i], rem(mul(c, minus, p), f, p), p);
    });
    poly = out;
  }
  const min = poly.map((c) => c[0] ?? 0);
  const R = 150;
  const at = (j: number, r = R) =>
    [200 + r * Math.cos((2 * Math.PI * j) / m - Math.PI / 2), 185 + r * Math.sin((2 * Math.PI * j) / m - Math.PI / 2)].map((v) => Math.round(v * 100) / 100);
  const seen = new Set<number>();
  const sizes: Record<number, number> = {};
  for (let j = 0; j < m; j++) {
    if (seen.has(j)) continue;
    let s = 0;
    for (let i = j; !seen.has(i); i = (i * p) % m) {
      seen.add(i);
      s++;
    }
    sizes[s] = (sizes[s] ?? 0) + 1;
  }
  return (
    <Viz label="Frobenius orbits">
      <Controls>
        <Choice<string>
          label="Field"
          value={k}
          onChange={(v) => {
            setK(v);
            setE(1);
          }}
          options={Object.keys(FIELDS).map((value) => ({ value, label: FIELDS[value].label }))}
        />
      </Controls>
      <Controls>
        <Stepper label="element g to the power" value={e % m} min={0} max={m - 1} onChange={setE} />
      </Controls>
      <svg viewBox="0 0 400 370" role="img" aria-label="powers of a generator on a circle, with one Frobenius orbit" style={{ width: "100%", maxWidth: 400, display: "block", margin: "0 auto" }}>
        <defs>
          <marker id="fo-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0 0 L10 5 L0 10 z" fill="var(--error)" />
          </marker>
        </defs>
        <circle cx={200} cy={185} r={R} fill="none" stroke="currentColor" opacity={0.2} />
        {orbit.length > 1
          ? orbit.map((j, i) => {
              const [x0, y0] = at(j);
              const [x1, y1] = at(orbit[(i + 1) % orbit.length]);
              const [mx, my] = [(x0 + x1) / 2 + (200 - (x0 + x1) / 2) * 0.35 + (y1 - y0) * 0.08, (y0 + y1) / 2 + (185 - (y0 + y1) / 2) * 0.35 - (x1 - x0) * 0.08];
              const L = Math.hypot(x1 - mx, y1 - my) || 1;
              const [ex, ey] = [x1 - (8 * (x1 - mx)) / L, y1 - (8 * (y1 - my)) / L];
              return <path key={j} d={`M${x0} ${y0} Q${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`} fill="none" stroke="var(--error)" strokeWidth={2} markerEnd="url(#fo-head)" />;
            })
          : null}
        {Array.from({ length: m }, (_, j) => {
          const [x, y] = at(j);
          const [tx, ty] = at(j, R + 18);
          const on = orbit.includes(j);
          return (
            <g key={j} onClick={() => setE(j)} style={{ cursor: "pointer" }}>
              <circle cx={x} cy={y} r={on ? 6 : 4} fill={on ? "var(--error)" : "currentColor"} opacity={on ? 1 : 0.6} />
              {m <= 30 || on || j % 7 === 0 ? (
                <text x={tx} y={ty + 4} fontSize={11} textAnchor="middle" fill={on ? "var(--error)" : "currentColor"} opacity={on ? 1 : 0.6}>
                  {j}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
      <p className="mono-line" style={{ textAlign: "center" }}>
        g{sup(e % m)} = {show(pow[e % m], "g")} · minimal polynomial over F{"₀₁₂₃₄₅"[p]}: {show(min)}
      </p>
      <Readout>
        Frobenius multiplies the exponent by {p}, modulo {m}. This orbit has {orbit.length} element{orbit.length === 1 ? "" : "s"}, the roots of one irreducible polynomial of degree {orbit.length}. All orbits of non-zero elements:{" "}
        {Object.entries(sizes)
          .map(([s, c]) => `${c} of size ${s}`)
          .join(", ")}
        . Every size divides {n}.
      </Readout>
    </Viz>
  );
}
