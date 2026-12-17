"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

type Rel = "<" | ">";
const LO = -10;
const HI = 10;

export function AbsDistance({ a: a0 = "2", r: r0 = "3" }: Record<string, string>) {
  const [a, setA] = useState(Number(a0));
  const [r, setR] = useState(Number(r0));
  const [rel, setRel] = useState<Rel>("<");
  const [t, setT] = useState(4);
  const W = 600;
  const x = (n: number) => 20 + ((Math.max(LO - 0.5, Math.min(HI + 0.5, n)) - LO) / (HI - LO)) * (W - 40);
  const d = Math.abs(t - a);
  const ok = rel === "<" ? d < r : d > r;
  return (
    <Viz>
      <Controls>
        <Stepper label="a" value={a} min={-6} max={6} onChange={setA} format={fmt} />
        <Choice<Rel> label="Relation" value={rel} onChange={setRel} options={[{ value: "<", label: "<" }, { value: ">", label: ">" }]} />
        <Stepper label="r" value={r} min={0} max={6} onChange={setR} />
      </Controls>
      <p className="mono-line">
        |x {a < 0 ? `+ ${fmt(-a)}` : `− ${fmt(a)}`}| {rel} {r}
      </p>
      <svg viewBox={`0 0 ${W} 90`} width={W} style={{ maxWidth: "100%" }} role="img" aria-label={`Points whose distance from ${a} is ${rel === "<" ? "less" : "more"} than ${r}`}>
        {rel === "<" ? (
          <line x1={x(a - r)} x2={x(a + r)} y1={50} y2={50} stroke="var(--success)" strokeWidth={8} opacity={0.6} />
        ) : (
          <>
            <line x1={x(LO - 1)} x2={x(a - r)} y1={50} y2={50} stroke="var(--success)" strokeWidth={8} opacity={0.6} />
            <line x1={x(a + r)} x2={x(HI + 1)} y1={50} y2={50} stroke="var(--success)" strokeWidth={8} opacity={0.6} />
          </>
        )}
        <line x1={x(LO)} x2={x(HI)} y1={50} y2={50} stroke="currentColor" opacity={0.5} />
        {Array.from({ length: HI - LO + 1 }, (_, i) => LO + i).map((n) => (
          <g key={n}>
            <line x1={x(n)} x2={x(n)} y1={45} y2={55} stroke="currentColor" opacity={0.35} />
            {n % 2 === 0 ? <text x={x(n)} y={76} textAnchor="middle" fontSize={11} fill="currentColor" opacity={0.7}>{fmt(n)}</text> : null}
          </g>
        ))}
        <circle cx={x(a - r)} cy={50} r={6} fill="var(--canvas)" stroke="var(--success)" strokeWidth={2} />
        <circle cx={x(a + r)} cy={50} r={6} fill="var(--canvas)" stroke="var(--success)" strokeWidth={2} />
        <circle cx={x(a)} cy={50} r={5} fill="var(--link)" />
        <path d={`M${x(Math.min(a, t))} 26 H ${x(Math.max(a, t))}`} stroke="var(--link)" strokeWidth={2} />
        <text x={(x(a) + x(t)) / 2} y={20} textAnchor="middle" fontSize={12} fill="currentColor">{fmt(d)}</text>
        <path d={`M${x(t)} 44 l -6 -10 h 12 z`} fill={ok ? "var(--success)" : "var(--error)"} />
      </svg>
      <Controls>
        <Stepper label="Test x" value={t} min={LO} max={HI} onChange={setT} format={fmt} />
      </Controls>
      <p className="mono-line">
        solution set: <span className="hot">{rel === "<" ? (r === 0 ? "no solution" : `${fmt(a - r)} < x < ${fmt(a + r)}`) : `x < ${fmt(a - r)} or x > ${fmt(a + r)}`}</span>
      </p>
      <Readout>
        |x − a| is the distance from x to a. At x = {fmt(t)} that distance is {fmt(d)}, which is {d < r ? "less than" : d > r ? "more than" : "equal to"} {r}, so the inequality is {ok ? "true" : "false"}.
      </Readout>
    </Viz>
  );
}
