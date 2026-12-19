"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

type Node = { n: number; kids: Node[] };
const build = (n: number): Node => ({ n, kids: n < 2 ? [] : [build(n - 1), build(n - 2)] });
const count = (t: Node): number => 1 + t.kids.reduce((s, k) => s + count(k), 0);

type P = { x: number; y: number; n: number; kids: P[] };
function place(t: Node, d: number, c: { i: number }): P {
  if (!t.kids.length) return { x: c.i++, y: d, n: t.n, kids: [] };
  const kids = t.kids.map((k) => place(k, d + 1, c));
  return { x: (kids[0].x + kids[kids.length - 1].x) / 2, y: d, n: t.n, kids };
}

/** The calls made by the recursive Fibonacci algorithm: every value below n is recomputed many times. */
export function FibCallTree() {
  const [n, setN] = useState(5);
  const [hi, setHi] = useState(2);
  const t = build(n);
  const c = { i: 0 };
  const p = place(t, 0, c);
  const leaves = c.i;
  const W = 540;
  const H = 40 + n * 34;
  const sx = (x: number) => 14 + (leaves > 1 ? (x / (leaves - 1)) * (W - 28) : (W - 28) / 2);
  const sy = (y: number) => 18 + y * 34;
  const calls = count(t);
  const fib = [0, 1];
  for (let i = 2; i <= n + 1; i++) fib.push(fib[i - 1] + fib[i - 2]);
  let times = 0;
  const out: React.ReactNode[] = [];
  const walk = (q: P, key: string) => {
    if (q.n === hi) times++;
    q.kids.forEach((k, i) => {
      out.push(<line key={`${key}e${i}`} x1={sx(q.x)} y1={sy(q.y)} x2={sx(k.x)} y2={sy(k.y)} stroke="currentColor" opacity={0.4} />);
      walk(k, `${key}${i}`);
    });
    out.push(
      <g key={`${key}v`}>
        <circle cx={sx(q.x)} cy={sy(q.y)} r={9} fill={q.n === hi ? "var(--link)" : "var(--canvas)"} fillOpacity={q.n === hi ? 0.5 : 1} stroke="currentColor" />
        <text x={sx(q.x)} y={sy(q.y) + 4} fontSize={10} textAnchor="middle" fill="currentColor">
          {q.n}
        </text>
      </g>,
    );
  };
  walk(p, "r");
  return (
    <Viz label="the calls made by recursive Fibonacci">
      <Controls>
        <Stepper
          label="n"
          value={n}
          min={1}
          max={7}
          onChange={(v) => {
            setN(v);
            setHi(Math.min(hi, v));
          }}
        />
        <Stepper label="highlight f" value={hi} min={0} max={n} onChange={setHi} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`call tree for f ${n} with ${calls} calls`} style={{ width: "100%", maxWidth: W }}>
        {out}
      </svg>
      <Readout>
        {`Computing f${n} = ${fib[n]} recursively makes ${calls} calls and ${fib[n + 1] - 1} additions (that is f${n + 1} − 1), and computes f${hi} ${times} time${times === 1 ? "" : "s"}. The iterative method makes ${Math.max(n - 1, 0)} addition${n - 1 === 1 ? "" : "s"}.`}
      </Readout>
    </Viz>
  );
}
