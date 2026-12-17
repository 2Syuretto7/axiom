"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

type Eq = { a: number; b: number; c: number; d: number; note: string };

function side(coef: number, k: number) {
  const parts: string[] = [];
  if (coef !== 0) parts.push(`${coef === 1 ? "" : coef === -1 ? "−" : fmt(coef)}x`);
  if (k !== 0 || parts.length === 0) parts.push(parts.length ? (k < 0 ? `− ${fmt(-k)}` : `+ ${fmt(k)}`) : fmt(k));
  return parts.join(" ");
}

export function Balance({ a: a0 = "5", b: b0 = "3", c: c0 = "2", d: d0 = "15" }: Record<string, string>) {
  const start: Eq = { a: Number(a0), b: Number(b0), c: Number(c0), d: Number(d0), note: "The equation" };
  const [steps, setSteps] = useState<Eq[]>([start]);
  const [x, setX] = useState(0);
  const e = steps[steps.length - 1];
  const left = e.a * x + e.b;
  const right = e.c * x + e.d;
  const tilt = Math.max(-14, Math.min(14, (right - left) * 1.5));
  const solved = e.c === 0 && e.b === 0 && e.a === 1;
  const push = (n: Eq) => setSteps((s) => [...s, n]);

  return (
    <Viz>
      <Controls>
        <Stepper label="Try x" value={x} min={-10} max={10} onChange={setX} format={fmt} />
      </Controls>
      <svg viewBox="0 0 360 130" width={360} style={{ maxWidth: "100%" }} role="img" aria-label={`Balance: left side ${fmt(left)}, right side ${fmt(right)}`}>
        <polygon points="170,120 190,120 180,70" fill="currentColor" opacity={0.5} />
        <g style={{ transform: `rotate(${tilt}deg)`, transformOrigin: "180px 70px", transition: "transform 300ms" }} className="balance-beam">
          <line x1={40} x2={320} y1={70} y2={70} stroke="currentColor" strokeWidth={3} />
          <rect x={30} y={40} width={90} height={28} fill="var(--canvas)" stroke="var(--link)" />
          <rect x={240} y={40} width={90} height={28} fill="var(--canvas)" stroke="var(--link)" />
          <text x={75} y={59} textAnchor="middle" fontSize={14} fill="currentColor">{fmt(left)}</text>
          <text x={285} y={59} textAnchor="middle" fontSize={14} fill="currentColor">{fmt(right)}</text>
        </g>
      </svg>
      <table className="viz-table">
        <tbody>
          {steps.map((s, i) => (
            <tr key={i} className={i === steps.length - 1 ? "now" : undefined}>
              <td className="num">
                {side(s.a, s.b)} = {side(s.c, s.d)}
              </td>
              <td>{s.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Controls>
        <button type="button" className="choice-option viz-button" disabled={e.c === 0} onClick={() => push({ a: e.a - e.c, b: e.b, c: 0, d: e.d, note: `Take ${side(e.c, 0)} from both sides` })}>
          Clear x from the right
        </button>
        <button type="button" className="choice-option viz-button" disabled={e.b === 0} onClick={() => push({ a: e.a, b: 0, c: e.c, d: e.d - e.b, note: `${e.b > 0 ? "Take" : "Add"} ${fmt(Math.abs(e.b))} ${e.b > 0 ? "from" : "to"} both sides` })}>
          Clear the number on the left
        </button>
        <button type="button" className="choice-option viz-button" disabled={e.c !== 0 || e.a === 0 || e.a === 1} onClick={() => push({ a: 1, b: e.b / e.a, c: 0, d: e.d / e.a, note: `Divide both sides by ${fmt(e.a)}` })}>
          Divide by the coefficient
        </button>
        <button type="button" className="choice-option viz-button" onClick={() => setSteps([start])}>
          Start again
        </button>
      </Controls>
      <Readout>
        {left === right
          ? `At x = ${fmt(x)} both sides are ${fmt(left)}: the scale balances${solved ? "" : ", in every line of the table, because each step keeps the solutions"}.`
          : `At x = ${fmt(x)} the sides are ${fmt(left)} and ${fmt(right)}, so the scale tips. ${solved ? `The last line says the balancing value is ${fmt(e.d)}.` : "Use the buttons to solve, or hunt for the balancing x by hand."}`}
        {e.a === 0 && e.c === 0 ? (e.b === e.d ? " Every x balances: this equation is true for all x." : " No x can balance: the x terms have vanished and the numbers disagree.") : ""}
      </Readout>
    </Viz>
  );
}
