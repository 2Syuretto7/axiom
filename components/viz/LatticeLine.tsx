"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz, gcd } from "./parts";

/** The line ax + by = c through the integer lattice: solutions exist exactly when gcd(a, b) | c, and then they are spaced by (b/d, −a/d). */
export function LatticeLine() {
  const [a, setA] = useState(4);
  const [b, setB] = useState(6);
  const [c, setC] = useState(10);
  const R = 10;
  const d = gcd(a, b);
  const pts: [number, number][] = [];
  for (let x = -R; x <= R; x++) {
    const num = c - a * x;
    if (num % b === 0) {
      const y = num / b;
      if (Math.abs(y) <= R) pts.push([x, y]);
    }
  }
  const W = 300;
  const u = W / (2 * R);
  const X = (x: number) => (x + R) * u;
  const Y = (y: number) => (R - y) * u;
  // Line endpoints at x = ±R.
  const yA = (c - a * -R) / b;
  const yB = (c - a * R) / b;
  const grid = [];
  for (let i = -R; i <= R; i++)
    for (let j = -R; j <= R; j++)
      grid.push(<circle key={`${i},${j}`} cx={X(i)} cy={Y(j)} r={0.9} fill="currentColor" opacity={i === 0 || j === 0 ? 0.5 : 0.25} />);
  const s = (n: number) => (n < 0 ? `−${-n}` : String(n));
  return (
    <Viz label="lattice points on a line">
      <Controls>
        <Stepper label="a" value={a} min={1} max={12} onChange={setA} />
        <Stepper label="b" value={b} min={1} max={12} onChange={setB} />
        <Stepper label="c" value={c} min={-30} max={30} onChange={setC} />
      </Controls>
      <svg viewBox={`-4 -4 ${W + 8} ${W + 8}`} role="img" aria-label={`The line ${a}x + ${b}y = ${c} with ${pts.length} lattice points visible.`} style={{ width: "100%", maxWidth: 340 }}>
        <defs>
          <clipPath id="ll-clip">
            <rect x={0} y={0} width={W} height={W} />
          </clipPath>
        </defs>
        {grid}
        <line x1={X(-R)} y1={Y(yA)} x2={X(R)} y2={Y(yB)} stroke="var(--link)" strokeWidth={1.5} clipPath="url(#ll-clip)" />
        {pts.map(([x, y]) => (
          <circle key={x} cx={X(x)} cy={Y(y)} r={4} fill="var(--link)" />
        ))}
      </svg>
      <p className="mono-line">
        {a}x + {b}y = {s(c)} · gcd = {d} · {c % d === 0 ? `step (${b / d}, ${s(-a / d)})` : "no solutions"}
      </p>
      <Readout>
        {c % d !== 0
          ? `gcd(${a}, ${b}) = ${d} does not divide ${c}, so the line passes between the lattice points and never meets one: every value of ${a}x + ${b}y is a multiple of ${d}.`
          : `gcd(${a}, ${b}) = ${d} divides ${c}, so there are solutions, and they are evenly spaced: each is the last moved by ${b / d} across and ${a / d} down. ${pts.length > 0 ? `Here ${pts.map(([x, y]) => `(${s(x)}, ${s(y)})`).slice(0, 4).join(", ")}${pts.length > 4 ? ", …" : ""} are in view.` : "None happens to fall in this window, but they are there further out."}`}
      </Readout>
    </Viz>
  );
}
