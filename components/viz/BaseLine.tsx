"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

const TOPS = { usual: "usual", lower: "lower limit", k: "K-topology" } as const;
type Top = keyof typeof TOPS;
const SETS = { open: "(0, 1)", half: "[0, 1)", comb: "(−1, 1) without all 1/n" } as const;
type SetName = keyof typeof SETS;
/** Is x an inner point of the set? The figure looks for a basic set round x that fits. */
export function BaseLine() {
  const [top, setTop] = useState<Top>("lower");
  const [set, setSet] = useState<SetName>("half");
  const [x, setX] = useState(0);
  const teeth = Array.from({ length: 60 }, (_, i) => 1 / (i + 1));
  const isTooth = teeth.some((t) => Math.abs(t - x) < 1e-9);
  const inside = set === "open" ? x > 0 && x < 1 : set === "half" ? x >= 0 && x < 1 : Math.abs(x) < 1 && !isTooth;
  const lo = set === "comb" ? (x > 0 ? Math.max(0, ...teeth.filter((t) => t < x)) : -1) : 0;
  const hi = set === "comb" ? (x > 0 ? Math.min(1, ...teeth.filter((t) => t > x)) : 0) : 1;
  const left = x - lo;
  const right = hi - x;
  const viaK = top === "k" && set === "comb" && x === 0;
  const ok = inside && right > 1e-9 && (top === "lower" || left > 1e-9) ? true : inside && viaK;
  const w = Math.min(right, 0.3) * 0.7;
  const wl = Math.min(left, 0.3) * 0.7;
  const s = (t: number) => 270 + t * 220;
  const from = viaK ? -0.5 : top === "lower" ? x : x - wl;
  const to = viaK ? 0.5 : x + w;
  return (
    <Viz label="looking for a basic set round x">
      <Controls>
        <Choice label="topology" options={(Object.keys(TOPS) as Top[]).map((v) => ({ value: v, label: TOPS[v] }))} value={top} onChange={setTop} />
        <Choice label="set" options={(Object.keys(SETS) as SetName[]).map((v) => ({ value: v, label: SETS[v] }))} value={set} onChange={setSet} />
        <Stepper label="x" value={x} min={-1} max={1} step={0.05} onChange={setX} format={(n) => fmt(n, 2)} />
      </Controls>
      <svg viewBox="0 0 540 110" role="img" aria-label="Number line from −1 to 1 with the set and a basic neighbourhood" style={{ width: "100%", maxWidth: 560 }}>
        <line x1={20} x2={520} y1={60} y2={60} stroke="currentColor" opacity={0.35} />
        <line x1={s(set === "comb" ? -1 : 0)} x2={s(1)} y1={60} y2={60} stroke="currentColor" strokeWidth={6} opacity={0.55} />
        {set === "comb" ? teeth.map((t) => <line key={t} x1={s(t)} x2={s(t)} y1={52} y2={68} stroke="var(--canvas)" strokeWidth={2.4} />) : null}
        <circle cx={s(set === "comb" ? -1 : 0)} cy={60} r={4.5} fill={set === "half" ? "currentColor" : "var(--canvas)"} stroke="currentColor" />
        <circle cx={s(1)} cy={60} r={4.5} fill="var(--canvas)" stroke="currentColor" />
        {ok ? <line x1={s(from)} x2={s(to)} y1={38} y2={38} stroke="var(--success)" strokeWidth={6} /> : null}
        {ok && viaK ? teeth.slice(2).map((t) => <line key={t} x1={s(t)} x2={s(t)} y1={33} y2={43} stroke="var(--canvas)" strokeWidth={2.4} />) : null}
        <circle cx={s(x)} cy={60} r={6} fill={inside ? "var(--link)" : "var(--error)"} />
        {[-1, 0, 1].map((n) => <text key={n} x={s(n)} y={92} fontSize={12} textAnchor="middle" fill="currentColor">{n < 0 ? "−1" : n}</text>)}
      </svg>
      <Readout>
        {!inside ? "x does not belong to the set." : ok ? viaK ? "The basic set (−½, ½) without all 1/n fits. So 0 is an inner point, in this topology only." : `The basic set ${top === "lower" ? `[${fmt(from, 2)}, ${fmt(to, 2)})` : `(${fmt(from, 2)}, ${fmt(to, 2)})`} fits: x is an inner point.` : set === "half" ? "Every basic set round 0 contains numbers below 0. So the set is not open in this topology." : "Every basic set round 0 contains some 1/n, because these numbers pile up at 0. So the set is not open in this topology."}
      </Readout>
    </Viz>
  );
}
