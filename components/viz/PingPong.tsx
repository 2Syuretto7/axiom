"use client";

import { useState } from "react";
import { Controls, Readout, Viz } from "./parts";
import { up } from "./groups";
import { signed } from "./quadratic";
import { Act, r1 } from "./gparts";

type M = [number, number, number, number];
const GENS: Record<string, M> = { A: [1, 2, 0, 1], "A⁻¹": [1, -2, 0, 1], B: [1, 0, 2, 1], "B⁻¹": [1, 0, -2, 1] };
const OPP: Record<string, string> = { A: "A⁻¹", "A⁻¹": "A", B: "B⁻¹", "B⁻¹": "B" };
const times = (p: M, q: M): M => [p[0] * q[0] + p[1] * q[2], p[0] * q[1] + p[1] * q[3], p[2] * q[0] + p[3] * q[2], p[2] * q[1] + p[3] * q[3]];

/** The ping-pong argument: powers of A throw Y into X, powers of B throw X back into Y. */
export function PingPong() {
  const [w, setW] = useState<string[]>([]);
  const pts = w.reduce<[number, number][]>((s, l) => {
    const [x, y] = s[s.length - 1];
    const [a, b, c, d] = GENS[l];
    return [...s, [a * x + b * y, c * x + d * y]];
  }, [[1, 3]]);
  const [x, y] = pts[pts.length - 1];
  const M = w.reduce<M>((s, l) => times(GENS[l], s), [1, 0, 0, 1]);
  const last = w[w.length - 1];
  // Runs of the same letter, so that the readout can count throws.
  const runs = w.reduce<[string, number][]>((s, l) => {
    const [g, e] = [l[0], l.length > 1 ? -1 : 1];
    return s.length && s[s.length - 1][0] === g ? [...s.slice(0, -1), [g, s[s.length - 1][1] + e]] : [...s, [g, e]];
  }, []);
  const word = [...runs].reverse().map(([g, e]) => g + (e === 1 ? "" : up(e))).join("") || "1";
  const dir = ([u, v]: [number, number]) => {
    const l = Math.hypot(u, v);
    return [r1(160 + (110 * u) / l), r1(160 - (110 * v) / l)];
  };
  const inX = Math.abs(x) > Math.abs(y);
  return (
    <Viz label="ping-pong with two matrices">
      <Controls>
        {Object.keys(GENS).map((g) => (
          <Act key={g} onClick={() => setW((v) => [...v, g])} disabled={last === OPP[g] || w.length > 11}>
            Apply {g}
          </Act>
        ))}
        <Act onClick={() => setW([])} disabled={!w.length}>
          Start again
        </Act>
      </Controls>
      <svg viewBox="0 0 320 320" width={320} height={320} role="img" aria-label={`The direction of the point (${x}, ${y})`}>
        <path d="M160 160 L320 0 V320 Z M160 160 L0 0 V320 Z" fill="var(--link)" fillOpacity={0.2} />
        <path d="M160 160 L0 0 H320 Z M160 160 L0 320 H320 Z" fill="var(--error)" fillOpacity={0.16} />
        <circle cx={160} cy={160} r={110} fill="none" stroke="currentColor" strokeOpacity={0.4} />
        <text x={296} y={165} fontSize={18} fill="currentColor">X</text>
        <text x={12} y={165} fontSize={18} fill="currentColor">X</text>
        <text x={154} y={24} fontSize={18} fill="currentColor">Y</text>
        <text x={154} y={312} fontSize={18} fill="currentColor">Y</text>
        {pts.slice(0, -1).map((p, i) => {
          const [a, b] = dir(p);
          return <circle key={i} cx={a} cy={b} r={4} fill="currentColor" opacity={0.5} />;
        })}
        <line x1={160} y1={160} x2={dir([x, y])[0]} y2={dir([x, y])[1]} stroke="currentColor" strokeWidth={2} />
        <circle cx={dir([x, y])[0]} cy={dir([x, y])[1]} r={8} fill={inX ? "var(--link)" : "var(--error)"} />
      </svg>
      <Readout>
        The word {word} is the matrix with rows ({signed(M[0])}, {signed(M[1])}) and ({signed(M[2])}, {signed(M[3])}), and it sends (1, 3) to ({signed(x)}, {signed(y)}), in {inX ? "X, where |x| > |y|" : "Y, where |x| < |y|"}. The picture shows only the direction of the point. {w.length ? (last[0] === "A" ? "The last letter was a power of A, so the point must be in X." : "The last letter was a power of B, so the point must be in Y.") : "Press A first: it throws the point from Y into X."} {w.length && M.join() !== "1,0,0,1" ? "This reduced word is not the identity, and no reduced word but the empty one ever is." : ""}
      </Readout>
    </Viz>
  );
}
