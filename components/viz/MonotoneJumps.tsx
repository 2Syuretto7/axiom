"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "harmonic" | "rationals";
type Jump = { p: number; size: number; label: string };

// Rationals in (0, 1) listed by denominator: 1/2, 1/3, 2/3, 1/4, 3/4, 1/5, ...
function rationals(count: number): Jump[] {
  const out: Jump[] = [];
  for (let q = 2; out.length < count; q++) {
    for (let p = 1; p < q && out.length < count; p++) {
      let a = p;
      let b = q;
      while (b) [a, b] = [b, a % b];
      if (a === 1) out.push({ p: p / q, size: 2 ** -(out.length + 1), label: `${p}/${q}` });
    }
  }
  return out;
}

const CASES: Record<Key, { name: string; jumps: Jump[]; note: string }> = {
  harmonic: {
    name: "jumps of size 1/2ⁿ at x = 1/(n + 1)",
    jumps: Array.from({ length: 14 }, (_, i) => ({ p: 1 / (i + 2), size: 2 ** -(i + 1), label: `1/${i + 2}` })),
    note: "The jumps pile up towards 0, where f is nevertheless continuous: the jumps near 0 are tiny.",
  },
  rationals: {
    name: "a jump of size 1/2ⁿ at the nth rational",
    jumps: rationals(40),
    note: "Every rational in (0, 1) carries a jump, so f is discontinuous on a dense set, yet continuous at every irrational. The picture shows the first 40.",
  },
};

/** Bartle and Sherbert Theorem 5.6.4: a monotone function has at most countably many discontinuities, because only finitely many jumps can exceed any given size. */
export function MonotoneJumps() {
  const [key, setKey] = useState<Key>("harmonic");
  const [k, setK] = useState(3);
  const C = CASES[key];
  const eps = 2 ** -k;
  const f = (x: number) => x / 2 + C.jumps.filter((j) => j.p < x).reduce((t, j) => t + j.size, 0);
  const total = f(1) - f(0);
  const big = C.jumps.filter((j) => j.size >= eps - 1e-12);
  // Draw f as horizontal-ish segments between consecutive jump points.
  const pts = [0, ...C.jumps.map((j) => j.p).sort((a, b) => a - b), 1];
  return (
    <Viz label="the jumps of an increasing function">
      <Controls>
        <Choice label="Example" value={key} onChange={setKey} options={(Object.keys(CASES) as Key[]).map((c) => ({ value: c, label: CASES[c].name }))} />
        <Stepper label="ε = 1/2^k, k" value={k} min={1} max={8} onChange={setK} />
      </Controls>
      <p className="mono-line">
        jumps of size ≥ {fmt(eps, 4)}: {big.length} · bound (f(1) − f(0)) / ε = {fmt(total / eps, 3)} ·{" "}
        <span className="hot">{big.length} ≤ {fmt(total / eps, 3)}</span>
      </p>
      <Plot xmin={-0.05} xmax={1.05} ymin={-0.1} ymax={1.6} width={520} height={300} label={`An increasing function on [0, 1] with ${C.name}; jumps of size at least ${fmt(eps, 4)} are highlighted.`}>
        {(s) => (
          <>
            {pts.slice(0, -1).map((a, i) => {
              const b = pts[i + 1];
              const ya = f(a + 1e-9);
              const yb = f(b - 1e-9);
              return <line key={i} x1={s.x(a)} x2={s.x(b)} y1={s.y(ya)} y2={s.y(yb)} stroke="var(--link)" strokeWidth={1.8} />;
            })}
            {C.jumps.map((j, i) => {
              const lo = f(j.p - 1e-9);
              const hi = lo + j.size;
              const hot = j.size >= eps - 1e-12;
              return (
                <g key={i}>
                  <line x1={s.x(j.p)} x2={s.x(j.p)} y1={s.y(lo)} y2={s.y(hi)} stroke={hot ? "var(--error)" : "var(--link)"} strokeWidth={hot ? 2.4 : 1} strokeDasharray={hot ? undefined : "2 2"} opacity={hot ? 1 : 0.5} />
                  <circle cx={s.x(j.p)} cy={s.y(lo + j.size / 2)} r={hot ? 3 : 1.8} fill={hot ? "var(--error)" : "var(--link)"} />
                </g>
              );
            })}
          </>
        )}
      </Plot>
      <Readout>
        {`Here f(x) = x/2 plus the sum of the jumps at points left of x, and f(c) is placed halfway up each jump (any value between the one-sided limits would do). The jumps all fit inside the total rise f(1) − f(0) = ${fmt(total, 4)}, so at most (f(1) − f(0))/ε of them can have size ε or more: finitely many for each ε. Every jump has size at least 1/2^k for some k, so the discontinuities form a countable union of finite sets. Red marks the jumps of size at least ${fmt(eps, 4)}${big.length ? `, at ${big.slice(0, 6).map((j) => j.label).join(", ")}${big.length > 6 ? ", ..." : ""}` : ""}. ${C.note}`}
      </Readout>
    </Viz>
  );
}
