"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz, gcd } from "./parts";
import { signed } from "./quadratic";
import { r1 } from "./gparts";

/** Artin 2.3: aℤ + bℤ = dℤ and aℤ ∩ bℤ = mℤ, drawn as combs on the number line. */
export function IntegerCombs() {
  const [a, setA] = useState(6);
  const [b, setB] = useState(10);
  const [u, setU] = useState(2);
  const [v, setV] = useState(-1);
  const d = gcd(a, b);
  const m = (a * b) / d;
  const c = u * a + v * b;
  const R = 36;
  const W = 620;
  const X = (n: number) => r1(W / 2 + (n * (W - 40)) / (2 * R));
  const rows = [
    { name: `${a}ℤ`, step: a, tone: "currentColor" },
    { name: `${b}ℤ`, step: b, tone: "currentColor" },
    { name: `${a}ℤ + ${b}ℤ`, step: d, tone: "var(--link)" },
    { name: `${a}ℤ ∩ ${b}ℤ`, step: m, tone: "var(--success)" },
  ];
  return (
    <Viz label="two combs, their sum and their overlap">
      <Controls>
        <Stepper label="a" value={a} min={1} max={16} onChange={setA} />
        <Stepper label="b" value={b} min={1} max={16} onChange={setB} />
        <Stepper label="u" value={u} min={-9} max={9} onChange={setU} />
        <Stepper label="v" value={v} min={-9} max={9} onChange={setV} />
      </Controls>
      <svg viewBox={`0 0 ${W} 236`} width={W} height={236} role="img" aria-label={`Multiples of ${a}, of ${b}, of their gcd ${d} and of their lcm ${m}`}>
        {rows.map(({ name, step, tone }, i) => {
          const y = 40 + i * 56;
          const teeth = [];
          for (let k = -Math.floor(R / step); k <= Math.floor(R / step); k++) teeth.push(k * step);
          return (
            <g key={i}>
              <text x={8} y={y - 16} fontSize={13} fill="currentColor">
                {name}
              </text>
              <line x1={14} x2={W - 14} y1={y} y2={y} stroke="currentColor" strokeOpacity={0.3} />
              {teeth.map((n) => (
                <line key={n} x1={X(n)} x2={X(n)} y1={y - 9} y2={y + 9} stroke={tone} strokeWidth={n === 0 ? 3 : 2} />
              ))}
              {teeth.filter((n) => n === 0 || n === step).map((n) => (
                <text key={n} x={X(n)} y={y + 24} fontSize={12} textAnchor="middle" fill="currentColor">
                  {n}
                </text>
              ))}
              {i === 2 && Math.abs(c) <= R && <circle cx={X(c)} cy={y} r={7} fill="var(--link)" stroke="var(--canvas)" strokeWidth={2} />}
            </g>
          );
        })}
      </svg>
      <Readout>
        ua + vb = {signed(u)} · {a} {v < 0 ? "−" : "+"} {Math.abs(v)} · {b} = {signed(c)}, {c === d ? `the least positive value there is: d = ${d} = gcd(${a}, ${b}).` : `which is ${signed(c === 0 ? 0 : c / d)} · ${d}.`} Whatever u and v you choose you land on a multiple of {d}, so {a}ℤ + {b}ℤ = {d === 1 ? "" : d}ℤ. {c === d ? "" : `Can you make ${d} itself? `}The combs share only the multiples of {m} = lcm({a}, {b}), and {d} · {m} = {a} · {b}.
      </Readout>
    </Viz>
  );
}
