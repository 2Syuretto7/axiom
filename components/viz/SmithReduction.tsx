"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { gcd } from "./groups";
import { Act, r1 } from "./gparts";

/** Rows (a b), (c d); the columns are the relations. */
type M = [number, number, number, number];
const START: Record<string, M> = { "(2 6; 4 6)": [2, 6, 4, 6], "(3 1; −1 2)": [3, 1, -1, 2], "(4 2; 2 4)": [4, 2, 2, 4], "(2 4; 3 6)": [2, 4, 3, 6] };
type Op = { name: string; what: "row" | "column"; to: (m: M) => M };
const addCol = (i: 0 | 1, k: number): Op => ({ name: `C${"₁₂"[i]} ${k < 0 ? "−" : "+"} ${Math.abs(k) === 1 ? "" : Math.abs(k)}C${"₂₁"[i]}`, what: "column", to: ([a, b, c, d]) => (i ? [a, b + k * a, c, d + k * c] : [a + k * b, b, c + k * d, d]) });
const addRow = (i: 0 | 1, k: number): Op => ({ name: `R${"₁₂"[i]} ${k < 0 ? "−" : "+"} ${Math.abs(k) === 1 ? "" : Math.abs(k)}R${"₂₁"[i]}`, what: "row", to: ([a, b, c, d]) => (i ? [a, b, c + k * a, d + k * b] : [a + k * c, b + k * d, c, d]) });
const swapC: Op = { name: "swap columns", what: "column", to: ([a, b, c, d]) => [b, a, d, c] };
const swapR: Op = { name: "swap rows", what: "row", to: ([a, b, c, d]) => [c, d, a, b] };
const negate: Op = { name: "negate row 2", what: "row", to: ([a, b, c, d]) => [a, b, -c, -d] };
const negateFirst: Op = { name: "negate row 1", what: "row", to: ([a, b, c, d]) => [-a, -b, c, d] };

/** The next move of the reduction: smallest entry to the corner, then clear its row and column. */
function next(m: M): Op | null {
  const [a, b, c, d] = m;
  const least = Math.min(...m.filter(Boolean).map(Math.abs));
  if (Math.abs(a) !== least) return Math.abs(b) === least ? swapC : Math.abs(c) === least ? swapR : swapR;
  if (a < 0) return negateFirst;
  if (b) return addCol(1, -Math.round(b / a) || -Math.sign(b));
  if (c) return addRow(1, -Math.round(c / a) || -Math.sign(c));
  if (d % a) return addCol(0, 1);
  return d < 0 ? negate : null;
}

/** Artin 14.4: integer row and column operations, and what they do to the lattice of relations. */
export function SmithReduction() {
  const [key, setKey] = useState("(2 6; 4 6)");
  const [log, setLog] = useState<{ m: M; op: string; what: string }[]>([]);
  const m = log.length ? log[log.length - 1].m : START[key];
  const [a, b, c, d] = m;
  const det = Math.abs(a * d - b * c);
  const step = next(m);
  const act = (op: Op) => setLog((l) => [...l, { m: op.to(l.length ? l[l.length - 1].m : START[key]), op: op.name, what: op.what }]);
  const big = m.some((x) => Math.abs(x) > 40);
  const X = (x: number) => r1(170 + x * 20);
  const Y = (y: number) => r1(150 - y * 20);
  const inside = (x: number, y: number) => {
    if (det) return (d * x - b * y) % det === 0 && (a * y - c * x) % det === 0;
    // Rank one: every column is a multiple of one primitive vector's g-fold multiple.
    const g = gcd(gcd(a, b), gcd(c, d));
    const v = a || c ? [a, c] : [b, d];
    const l = gcd(v[0], v[1]);
    const k = v[0] ? (x * l) / v[0] : (y * l) / v[1];
    const content = gcd(...([a || c ? gcd(a, c) : 0, b || d ? gcd(b, d) : 0] as [number, number]));
    return Number.isInteger(k) && x * v[1] === y * v[0] && k % (content || g) === 0;
  };
  const last = log[log.length - 1];
  const cell = { padding: "6px 16px" };
  return (
    <Viz label="reducing a matrix of relations">
      <Controls>
        <Choice label="Matrix" value={key} onChange={(k) => {
          setKey(k);
          setLog([]);
        }} options={Object.keys(START).map((value) => ({ value, label: value }))} />
        <Act onClick={() => step && act(step)} disabled={!step}>
          {step ? `Next step: ${step.name}` : "Diagonal: finished"}
        </Act>
        <Act onClick={() => setLog((l) => l.slice(0, -1))} disabled={!log.length}>
          Undo
        </Act>
      </Controls>
      <div className="gp-chips" role="group" aria-label="Your own move">
        {[addCol(1, -1), addCol(1, 1), addCol(0, -1), addCol(0, 1), addRow(1, -1), addRow(1, 1), addRow(0, -1), addRow(0, 1)].map((op) => (
          <button key={op.name} type="button" className="gp-chip" onClick={() => act(op)} disabled={big}>
            {op.name}
          </button>
        ))}
      </div>
      <table className="gp-table" style={{ fontSize: 18, borderLeft: "2px solid", borderRight: "2px solid", margin: "8px auto" }}>
        <tbody>
          <tr>
            <td style={cell}>{a}</td>
            <td style={cell}>{b}</td>
          </tr>
          <tr>
            <td style={cell}>{c}</td>
            <td style={cell}>{d}</td>
          </tr>
        </tbody>
      </table>
      <svg viewBox="0 0 340 300" width={340} height={300} role="img" aria-label={`The lattice spanned by (${a}, ${c}) and (${b}, ${d}) inside the integer grid`}>
        {det > 0 && <polygon points={[[0, 0], [a, c], [a + b, c + d], [b, d]].map(([x, y]) => `${X(x)},${Y(y)}`).join(" ")} fill="var(--link)" fillOpacity={0.2} />}
        {Array.from({ length: 17 * 15 }, (_, i) => {
          const [x, y] = [(i % 17) - 8, Math.floor(i / 17) - 7];
          return inside(x, y) ? <circle key={i} cx={X(x)} cy={Y(y)} r={5} fill="var(--link)" /> : <circle key={i} cx={X(x)} cy={Y(y)} r={1.8} fill="currentColor" opacity={0.45} />;
        })}
        <line x1={X(0)} y1={Y(0)} x2={X(a)} y2={Y(c)} stroke="var(--error)" strokeWidth={2.5} />
        <line x1={X(0)} y1={Y(0)} x2={X(b)} y2={Y(d)} stroke="var(--success)" strokeWidth={2.5} />
      </svg>
      <Readout>
        {last ? (last.what === "column" ? `${last.op}: a column move picks new generators for the same lattice of relations, so the large dots stay where they are.` : `${last.op}: a row move picks a new basis of ℤ², so the whole picture shears, but the quotient is the same group.`) : "The red and green columns generate the large dots, the relations."} {det ? `The parallelogram has area ${det}, so A = ℤ²/(large dots) has ${det} elements.` : "The two relations are dependent, so A is infinite."} {step ? "" : `Now the matrix is diagonal: A ≅ ${[a, d].filter((x) => x !== 1).map((x) => (x ? `ℤ/${x}` : "ℤ")).join(" × ") || "the trivial group"}.`}
      </Readout>
    </Viz>
  );
}
