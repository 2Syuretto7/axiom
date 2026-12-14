"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const LO = -15;
const HI = 15;

export function NumberLine({ a: a0 = "3", b: b0 = "-5" }: Record<string, string>) {
  const [a, setA] = useState(Number(a0));
  const [b, setB] = useState(Number(b0));
  const [op, setOp] = useState<"add" | "subtract">("add");
  const move = op === "add" ? b : -b;
  const end = a + move;
  const W = 600;
  const x = (n: number) => 20 + ((n - LO) / (HI - LO)) * (W - 40);
  const inRange = end >= LO && end <= HI;
  const ticks = Array.from({ length: HI - LO + 1 }, (_, i) => LO + i);
  const sign = (n: number) => (n < 0 ? `(${n})` : String(n));

  return (
    <Viz>
      <Controls>
        <Stepper label="Start" value={a} min={-10} max={10} onChange={setA} />
        <Choice
          label="Operation"
          value={op}
          onChange={setOp}
          options={[
            { value: "add", label: "+" },
            { value: "subtract", label: "−" },
          ]}
        />
        <Stepper label="Number" value={b} min={-10} max={10} onChange={setB} />
      </Controls>
      <svg viewBox={`0 0 ${W} 90`} role="img" aria-label={`Number line: ${a} ${op === "add" ? "plus" : "minus"} ${b} is ${end}`}>
        <line x1={x(LO)} x2={x(HI)} y1={60} y2={60} stroke="currentColor" opacity={0.5} />
        {ticks.map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={55} y2={65} stroke="currentColor" opacity={t === 0 ? 1 : 0.4} />
            {t % 5 === 0 ? (
              <text x={x(t)} y={84} fontSize={12} textAnchor="middle" fill="currentColor" opacity={0.7}>
                {t}
              </text>
            ) : null}
          </g>
        ))}
        {inRange && move !== 0 ? (
          <g stroke="var(--link)" fill="none" strokeWidth={2}>
            <path d={`M${x(a)} 50 Q ${(x(a) + x(end)) / 2} ${10} ${x(end)} 50`} />
            <path d={`M${x(end)} 50 l ${move > 0 ? -7 : 7} -6 M${x(end)} 50 l ${move > 0 ? -9 : 9} 3`} />
          </g>
        ) : null}
        <circle cx={x(a)} cy={60} r={5} fill="currentColor" />
        {inRange ? <circle cx={x(end)} cy={60} r={5} fill="var(--link)" /> : null}
      </svg>
      <p className="mono-line">
        {a} {op === "add" ? "+" : "−"} {sign(b)} = <span className="hot">{end}</span>
      </p>
      <Readout>
        {op === "add"
          ? b >= 0
            ? `Adding ${b} moves ${b} steps right.`
            : `Adding ${b} moves ${-b} steps left: adding a negative number is the same as subtracting ${-b}.`
          : b >= 0
            ? `Subtracting ${b} moves ${b} steps left.`
            : `Subtracting ${b} moves ${-b} steps right: taking away a debt of ${-b} is the same as adding ${-b}.`}
      </Readout>
    </Viz>
  );
}
