"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

/** Residues modulo n on a clock face: a + b and ab land on the same hour whichever representatives are used. */
export function ResidueClock() {
  const [n, setN] = useState(12);
  const [a, setA] = useState(9);
  const [b, setB] = useState(7);
  const [op, setOp] = useState<"add" | "mul">("add");
  const mod = (x: number) => ((x % n) + n) % n;
  const raw = op === "add" ? a + b : a * b;
  const res = mod(raw);
  const R = 110;
  const C = 130;
  const pos = (k: number) => {
    const t = (2 * Math.PI * k) / n - Math.PI / 2;
    return [C + R * Math.cos(t), C + R * Math.sin(t)];
  };
  return (
    <Viz label="arithmetic on a clock">
      <Controls>
        <Stepper label="n" value={n} min={2} max={24} onChange={setN} />
        <Stepper label="a" value={a} min={-50} max={50} onChange={setA} />
        <Stepper label="b" value={b} min={-50} max={50} onChange={setB} />
        <Choice label="Operation" value={op} onChange={setOp} options={[{ value: "add", label: "a + b" }, { value: "mul", label: "a · b" }]} />
      </Controls>
      <svg viewBox="0 0 260 260" role="img" aria-label={`Clock with ${n} hours; ${a} is at ${mod(a)}, ${b} at ${mod(b)}, and the result at ${res}.`} style={{ width: "100%", maxWidth: 300 }}>
        <circle cx={C} cy={C} r={R} fill="none" stroke="currentColor" opacity={0.25} />
        {Array.from({ length: n }, (_, k) => {
          const [x, y] = pos(k);
          const hot = k === res;
          const mark = k === mod(a) || k === mod(b);
          return (
            <g key={k}>
              <circle cx={x} cy={y} r={hot ? 12 : 10} fill={hot ? "var(--link)" : "var(--canvas)"} stroke={mark || hot ? "var(--link)" : "currentColor"} strokeOpacity={mark || hot ? 1 : 0.4} />
              <text x={x} y={y + 4} fontSize={11} textAnchor="middle" fill={hot ? "var(--canvas)" : "currentColor"}>
                {k}
              </text>
            </g>
          );
        })}
        <text x={C} y={C + 4} textAnchor="middle" fontSize={13} fill="currentColor">
          mod {n}
        </text>
      </svg>
      <p className="mono-line">
        {a} ≡ {mod(a)}, {b} ≡ {mod(b)} · {op === "add" ? `${a} + ${b} = ${raw}` : `${a} · ${b} = ${raw}`} ≡ <span className="hot">{res}</span> (mod {n}) · {op === "add" ? `${mod(a)} + ${mod(b)}` : `${mod(a)} · ${mod(b)}`} = {op === "add" ? mod(a) + mod(b) : mod(a) * mod(b)} ≡ {res}
      </p>
      <Readout>
        {`Replacing ${a} and ${b} by their residues ${mod(a)} and ${mod(b)} before ${op === "add" ? "adding" : "multiplying"} lands on the same hour, ${res}: that is Theorem 2. ${op === "mul" && res === 0 && mod(a) !== 0 && mod(b) !== 0 ? `Notice that neither factor is 0 but the product is: ${n} is not prime.` : ""}`}
      </Readout>
    </Viz>
  );
}
