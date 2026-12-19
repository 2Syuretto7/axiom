"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz, gcd } from "./parts";

const U = 60;
const EDGE = 150;
const T = 13;

function harmonic(n: number): [number, number] {
  let p = 0;
  let q = 1;
  for (let k = 1; k <= n; k++) {
    p = p * k + q;
    q = q * k;
    const g = gcd(p, q);
    p /= g;
    q /= g;
  }
  return [p, q];
}

/** Concrete Mathematics 6.3: the harmonic stack of cards, each card 2 units long. */
export function CardOverhang() {
  const [n, setN] = useState(4);
  const H: number[] = [0];
  for (let k = 1; k <= 12; k++) H.push(H[k - 1] + 1 / k);
  const height = n * T + 40;
  const cards = [];
  for (let k = 1; k <= n; k++) {
    const right = EDGE + (H[n] - H[k - 1]) * U;
    const y = (k - 1) * T + 6;
    cards.push(
      <rect key={k} x={right - 2 * U} y={y} width={2 * U} height={T - 2} fill="var(--link)" opacity={0.25 + 0.5 * (k / n)} stroke="var(--link)" />,
    );
    const cg = EDGE + (H[n] - H[k]) * U;
    cards.push(<line key={`g${k}`} x1={cg} x2={cg} y1={6} y2={y + T - 2} stroke="currentColor" strokeDasharray="2 3" opacity={0.35} />);
  }
  const [p, q] = harmonic(n);
  const width = EDGE + (H[n] + 0.3) * U;
  return (
    <Viz label="Overhanging cards">
      <Controls>
        <Stepper label="cards" value={n} min={1} max={12} onChange={setN} />
      </Controls>
      <svg viewBox={`0 0 ${Math.max(width, 380)} ${height}`} style={{ width: "100%", maxWidth: 560, display: "block", margin: "0 auto" }} aria-label={`${n} cards stacked with overhang H_${n}`}>
        {cards}
        <rect x={0} y={n * T + 6} width={EDGE} height={24} fill="currentColor" opacity={0.15} stroke="currentColor" />
        <line x1={EDGE} x2={EDGE} y1={0} y2={height} stroke="currentColor" opacity={0.5} />
        <line x1={EDGE} x2={EDGE + H[n] * U} y1={n * T + 20} y2={n * T + 20} stroke="var(--link)" strokeWidth={2} />
        <text x={EDGE + 4} y={n * T + 34} fontSize={11} fill="currentColor">
          {`overhang H_${n}`}
        </text>
      </svg>
      <Readout>
        {`Each card is 2 units long. The card k from the top sticks out 1/k unit beyond the one below it, so the centre of gravity of the top k cards (dotted lines) sits exactly above the edge of card k + 1, with the table as card n + 1. Overhang H_${n} = ${p}/${q} ≈ ${H[n].toFixed(4)} units = ${(H[n] / 2).toFixed(3)} cardlengths${
          H[n] > 2 ? ", so the top card lies entirely beyond the table" : ""
        }. Bounds: ln ${n} = ${Math.log(n).toFixed(4)} ${n > 1 ? "<" : "≤"} H_${n} ≤ ln ${n} + 1, and ln ${n} + γ + 1/(2·${n}) ≈ ${(Math.log(n) + 0.5772156649 + 1 / (2 * n)).toFixed(4)}.`}
      </Readout>
    </Viz>
  );
}
