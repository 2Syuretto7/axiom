"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

export function CompleteSquare({ b: b0 = "6", c: c0 = "5" }: Record<string, string>) {
  const [b, setB] = useState(Number(b0));
  const [c, setC] = useState(Number(c0));
  const h = b / 2;
  const u = 22;
  const X = 6; // the side drawn for x, in units
  const off = 16;
  const size = (X + h) * u + 2 * off;
  const rhs = h * h - c;
  const roots = rhs > 0 ? [-h - Math.sqrt(rhs), -h + Math.sqrt(rhs)] : rhs === 0 ? [-h] : [];

  return (
    <Viz>
      <Controls>
        <Stepper label="b" value={b} min={2} max={10} step={2} onChange={setB} />
        <Stepper label="c" value={c} min={-10} max={30} onChange={setC} format={fmt} />
      </Controls>
      <p className="mono-line">x² + {fmt(b)}x {c < 0 ? "−" : "+"} {fmt(Math.abs(c))} = 0</p>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} style={{ maxWidth: "100%" }} role="img" aria-label={`An x by x square with two strips ${h} wide, and a missing ${h} by ${h} corner`}>
        <rect x={off} y={off} width={X * u} height={X * u} fill="var(--text-faint)" opacity={0.35} stroke="currentColor" />
        <rect x={off + X * u} y={off} width={h * u} height={X * u} fill="var(--link)" opacity={0.45} stroke="currentColor" />
        <rect x={off} y={off + X * u} width={X * u} height={h * u} fill="var(--link)" opacity={0.45} stroke="currentColor" />
        <rect x={off + X * u} y={off + X * u} width={h * u} height={h * u} fill="var(--success)" opacity={0.3} stroke="currentColor" strokeDasharray="4 3" />
        <text x={off + (X * u) / 2} y={off + (X * u) / 2 + 5} textAnchor="middle" fontSize={15} fill="currentColor">x²</text>
        <text x={off + X * u + (h * u) / 2} y={off + (X * u) / 2 + 5} textAnchor="middle" fontSize={12} fill="currentColor">{fmt(h)}x</text>
        <text x={off + (X * u) / 2} y={off + X * u + (h * u) / 2 + 5} textAnchor="middle" fontSize={12} fill="currentColor">{fmt(h)}x</text>
        <text x={off + X * u + (h * u) / 2} y={off + X * u + (h * u) / 2 + 5} textAnchor="middle" fontSize={12} fill="currentColor">{fmt(h * h)}</text>
      </svg>
      <p className="mono-line">
        x² + {fmt(b)}x = (x + {fmt(h)})² − {fmt(h * h)}
      </p>
      <p className="mono-line">
        (x + {fmt(h)})² = {fmt(h * h)} {c < 0 ? "+" : "−"} {fmt(Math.abs(c))} = <span className="hot">{fmt(rhs)}</span>
      </p>
      <p className="mono-line">
        {roots.length === 2 ? <>x = −{fmt(h)} ± √{fmt(rhs)}, that is x = <span className="hot">{fmt(roots[0])}</span> or <span className="hot">{fmt(roots[1])}</span></> : roots.length === 1 ? <>x = <span className="hot">{fmt(roots[0])}</span> only</> : <span className="hot">no real x</span>}
      </p>
      <Readout>
        The square x² and the two strips, each {fmt(h)} wide, make x² + {fmt(b)}x. They nearly form a square of side x + {fmt(h)}: only the green corner, {fmt(h)} by {fmt(h)}, is missing. Adding it completes the square.{" "}
        {rhs > 0 ? `A square equal to ${fmt(rhs)} has two square roots, so there are two solutions.` : rhs === 0 ? "A square equal to 0 forces the bracket to be 0: one solution." : `No real square is negative, so (x + ${fmt(h)})² = ${fmt(rhs)} has no real solution.`}
      </Readout>
    </Viz>
  );
}
