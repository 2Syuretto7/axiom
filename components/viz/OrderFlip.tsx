"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

type Op = "add" | "mul" | "square" | "recip";
const LO = -12;
const HI = 12;

export function OrderFlip() {
  const [a, setA] = useState(-2);
  const [b, setB] = useState(3);
  const [c, setC] = useState(-2);
  const [op, setOp] = useState<Op>("mul");
  const f = (v: number) => (op === "add" ? v + c : op === "mul" ? v * c : op === "square" ? v * v : 1 / v);
  const fa = f(a);
  const fb = f(b);
  const W = 600;
  const x = (n: number) => 20 + ((Math.max(LO, Math.min(HI, n)) - LO) / (HI - LO)) * (W - 40);
  const undefinedNow = op === "recip" && (a === 0 || b === 0);
  const rel = (p: number, q: number) => (p < q ? "<" : p > q ? ">" : "=");
  const before = rel(a, b);
  const after = undefinedNow ? "" : rel(fa, fb);
  const label = op === "add" ? `add ${fmt(c)}` : op === "mul" ? `multiply by ${fmt(c)}` : op === "square" ? "square" : "take the reciprocal";

  let why = "";
  if (undefinedNow) why = "Zero has no reciprocal, so choose numbers other than 0.";
  else if (before === "=") why = "The two numbers are equal; make them different to see the order.";
  else if (after === before) why = op === "add" ? "Adding the same number slides both points the same way: order kept, always." : op === "mul" ? "Multiplying by a positive number stretches the line: order kept." : op === "square" ? "Here the order survived, but only because of where the numbers sit. Try a negative and a positive." : "Here the order survived: the numbers have opposite signs. Try two of the same sign.";
  else if (after === "=") why = op === "mul" ? "Multiplying by 0 squashes everything to 0: the order is destroyed." : "Both land on the same value: squaring forgets the sign.";
  else why = op === "mul" ? "Multiplying by a negative number reflects the line through 0: the order flips." : op === "square" ? "Squaring flipped the order: it is not safe unless both numbers are at least 0." : "For two numbers of the same sign, taking reciprocals flips the order.";

  return (
    <Viz>
      <Controls>
        <Choice<Op>
          label="Operation"
          value={op}
          onChange={setOp}
          options={[
            { value: "add", label: "Add c" },
            { value: "mul", label: "Multiply by c" },
            { value: "square", label: "Square" },
            { value: "recip", label: "Reciprocal" },
          ]}
        />
      </Controls>
      <Controls>
        <Stepper label="a" value={a} min={-6} max={6} onChange={setA} format={fmt} />
        <Stepper label="b" value={b} min={-6} max={6} onChange={setB} format={fmt} />
        {op === "add" || op === "mul" ? <Stepper label="c" value={c} min={-3} max={3} onChange={setC} format={fmt} /> : null}
      </Controls>
      <svg viewBox={`0 0 ${W} 120`} width={W} style={{ maxWidth: "100%" }} role="img" aria-label={`Before: a ${before} b. After: ${after ? `f(a) ${after} f(b)` : "undefined"}`}>
        {[30, 90].map((y) => (
          <g key={y}>
            <line x1={x(LO)} x2={x(HI)} y1={y} y2={y} stroke="currentColor" opacity={0.4} />
            {Array.from({ length: HI - LO + 1 }, (_, i) => LO + i).map((t) => (
              <line key={t} x1={x(t)} x2={x(t)} y1={y - 4} y2={y + 4} stroke="currentColor" opacity={t === 0 ? 0.9 : 0.3} />
            ))}
          </g>
        ))}
        <text x={x(0)} y={114} textAnchor="middle" fontSize={11} fill="currentColor" opacity={0.6}>0</text>
        <circle cx={x(a)} cy={30} r={6} className="tone-a" fill="currentColor" />
        <circle cx={x(b)} cy={30} r={6} className="tone-b" fill="currentColor" />
        <text x={x(a)} y={16} textAnchor="middle" fontSize={12} fill="currentColor">a</text>
        <text x={x(b)} y={16} textAnchor="middle" fontSize={12} fill="currentColor">b</text>
        {!undefinedNow ? (
          <>
            <line x1={x(a)} y1={36} x2={x(fa)} y2={84} stroke="currentColor" opacity={0.3} strokeDasharray="3 3" />
            <line x1={x(b)} y1={36} x2={x(fb)} y2={84} stroke="currentColor" opacity={0.3} strokeDasharray="3 3" />
            <circle cx={x(fa)} cy={90} r={6} className="tone-a" fill="currentColor" />
            <circle cx={x(fb)} cy={90} r={6} className="tone-b" fill="currentColor" />
          </>
        ) : null}
      </svg>
      <p className="mono-line">
        {fmt(a)} {before} {fmt(b)} &nbsp;then {label}: {undefinedNow ? "undefined" : <>{fmt(fa)} <span className="hot">{after}</span> {fmt(fb)}</>}
      </p>
      <Readout>{why}</Readout>
    </Viz>
  );
}
