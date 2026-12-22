"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { type GroupKey, group, up } from "./groups";
import { Elements, PickGroup, Row, r1 } from "./gparts";

const KEYS: GroupKey[] = ["z12", "d12", "s4", "q8"];

/** Dummit and Foote 1.1: the powers of x go round a cycle of length |x|, so xᵐ = 1 exactly when |x| divides m. */
export function PowerCycle() {
  const [key, setKey] = useState<GroupKey>("d12");
  const [x, setX] = useState(1);
  const [m, setM] = useState(8);
  const G = group(key);
  const n = G.ord[x];
  const powers = [0];
  while (powers.length < n) powers.push(G.mul[powers[powers.length - 1]][x]);
  const at = ((m % n) + n) % n;
  const W = 300;
  const pos = (i: number) => [r1(W / 2 + 100 * Math.sin((2 * Math.PI * i) / n)), r1(W / 2 - 100 * Math.cos((2 * Math.PI * i) / n))];
  const laps = (m - at) / n;
  return (
    <Viz label="powers go round a cycle">
      <Controls>
        <PickGroup
          keys={KEYS}
          value={key}
          onChange={(k) => {
            setKey(k);
            setX(1);
          }}
        />
        <Stepper label="exponent" value={m} min={-24} max={24} onChange={setM} />
      </Controls>
      <Row label={`Choose x in ${G.label}`}>
        <Elements G={G} label="x" pick={setX} on={(g) => g === x} />
      </Row>
      <svg viewBox={`0 0 ${W} ${W}`} width={W} height={W} role="img" aria-label={`The ${n} powers of ${G.names[x]} round a circle, with the power ${m} marked`}>
        <circle cx={W / 2} cy={W / 2} r={100} fill="none" stroke="currentColor" strokeOpacity={0.3} />
        {powers.map((g, i) => {
          const [a, b] = pos(i);
          const on = i === at;
          return (
            <g key={i}>
              <circle cx={a} cy={b} r={on ? 27 : 23} fill={on ? "var(--link)" : "var(--canvas)"} stroke="currentColor" strokeOpacity={0.5} />
              <text x={a} y={b + 4} textAnchor="middle" fontSize={G.names[g].length > 5 ? 10 : 13} fill={on ? "var(--canvas)" : "currentColor"}>
                {G.names[g]}
              </text>
            </g>
          );
        })}
        <text x={W / 2} y={W / 2 - 4} textAnchor="middle" fontSize={15} fill="currentColor">
          x{up(m)}
        </text>
        <text x={W / 2} y={W / 2 + 18} textAnchor="middle" fontSize={12} fill="currentColor" opacity={0.7}>
          |x| = {n}
        </text>
      </svg>
      <Readout>
        x = {G.names[x]} has order {n}. {key === "z12" ? "The operation is +, so the m-th power means m copies added. " : ""}Divide: {m} = {laps} · {n} + {at}, so x{up(m)} = {at === 0 ? `${G.names[0]}, after whole laps only` : `x${up(at)} = ${G.names[powers[at]]}`}. {at === 0 ? `That happens exactly when ${n} divides the exponent.` : `It is ${G.names[0]} only when ${n} divides the exponent.`}
      </Readout>
    </Viz>
  );
}
