"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

/** Hirsch, Smale and Devaney sections 15.5 to 15.7: for f_λ(x) = λx(1 − x) with λ &gt; 4, the points whose first n iterates stay in [0, 1] form 2ⁿ disjoint closed intervals Λ_n, each labelled by the itinerary s₀s₁…s_{n−1} of which of I₀ = left half and I₁ = right half the orbit visits. Their intersection Λ is a Cantor set on which f_λ is conjugate to the shift on sequences of 0s and 1s (proved by Hirsch, Smale and Devaney for λ &gt; 2 + √5, true for all λ &gt; 4). */
export function ItineraryCantor() {
  const [k, setK] = useState(5);
  const [n, setN] = useState(3);
  const lam = 4 + k / 5;
  const f = (x: number) => lam * x * (1 - x);
  const pre = (y: number) => {
    const d = Math.sqrt(Math.max(0, 1 - (4 * y) / lam));
    return [(1 - d) / 2, (1 + d) / 2];
  };
  type Iv = { a: number; b: number; code: string };
  const levels: Iv[][] = [[{ a: 0, b: 1, code: "" }]];
  for (let m = 1; m <= 6; m++) {
    const next: Iv[] = [];
    for (const iv of levels[m - 1]) {
      const [la, ra] = pre(iv.a);
      const [lb, rb] = pre(iv.b);
      next.push({ a: la, b: lb, code: "0" + iv.code }, { a: rb, b: ra, code: "1" + iv.code });
    }
    next.sort((p, q) => p.a - q.a);
    levels.push(next);
  }
  const shown = levels[n];
  const total = shown.reduce((acc, iv) => acc + (iv.b - iv.a), 0);
  const gap = pre(1);
  return (
    <Viz label="Itineraries and a Cantor set">
      <Controls>
        <Stepper label="λ" value={k} min={1} max={20} onChange={setK} format={(v) => fmt(4 + v / 5, 1)} />
        <Stepper label="iterates n" value={n} min={1} max={6} onChange={setN} />
      </Controls>
      <Plot xmin={0} xmax={1} ymin={-0.45} ymax={1.1} width={460} height={460} label={`The graph of ${fmt(lam, 1)}x(1 − x) over the unit square, with the intervals of points whose first ${n} iterates stay in [0, 1].`}>
        {(s) => (
          <>
            <rect x={s.x(0)} y={s.y(1)} width={s.x(1) - s.x(0)} height={s.y(0) - s.y(1)} fill="none" stroke="currentColor" strokeOpacity={0.4} />
            <line x1={s.x(0)} y1={s.y(0)} x2={s.x(1)} y2={s.y(1)} stroke="currentColor" strokeOpacity={0.3} />
            <path d={curve(f, 0, 1, s, 300)} fill="none" stroke="var(--link)" strokeWidth={1.8} />
            <rect x={s.x(gap[0])} y={s.y(1.1)} width={s.x(gap[1]) - s.x(gap[0])} height={s.y(1) - s.y(1.1)} fill="var(--error)" opacity={0.25} />
            {levels.slice(1, n + 1).map((row, m) =>
              row.map((iv, j) => <rect key={`${m}-${j}`} x={s.x(iv.a)} y={s.y(-0.06 - 0.06 * m)} width={Math.max(0.6, s.x(iv.b) - s.x(iv.a))} height={5} fill={m === n - 1 ? "var(--link)" : "currentColor"} opacity={m === n - 1 ? 1 : 0.45} />),
            )}
          </>
        )}
      </Plot>
      <Readout>
        λ = {fmt(lam, 1)}. Points of the shaded middle interval ({fmt(gap[0], 3)}, {fmt(gap[1], 3)}) are mapped above 1 and then off to −∞. The bars below show the sets Λ₁, …, Λ_{n} of points whose first m iterates stay in [0, 1]: Λ_{n} consists of {shown.length} intervals, one for each itinerary of length {n}, with total length {fmt(total, 4)}. In order from left to right their itineraries are {shown.slice(0, 8).map((iv) => iv.code).join(", ")}
        {shown.length > 8 ? ", …" : ""}. As n grows the total length tends to 0, and what is left is a Cantor set.
      </Readout>
    </Viz>
  );
}
