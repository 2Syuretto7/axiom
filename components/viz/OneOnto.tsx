"use client";

import { useState } from "react";
import { Readout, Stepper, Viz } from "./parts";

const LETTERS = ["a", "b", "c", "d", "e"];
const choose = (n: number, k: number) => {
  let r = 1;
  for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1);
  return Math.round(r);
};
const surjections = (m: number, n: number) => {
  let s = 0;
  for (let k = 0; k <= n; k++) s += (k % 2 ? -1 : 1) * choose(n, k) * (n - k) ** m;
  return s;
};
const injections = (m: number, n: number) => {
  let r = 1;
  for (let i = 0; i < m; i++) r *= n - i;
  return Math.max(r, 0);
};

/** A function from A = {1, ..., m} to B = {a, ...}: tap to choose f(x); is it one-to-one, onto, both? */
export function OneOnto() {
  const [m, setM] = useState(4);
  const [n, setN] = useState(3);
  const [f, setF] = useState<number[]>([1, 0, 1, 2, 0]);
  const A = Array.from({ length: m }, (_, i) => i + 1);
  const B = LETTERS.slice(0, n);
  const val = A.map((_, i) => Math.min(f[i], n - 1));
  const set = (i: number, j: number) => setF(f.map((v, k) => (k === i ? j : v)));

  let clash: [number, number] | null = null;
  for (let i = 0; i < m && !clash; i++) for (let k = i + 1; k < m && !clash; k++) if (val[i] === val[k]) clash = [i + 1, k + 1];
  const missed = B.filter((_, j) => !val.includes(j));
  const one = !clash;
  const onto = missed.length === 0;

  const W = 300;
  const H = 40 + 50 * Math.max(m, n);
  const ay = (i: number) => 40 + i * 50 + ((Math.max(m, n) - m) * 50) / 2;
  const by = (j: number) => 40 + j * 50 + ((Math.max(m, n) - n) * 50) / 2;

  return (
    <Viz>
      <div className="viz-controls">
        <Stepper label="size of A" value={m} min={1} max={5} onChange={setM} />
        <Stepper label="size of B" value={n} min={1} max={5} onChange={setN} />
      </div>
      <div className="cmp-grids">
        <table className="q-grid cmp-grid">
          <caption>Row x: tap the square under f(x).</caption>
          <thead>
            <tr>
              <th scope="col" />
              {B.map((y) => (
                <th key={y} scope="col">
                  {y}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {A.map((x, i) => (
              <tr key={x}>
                <th scope="row">{x}</th>
                {B.map((y, j) => (
                  <td key={y}>
                    <button type="button" className="q-cell cmp-cell" aria-pressed={val[i] === j} aria-label={`f(${x}) = ${y}`} onClick={() => set(i, j)}>
                      {val[i] === j ? "in" : ""}
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Arrow diagram of f" style={{ width: "100%", maxWidth: W }}>
          <defs>
            <marker id="oo-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill="var(--link)" />
            </marker>
          </defs>
          <text x={60} y={16} textAnchor="middle" className="geo-small">
            A
          </text>
          <text x={240} y={16} textAnchor="middle" className="geo-small">
            B
          </text>
          {A.map((_, i) => (
            <line key={i} x1={73} y1={ay(i)} x2={225} y2={by(val[i])} stroke="var(--link)" strokeWidth={1.8} markerEnd="url(#oo-head)" />
          ))}
          {A.map((x, i) => {
            const bad = clash && (clash[0] === x || clash[1] === x);
            return (
              <g key={x}>
                <circle cx={60} cy={ay(i)} r={12} fill="var(--canvas)" stroke={bad ? "var(--error)" : "currentColor"} strokeWidth={bad ? 2.5 : 1.5} />
                <text x={60} y={ay(i) + 4} textAnchor="middle" className="geo-small">
                  {x}
                </text>
              </g>
            );
          })}
          {B.map((y, j) => {
            const bad = missed.includes(y);
            return (
              <g key={y}>
                <circle cx={240} cy={by(j)} r={12} fill="var(--canvas)" stroke={bad ? "var(--error)" : "currentColor"} strokeWidth={bad ? 2.5 : 1.5} strokeDasharray={bad ? "4 3" : undefined} />
                <text x={240} y={by(j) + 4} textAnchor="middle" className="geo-small">
                  {y}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <ul className="q-list hs-list">
        <li>
          <span className="q-formula">One-to-one</span>
          <span className={`q-why${one ? "" : " q-false"}`}>{one ? "yes: different inputs, different outputs" : `no: f(${clash![0]}) = f(${clash![1]}) = ${B[val[clash![0] - 1]]}`}</span>
        </li>
        <li>
          <span className="q-formula">Onto</span>
          <span className={`q-why${onto ? "" : " q-false"}`}>{onto ? "yes: every element of B is hit" : `no: nothing is sent to ${missed.join(" or ")}`}</span>
        </li>
        <li>
          <span className="q-formula">Bijection</span>
          <span className={`q-why${one && onto ? "" : " q-false"}`}>{one && onto ? "yes: one-to-one and onto" : "no"}</span>
        </li>
      </ul>
      <Readout>
        {m > n ? `With ${m} inputs and only ${n} outputs, no function can be one-to-one: that is the pigeonhole principle. ` : ""}
        {m < n ? `With ${m} inputs and ${n} outputs, no function can be onto. ` : ""}
        Of the {n ** m} functions from A to B, {injections(m, n)} are one-to-one and {surjections(m, n)} are onto.
      </Readout>
    </Viz>
  );
}
