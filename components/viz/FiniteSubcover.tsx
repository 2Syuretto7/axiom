"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

type Key = "open" | "closed";

/** Abbott Example 3.3.7: the cover of (0, 1) by the sets (x/2, 1) has no finite subcover; adding neighbourhoods of 0 and 1 to cover [0, 1] makes a finite subcover possible. */
export function FiniteSubcover() {
  const [key, setKey] = useState<Key>("open");
  const [n, setN] = useState(3);
  const [ei, setEi] = useState(2);
  const eps = [0.2, 0.1, 0.05, 0.02][ei];
  const xs = Array.from({ length: n }, (_, i) => 2 ** -i / 1.0001); // x = 1, 1/2, 1/4, ... (just below, to stay in (0, 1))
  const left = Math.min(...xs) / 2; // the chosen sets (x/2, 1) cover (left, 1)
  const W = 520;
  const X = (v: number) => 30 + ((v + 0.15) / 1.3) * (W - 60);
  const closed = key === "closed";
  const gap = closed ? left >= eps : true;
  const bars: { a: number; b: number; label: string; colour: string }[] = xs.map((x) => ({ a: x / 2, b: 1, label: `O(${fmt(x, 3)})`, colour: "var(--link)" }));
  if (closed) {
    bars.push({ a: -eps, b: eps, label: "O₀", colour: "var(--success)" });
    bars.push({ a: 1 - eps, b: 1 + eps, label: "O₁", colour: "var(--success)" });
  }
  const H = 30 + 16 * bars.length + 30;
  return (
    <Viz label="finite subcovers">
      <Controls>
        <Choice label="Set" value={key} onChange={setKey} options={[{ value: "open", label: "(0, 1)" }, { value: "closed", label: "[0, 1]" }]} />
        <Stepper label="sets chosen" value={n} min={1} max={10} onChange={setN} />
        {closed ? <Stepper label="ε" value={ei} min={0} max={3} onChange={setEi} format={(i) => String([0.2, 0.1, 0.05, 0.02][i])} /> : null}
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="The chosen open sets drawn as bars above the interval" style={{ width: "100%", maxWidth: W }}>
        {bars.map((b, i) => (
          <g key={i}>
            <line x1={X(b.a)} x2={X(b.b)} y1={20 + 16 * i} y2={20 + 16 * i} stroke={b.colour} strokeWidth={6} opacity={0.6} />
          </g>
        ))}
        <line x1={X(0)} x2={X(1)} y1={H - 22} y2={H - 22} stroke="currentColor" strokeWidth={3} />
        <circle cx={X(0)} cy={H - 22} r={4} fill={closed ? "currentColor" : "var(--canvas)"} stroke="currentColor" />
        <circle cx={X(1)} cy={H - 22} r={4} fill={closed ? "currentColor" : "var(--canvas)"} stroke="currentColor" />
        {gap ? <line x1={X(closed ? eps : 0)} x2={X(left)} y1={H - 22} y2={H - 22} stroke="var(--error)" strokeWidth={5} /> : null}
        {[0, 0.5, 1].map((t) => (
          <text key={t} x={X(t)} y={H - 6} fontSize={11} textAnchor="middle" fill="currentColor" opacity={0.6}>
            {fmt(t)}
          </text>
        ))}
      </svg>
      <p className="mono-line">
        <span className="hot">
          {closed ? (gap ? `[${fmt(eps)}, ${fmt(left, 4)}] is still uncovered` : `${n + 2} sets cover [0, 1]: a finite subcover`) : `(0, ${fmt(left, 4)}] is uncovered, and always will be`}
        </span>
      </p>
      <Readout>
        {closed
          ? `The cover of [0, 1] consists of O₀ = (−ε, ε), O₁ = (1 − ε, 1 + ε) and every O(x) = (x/2, 1). Once some chosen x has x/2 < ε, the sets O₀, O(x) and O₁ already cover [0, 1]. Compactness of [0, 1] guarantees that every open cover, however chosen, has a finite subcover.`
          : `The sets O(x) = (x/2, 1), for x in (0, 1), cover (0, 1), since each y is in O(y). But finitely many of them, with smallest x equal to x′, miss (0, x′/2]. No finite subcover exists, so (0, 1) is not compact: the point 0 it is missing is exactly where the cover fails.`}
      </Readout>
    </Viz>
  );
}
