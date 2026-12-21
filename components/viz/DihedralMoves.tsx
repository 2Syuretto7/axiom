"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz, gcd } from "./parts";

const mod = (a: number, n: number) => ((a % n) + n) % n;

/** The permutation of the vertices 1..n made by r^k s^f, in cycle notation. */
function cycles(n: number, k: number, f: number): string {
  const image = (i: number) => mod(k + (f ? -(i - 1) : i - 1), n) + 1;
  const seen = new Set<number>();
  const out: string[] = [];
  for (let i = 1; i <= n; i++) {
    if (seen.has(i)) continue;
    const c: number[] = [];
    let j = i;
    while (!seen.has(j)) {
      seen.add(j);
      c.push(j);
      j = image(j);
    }
    if (c.length > 1) out.push(`(${c.join(" ")})`);
  }
  return out.length ? out.join("") : "the identity";
}

function word(k: number, f: number): string {
  const r = k === 0 ? "" : k === 1 ? "r" : `r${String(k).split("").map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)]).join("")}`;
  const s = f ? "s" : "";
  return r + s || "1";
}

/** Dummit and Foote 1.2, Artin 6.4 and Herstein example 2.2.4: the symmetries of a regular n-gon. Pressing r rotates by 2π/n and pressing s reflects in the line through vertex 1; every product of presses comes out as rᵏ or rᵏs, so there are 2n symmetries, and s r = r⁻¹ s. */
export function DihedralMoves() {
  const [n, setN] = useState(6);
  const [k, setK] = useState(0);
  const [f, setF] = useState(0);
  const [presses, setPresses] = useState<string[]>([]);
  // Applying r or s after the present symmetry g gives r·g or s·g.
  const press = (m: "r" | "s") => {
    if (m === "r") setK((x) => mod(x + 1, n));
    else {
      setK((x) => mod(-x, n));
      setF((y) => 1 - y);
    }
    setPresses((p) => [m, ...p].slice(0, 16));
  };
  const reset = () => {
    setK(0);
    setF(0);
    setPresses([]);
  };
  const W = 300;
  const c = W / 2;
  const R = 110;
  const pos = (j: number) => {
    const a = Math.PI / 2 - (2 * Math.PI * j) / n;
    return [c + R * Math.cos(a), c - R * Math.sin(a)];
  };
  const corners = Array.from({ length: n }, (_, j) => pos(j));
  const order = f ? 2 : n / gcd(n, k);
  // Where label i sits now: position k ± (i - 1).
  const labelAt = (i: number) => pos(mod(k + (f ? -(i - 1) : i - 1), n));
  const axis = [pos(0), [2 * c - pos(0)[0], 2 * c - pos(0)[1]]];
  return (
    <Viz label="the symmetries of a regular polygon">
      <Controls>
        <Stepper
          label="n"
          value={n}
          min={3}
          max={9}
          onChange={(v) => {
            setN(v);
            setK(0);
            setF(0);
            setPresses([]);
          }}
        />
        <button type="button" className="choice-option viz-button" onClick={() => press("r")}>
          Apply r
        </button>
        <button type="button" className="choice-option viz-button" onClick={() => press("s")}>
          Apply s
        </button>
        <button type="button" className="choice-option viz-button" onClick={reset}>
          Start again
        </button>
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <svg className="geo" viewBox={`0 0 ${W} ${W}`} width={W} height={W} role="img" aria-label={`A regular ${n}-gon after the symmetry ${word(k, f)}`}>
          <line x1={axis[0][0]} y1={axis[0][1]} x2={axis[1][0]} y2={axis[1][1]} stroke="currentColor" strokeDasharray="4 4" opacity={0.35} />
          <polygon points={corners.map((p) => p.join(",")).join(" ")} fill="var(--link)" fillOpacity={0.08} stroke="currentColor" strokeWidth={1.5} />
          {Array.from({ length: n }, (_, idx) => {
            const i = idx + 1;
            const [x, y] = labelAt(i);
            const dx = x - c;
            const dy = y - c;
            const L = Math.hypot(dx, dy);
            return (
              <g key={i}>
                <circle cx={x} cy={y} r={i === 1 ? 6 : 4} fill={i === 1 ? "var(--error)" : "currentColor"} />
                <text x={x + (dx / L) * 18} y={y + (dy / L) * 18 + 5} textAnchor="middle" fontSize={15} fill="currentColor">
                  {i}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <Readout>
        {`The polygon now shows ${word(k, f)}, of order ${order}. As a permutation of the vertex positions it is ${cycles(n, k, f)}. ${
          presses.length ? `Presses, latest first: ${presses.join(" ")}. ` : ""
        }Whatever you press, the result is rᵏ or rᵏs with 0 ≤ k < ${n}: ${2 * n} symmetries in all. The dashed line is the mirror of s.`}
      </Readout>
    </Viz>
  );
}
