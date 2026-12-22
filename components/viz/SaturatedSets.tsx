"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

const GLUES = {
  ends: { label: "[0, 1], ends glued", say: "" },
  integers: { label: "line, t ~ t + 1", say: "" },
  fold: { label: "line, t ~ −t", say: "" },
  two: { label: "line, two classes", say: "" },
  rational: { label: "line, t ~ t + q, q rational", say: "" },
} as const;
type Glue = keyof typeof GLUES;
/** A saturated open set upstairs and the open set of the quotient below it. */
export function SaturatedSets() {
  const [g, setG] = useState<Glue>("ends");
  const [t, setT] = useState(0);
  const e = 0.12;
  const a = g === "ends" ? Math.min(1, Math.max(0, t)) : t;
  const X = (u: number) => (g === "ends" ? 110 + u * 320 : 270 + u * 115);
  const lo = g === "ends" ? 0 : -2.1;
  const hi = g === "ends" ? 1 : 2.1;
  const parts: [number, number][] =
    g === "ends" ? (a < e || a > 1 - e ? [[Math.max(0, (a > 0.5 ? a - 1 : a) - e), Math.max(0, (a > 0.5 ? a - 1 : a) + e)], [Math.min(1, 1 + (a > 0.5 ? a - 1 : a) - e), Math.min(1, 1 + (a > 0.5 ? a - 1 : a) + e)]] : [[a - e, a + e]])
    : g === "integers" ? [-3, -2, -1, 0, 1, 2, 3].map((n) => [a - Math.round(a) + n - e, a - Math.round(a) + n + e])
    : g === "fold" ? [[a - e, a + e], [-a - e, -a + e]]
    : g === "two" ? (a < 0 ? [[-9, 0]] : [[-9, 9]])
    : [[-9, 9]];
  const cut = parts.map(([p, q]) => [Math.max(lo, p), Math.min(hi, q)]).filter(([p, q]) => q > p);
  const members = g === "ends" ? (a === 0 || a === 1 ? [0, 1] : [a]) : g === "integers" ? [-3, -2, -1, 0, 1, 2, 3].map((n) => a - Math.round(a) + n) : g === "fold" ? [a, -a] : g === "two" ? [a] : Array.from({ length: 41 }, (_, i) => a + (i - 20) * 0.137);
  const ang = 2 * Math.PI * a;
  const round = g === "ends" || g === "integers";
  const say = {
    ends: a === 0 || a === 1 ? "The class of the end point has two members, 0 and 1. A saturated open set must contain a small piece at both ends. Below, the two pieces fit together to one arc: the quotient is a circle." : "Here the class is a single point, and small intervals are saturated.",
    integers: "Every class has one member in each interval of length 1. A saturated open set repeats with period 1. The quotient is a circle.",
    fold: a === 0 ? "The class of 0 is a single point. Its neighbourhoods are symmetric intervals, and below we see half of one: the quotient is a half-line." : "The class is {t, −t}, and saturated sets are symmetric. The quotient is a half-line.",
    two: a < 0 ? "The class of the negative numbers is open. So below it is an open point." : "The class of 0 and the positive numbers is not open. Every open set round 0 contains negative numbers, and being saturated, it contains all of them. So below, the only neighbourhood of this point is the whole space.",
    rational: "A saturated open set contains an interval and all its shifts by rational numbers. So it is the whole line. The quotient has uncountably many points and only two open sets: nobody can tell its points apart.",
  }[g];
  return (
    <Viz label="open sets, upstairs and downstairs">
      <Controls>
        <Choice label="gluing" options={(Object.keys(GLUES) as Glue[]).map((v) => ({ value: v, label: GLUES[v].label }))} value={g} onChange={(v) => { setG(v); setT(0); }} />
        <Stepper label="t" value={a} min={g === "ends" ? 0 : -2} max={g === "ends" ? 1 : 2} step={0.1} onChange={setT} format={(n) => fmt(n, 1)} />
      </Controls>
      <svg viewBox="0 0 540 230" role="img" aria-label="The space above with a saturated open set, the quotient below" style={{ width: "100%", maxWidth: 560 }}>
        <line x1={X(lo)} x2={X(hi)} y1={34} y2={34} stroke="currentColor" strokeWidth={2} opacity={0.6} />
        {cut.map(([p, q], i) => <line key={i} x1={X(p)} x2={X(q)} y1={34} y2={34} stroke="var(--link)" strokeWidth={8} strokeOpacity={0.55} />)}
        {members.filter((m) => m >= lo - 1e-9 && m <= hi + 1e-9).map((m, i) => <circle key={i} cx={X(m)} cy={34} r={g === "rational" ? 2.6 : 5} fill="var(--error)" />)}
        <path d="M270 58 V 88 M264 80 L270 90 L276 80" fill="none" stroke="currentColor" strokeWidth={1.5} />
        {round ? (
          <>
            <circle cx={270} cy={158} r={54} fill="none" stroke="currentColor" strokeWidth={2} opacity={0.6} />
            <polyline points={Array.from({ length: 31 }, (_, i) => ang + 2 * Math.PI * e * (i / 15 - 1)).map((u) => `${270 + 54 * Math.cos(u)},${158 - 54 * Math.sin(u)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={8} strokeOpacity={0.55} />
            <circle cx={270 + 54 * Math.cos(ang)} cy={158 - 54 * Math.sin(ang)} r={5} fill="var(--error)" />
          </>
        ) : g === "fold" ? (
          <>
            <line x1={150} x2={400} y1={150} y2={150} stroke="currentColor" strokeWidth={2} opacity={0.6} />
            <line x1={150 + Math.max(0, Math.abs(a) - e) * 115} x2={150 + (Math.abs(a) + e) * 115} y1={150} y2={150} stroke="var(--link)" strokeWidth={8} strokeOpacity={0.55} />
            <circle cx={150 + Math.abs(a) * 115} cy={150} r={5} fill="var(--error)" />
          </>
        ) : g === "two" ? (
          <>
            <ellipse cx={270} cy={150} rx={100} ry={36} fill={a >= 0 ? "var(--link)" : "none"} fillOpacity={0.2} stroke="var(--link)" strokeDasharray="4 4" />
            <circle cx={225} cy={150} r={20} fill={a < 0 ? "var(--link)" : "none"} fillOpacity={0.2} stroke="var(--link)" strokeDasharray="4 4" />
            <circle cx={225} cy={150} r={6} fill={a < 0 ? "var(--error)" : "currentColor"} />
            <circle cx={315} cy={150} r={6} fill={a >= 0 ? "var(--error)" : "currentColor"} />
          </>
        ) : (
          <>
            <ellipse cx={270} cy={150} rx={130} ry={44} fill="var(--link)" fillOpacity={0.2} stroke="var(--link)" strokeDasharray="4 4" />
            {Array.from({ length: 60 }, (_, i) => <circle key={i} cx={270 + 118 * Math.sqrt(((i * 37) % 60) / 60) * Math.cos(i * 2.4)} cy={150 + 38 * Math.sqrt(((i * 37) % 60) / 60) * Math.sin(i * 2.4)} r={2} fill="currentColor" opacity={0.6} />)}
          </>
        )}
      </svg>
      <Readout>{say}</Readout>
    </Viz>
  );
}
