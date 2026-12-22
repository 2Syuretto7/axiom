"use client";

import { useState } from "react";
import { Controls, NumberField, Readout, Viz } from "./parts";
import { Pick } from "./gparts";
import { up } from "./groups";

type Mode = "sum" | "meet" | "product" | "radical";
const factor = (n: number) => {
  const out = new Map<number, number>();
  for (let p = 2; n > 1; p++) while (n % p === 0) {
    out.set(p, (out.get(p) ?? 0) + 1);
    n /= p;
  }
  return out;
};

/** Dummit and Foote 7.3 and 7.4: operations on ideals of ℤ, prime by prime. */
export function IdealBars() {
  const [m, setM] = useState(72);
  const [n, setN] = useState(60);
  const [mode, setMode] = useState<Mode>("sum");
  const [f, g] = [factor(m), factor(n)];
  const primes = [...new Set([...f.keys(), ...g.keys()])].sort((x, y) => x - y);
  const op = { sum: Math.min, meet: Math.max, product: (x: number, y: number) => x + y, radical: (x: number) => Math.min(x, 1) }[mode];
  const e = primes.map((p) => op(f.get(p) ?? 0, g.get(p) ?? 0));
  const value = primes.reduce((s, p, i) => s * p ** e[i], 1);
  const top = Math.max(3, ...e, ...f.values(), ...g.values());
  const u = 150 / top;
  const text = primes.map((p, i) => (e[i] ? `${p}${e[i] > 1 ? up(e[i]) : ""}` : "")).filter(Boolean).join(" · ") || "1";
  const coprime = primes.every((p) => !f.get(p) || !g.get(p));
  return (
    <Viz label="ideals of ℤ, prime by prime">
      <Controls>
        <NumberField label="m" value={m} min={1} max={5000} onChange={setM} />
        <NumberField label="n" value={n} min={1} max={5000} onChange={setN} />
        <Pick label="Show" value={mode} onChange={setMode} options={[{ value: "sum", label: "I + J" }, { value: "meet", label: "I ∩ J" }, { value: "product", label: "IJ" }, { value: "radical", label: "rad I" }]} />
      </Controls>
      <svg viewBox="0 0 400 216" width={400} height={216} role="img" aria-label={`Exponents of the primes in ${m}, ${n} and the result ${value}`}>
        <line x1={10} x2={390} y1={180} y2={180} stroke="currentColor" strokeOpacity={0.5} />
        {primes.map((p, i) => {
          const w = 380 / primes.length;
          const x = 10 + (i + 0.5) * w;
          const bar = (k: number, h: number, fill: string, dx: number) =>
            Array.from({ length: h }, (_, j) => <rect key={`${k}-${j}`} x={x + dx} y={180 - (j + 1) * u + 2} width={20} height={u - 3} fill={fill} />);
          return (
            <g key={p}>
              {bar(0, f.get(p) ?? 0, "color-mix(in srgb, currentColor 65%, transparent)", -36)}
              {mode !== "radical" && bar(1, g.get(p) ?? 0, "color-mix(in srgb, currentColor 32%, transparent)", -12)}
              {bar(2, e[i], "var(--link)", 14)}
              <text x={x} y={202} textAnchor="middle" fontSize={15} fill="currentColor">
                {p}
              </text>
            </g>
          );
        })}
      </svg>
      <Readout>
        I = ({m}) and J = ({n}). Above each prime: its power in m, {mode === "radical" ? "" : "in n, "}and in the answer (bright). {mode === "sum" ? `A sum takes the smaller power, so I + J = (${text}) = (${value}), the gcd. ${value === 1 ? "I and J are comaximal." : ""}` : mode === "meet" ? `An intersection takes the larger power, so I ∩ J = (${text}) = (${value}), the lcm.` : mode === "product" ? `A product adds the powers, so IJ = (${text}) = (${value}). ${coprime ? "No prime is shared, so this is also I ∩ J." : "A shared prime makes IJ smaller than I ∩ J."}` : `A radical cuts each power down to 1, so rad I = (${text}) = (${value}).`} A bigger number means a smaller ideal.
      </Readout>
    </Viz>
  );
}
