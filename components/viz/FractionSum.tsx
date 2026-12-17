"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz, gcd } from "./parts";

const W = 520;

function Bar({ y, top, bottom, parts, color }: { y: number; top: number; bottom: number; parts: number; color: string }) {
  const w = (W - 40) / parts;
  const per = parts / bottom;
  return (
    <g>
      {Array.from({ length: parts }, (_, i) => (
        <rect key={i} x={20 + i * w} y={y} width={w} height={28} fill={i < top * per ? color : "var(--canvas)"} stroke="currentColor" strokeOpacity={i % per === 0 ? 0.8 : 0.25} />
      ))}
    </g>
  );
}

export function FractionSum({ a: a0 = "1", b: b0 = "3", c: c0 = "1", d: d0 = "4" }: Record<string, string>) {
  const [a, setA] = useState(Number(a0));
  const [b, setB] = useState(Number(b0));
  const [c, setC] = useState(Number(c0));
  const [d, setD] = useState(Number(d0));
  const L = (b * d) / gcd(b, d);
  const top = a * (L / b) + c * (L / d);
  const g = gcd(top, L);

  return (
    <Viz>
      <Controls>
        <Stepper label="a" value={a} min={0} max={b} onChange={setA} />
        <Stepper label="b" value={b} min={1} max={8} onChange={(v) => { setB(v); setA(Math.min(a, v)); }} />
        <span className="mono-line">+</span>
        <Stepper label="c" value={c} min={0} max={d} onChange={setC} />
        <Stepper label="d" value={d} min={1} max={8} onChange={(v) => { setD(v); setC(Math.min(c, v)); }} />
      </Controls>
      <svg viewBox={`0 0 ${W} 120`} role="img" aria-label={`${a}/${b} and ${c}/${d}, each cut into ${L} equal pieces`}>
        <Bar y={0} top={a} bottom={b} parts={L} color="var(--link)" />
        <Bar y={40} top={c} bottom={d} parts={L} color="var(--ink-faint)" />
        <g>
          {Array.from({ length: L }, (_, i) => {
            const w = (W - 40) / L;
            const first = a * (L / b);
            return (
              <rect key={i} x={20 + i * w} y={84} width={w} height={28} fill={i < first ? "var(--link)" : i < top ? "var(--ink-faint)" : "var(--canvas)"} stroke="currentColor" strokeOpacity={0.35} />
            );
          })}
          {top > L ? <text x={W - 16} y={103} fontSize={13} fill="currentColor">+{top - L}</text> : null}
        </g>
      </svg>
      <p className="mono-line">
        {a}/{b} + {c}/{d} = {a * (L / b)}/{L} + {c * (L / d)}/{L} = <span className="hot">{top}/{L}</span>
        {g > 1 ? ` = ${top / g}/${L / g}` : ""}
      </p>
      <Readout>
        Pieces of different sizes cannot be counted together. Cut both bars into {L} equal pieces
        ({L} is the smallest number that both {b} and {d} divide). Now all the pieces are the same size, and we just count them.
        {top > L ? ` The total is more than one whole bar: ${top - L} pieces spill over.` : ""}
      </Readout>
    </Viz>
  );
}
