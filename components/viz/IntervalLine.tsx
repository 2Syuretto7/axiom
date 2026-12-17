"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

type Rel = "<" | "≤" | ">" | "≥";
const flip: Record<Rel, Rel> = { "<": ">", "≤": "≥", ">": "<", "≥": "≤" };
const LO = -10;
const HI = 10;

export function IntervalLine({ a: a0 = "-2", b: b0 = "3", c: c0 = "9" }: Record<string, string>) {
  const [a, setA] = useState(Number(a0));
  const [b, setB] = useState(Number(b0));
  const [c, setC] = useState(Number(c0));
  const [rel, setRel] = useState<Rel>("<");
  const [t, setT] = useState(0);
  const lhs = (v: number) => a * v + b;
  const holds = (v: number) => {
    const l = lhs(v);
    return rel === "<" ? l < c : rel === "≤" ? l <= c : rel === ">" ? l > c : l >= c;
  };
  const W = 600;
  const x = (n: number) => 20 + ((Math.max(LO - 0.5, Math.min(HI + 0.5, n)) - LO) / (HI - LO)) * (W - 40);
  const bound = a !== 0 ? (c - b) / a : NaN;
  const finalRel: Rel = a < 0 ? flip[rel] : rel;
  const closed = finalRel === "≤" || finalRel === "≥";
  const right = finalRel === ">" || finalRel === "≥";
  const interval = a === 0 ? (holds(0) ? "(−∞, ∞)" : "no solution") : right ? `${closed ? "[" : "("}${fmt(bound)}, ∞)` : `(−∞, ${fmt(bound)}${closed ? "]" : ")"}`;
  const ok = holds(t);

  return (
    <Viz>
      <Controls>
        <Stepper label="a" value={a} min={-5} max={5} onChange={setA} format={fmt} />
        <Stepper label="b" value={b} min={-9} max={9} onChange={setB} format={fmt} />
        <Choice<Rel> label="Relation" value={rel} onChange={setRel} options={(["<", "≤", ">", "≥"] as Rel[]).map((r) => ({ value: r, label: r }))} />
        <Stepper label="c" value={c} min={-9} max={9} onChange={setC} format={fmt} />
      </Controls>
      <p className="mono-line">
        {a === 0 ? "" : `${a === 1 ? "" : a === -1 ? "−" : fmt(a)}x`} {a === 0 ? fmt(b) : b < 0 ? `− ${fmt(-b)}` : `+ ${fmt(b)}`} {rel} {fmt(c)}
      </p>
      {a !== 0 ? (
        <p className="mono-line">
          {a === 1 ? "" : a === -1 ? "−" : fmt(a)}x {rel} {fmt(c - b)} &nbsp;→&nbsp; x <span className="hot">{finalRel}</span> {fmt(bound)}
          {a < 0 ? "  (divided by a negative: the sign turns round)" : ""}
        </p>
      ) : null}
      <svg viewBox={`0 0 ${W} 70`} width={W} style={{ maxWidth: "100%" }} role="img" aria-label={`Solution set ${interval}`}>
        {a === 0 ? (
          holds(0) ? <line x1={x(LO)} x2={x(HI)} y1={30} y2={30} stroke="var(--link)" strokeWidth={6} opacity={0.7} /> : null
        ) : (
          <line x1={x(bound)} x2={right ? x(HI + 1) : x(LO - 1)} y1={30} y2={30} stroke="var(--link)" strokeWidth={6} opacity={0.7} />
        )}
        <line x1={x(LO)} x2={x(HI)} y1={30} y2={30} stroke="currentColor" opacity={0.5} />
        {Array.from({ length: HI - LO + 1 }, (_, i) => LO + i).map((n) => (
          <g key={n}>
            <line x1={x(n)} x2={x(n)} y1={25} y2={35} stroke="currentColor" opacity={0.4} />
            {n % 2 === 0 ? <text x={x(n)} y={56} textAnchor="middle" fontSize={11} fill="currentColor" opacity={0.7}>{fmt(n)}</text> : null}
          </g>
        ))}
        {a !== 0 && bound >= LO && bound <= HI ? <circle cx={x(bound)} cy={30} r={7} fill={closed ? "var(--link)" : "var(--canvas)"} stroke="var(--link)" strokeWidth={2} /> : null}
        <path d={`M${x(t)} 8 l -6 -8 h 12 z`} fill={ok ? "var(--success)" : "var(--error)"} />
      </svg>
      <Controls>
        <Stepper label="Test x" value={t} min={LO} max={HI} onChange={setT} format={fmt} />
      </Controls>
      <p className="mono-line">
        solution set: <span className="hot">{interval}</span>
      </p>
      <Readout>
        At x = {fmt(t)} the left side is {fmt(lhs(t))}, so the inequality is {ok ? "true" : "false"}: the marker is {ok ? "green, inside the solution set" : "red, outside it"}.
        {a !== 0 ? (closed ? " The filled dot means the endpoint is included." : " The hollow dot means the endpoint is not included.") : ""}
      </Readout>
    </Viz>
  );
}
