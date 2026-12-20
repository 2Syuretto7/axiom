"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "closed" | "halfopen" | "unbounded" | "wiggle";
type Case = {
  name: string;
  f: (x: number) => number;
  a: number;
  b: number;
  openA: boolean;
  openB: boolean;
  sup: number | null;
  // a point xₙ with f(xₙ) > sup − 1/n, or f(xₙ) > n when f is unbounded
  chase: (n: number) => number;
  ymin: number;
  ymax: number;
  note: string;
};
const CASES: Record<Key, Case> = {
  closed: {
    name: "f(x) = x(2 − x) on [0, 2]",
    f: (x) => x * (2 - x),
    a: 0,
    b: 2,
    openA: false,
    openB: false,
    sup: 1,
    chase: (n) => 1 - 0.9 / Math.sqrt(n),
    ymin: -0.3,
    ymax: 1.4,
    note: "The domain is compact, so the points xₙ have a convergent subsequence whose limit stays in [0, 2]; by continuity f of that limit equals the supremum. The maximum 1 is attained at x = 1.",
  },
  halfopen: {
    name: "f(x) = x on [0, 1)",
    f: (x) => x,
    a: 0,
    b: 1,
    openA: false,
    openB: true,
    sup: 1,
    chase: (n) => 1 - 1 / (2 * n),
    ymin: -0.2,
    ymax: 1.3,
    note: "The points xₙ = 1 − 1/(2n) push f above 1 − 1/n, but they converge to 1, which is not in the domain. The supremum 1 is never attained: the domain is not closed.",
  },
  unbounded: {
    name: "f(x) = 1/x on (0, 1]",
    f: (x) => 1 / x,
    a: 0,
    b: 1,
    openA: true,
    openB: false,
    sup: null,
    chase: (n) => 1 / (n + 1),
    ymin: 0,
    ymax: 22,
    note: "Here f(xₙ) = n + 1 > n, so f is unbounded. The points xₙ converge to 0, outside the domain. A continuous function on a set that is not closed can be unbounded.",
  },
  wiggle: {
    name: "f(x) = x sin(1/x) on [0.05, 1]",
    f: (x) => x * Math.sin(1 / x),
    a: 0.05,
    b: 1,
    openA: false,
    openB: false,
    sup: 0.8415,
    chase: (n) => 1 - 0.5 / n,
    ymin: -0.4,
    ymax: 1,
    note: "However much the graph oscillates, the domain is closed and bounded, so the supremum is attained; here at the endpoint x = 1, where f(1) = sin 1 ≈ 0.8415.",
  },
};

/** Abbott Theorem 4.4.2: a continuous function on a compact set attains its supremum. The points xₙ chase the supremum; compactness keeps their limit in the domain. */
export function ExtremeValue() {
  const [key, setKey] = useState<Key>("closed");
  const [n, setN] = useState(3);
  const C = CASES[key];
  const xn = C.chase(n);
  const fx = C.f(xn);
  const target = C.sup === null ? n : C.sup - 1 / n;
  const clip = (v: number) => Math.max(C.ymin, Math.min(C.ymax, v));
  const xmin = Math.min(0, C.a) - 0.2;
  const xmax = C.b + 0.3;
  const lo = C.openA ? C.a + 1e-3 : C.a;
  return (
    <Viz label="the extreme value theorem">
      <Controls>
        <Choice label="Function" value={key} onChange={(k) => { setKey(k); setN(3); }} options={(Object.keys(CASES) as Key[]).map((k) => ({ value: k, label: CASES[k].name }))} />
        <Stepper label="n" value={n} min={1} max={20} onChange={setN} />
      </Controls>
      <p className="mono-line">
        x<sub>{n}</sub> = {fmt(xn, 4)} · f(x<sub>{n}</sub>) = {fmt(fx, 4)} &gt; {fmt(target, 4)} ·{" "}
        <span className="hot">{C.sup === null ? "sup f = ∞" : `sup f = ${fmt(C.sup, 4)}`}</span>
      </p>
      <Plot xmin={xmin} xmax={xmax} ymin={C.ymin} ymax={C.ymax} width={520} height={290} label={`The graph of ${C.name}, with the point x${n} chasing the supremum.`}>
        {(s) => (
          <>
            <path d={curve(C.f, lo, C.b, s, 600, 1e3)} fill="none" stroke="var(--link)" strokeWidth={2} />
            {C.sup !== null && <line x1={s.x(xmin)} x2={s.x(xmax)} y1={s.y(C.sup)} y2={s.y(C.sup)} stroke="var(--success)" strokeDasharray="5 4" />}
            <line x1={s.x(xmin)} x2={s.x(xmax)} y1={s.y(clip(target))} y2={s.y(clip(target))} stroke="var(--error)" strokeDasharray="2 4" opacity={0.7} />
            {!C.openA && <circle cx={s.x(C.a)} cy={s.y(clip(C.f(C.a)))} r={4.5} fill="var(--link)" />}
            <circle cx={s.x(C.b)} cy={s.y(clip(C.f(C.b)))} r={4.5} fill={C.openB ? "var(--canvas)" : "var(--link)"} stroke="var(--link)" strokeWidth={1.5} />
            <line x1={s.x(xn)} x2={s.x(xn)} y1={s.y(C.ymin)} y2={s.y(clip(fx))} stroke="var(--error)" strokeWidth={1} opacity={0.6} />
            <circle cx={s.x(xn)} cy={s.y(clip(fx))} r={4} fill="var(--error)" />
          </>
        )}
      </Plot>
      <Readout>
        {`The red dot is a point xₙ with ${C.sup === null ? "f(xₙ) > n" : "f(xₙ) > sup f − 1/n"} (the dotted red line). The proof of the extreme value theorem takes such a sequence, extracts a convergent subsequence, and uses continuity at its limit. An open circle marks an endpoint missing from the domain, and on (0, 1] the graph runs off the top of the picture. ${C.note}`}
      </Readout>
    </Viz>
  );
}
