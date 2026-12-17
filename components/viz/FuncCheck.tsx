"use client";

import { useState } from "react";
import { Readout, Viz } from "./parts";

type M = boolean[][];
const A = [1, 2, 3, 4];
const B = ["a", "b", "c"];
const make = (pairs: [number, string][]): M => A.map((x) => B.map((y) => pairs.some(([p, q]) => p === x && q === y)));

const PRESETS: { name: string; m: M }[] = [
  { name: "a function", m: make([[1, "b"], [2, "a"], [3, "b"], [4, "c"]]) },
  { name: "an input missed", m: make([[1, "b"], [2, "a"], [4, "c"]]) },
  { name: "two outputs", m: make([[1, "b"], [2, "a"], [2, "c"], [3, "b"], [4, "c"]]) },
  { name: "constant", m: make([[1, "a"], [2, "a"], [3, "a"], [4, "a"]]) },
];

/** A relation from A = {1, 2, 3, 4} to B = {a, b, c}: is it a function from A to B? */
export function FuncCheck() {
  const [m, setM] = useState<M>(PRESETS[0].m);
  const flip = (i: number, j: number) => setM(m.map((row, a) => row.map((v, b) => (a === i && b === j ? !v : v))));
  const outs = A.map((_, i) => B.filter((_, j) => m[i][j]));
  const isFn = outs.every((o) => o.length === 1);
  const ran = B.filter((_, j) => A.some((_, i) => m[i][j]));
  const dom = A.filter((_, i) => outs[i].length > 0);
  const W = 300;
  const H = 230;
  const ay = (i: number) => 40 + i * 50;
  const by = (j: number) => 65 + j * 50;
  return (
    <Viz>
      <div className="choice" role="group" aria-label="Start from">
        {PRESETS.map((p) => (
          <button key={p.name} type="button" className="choice-option" onClick={() => setM(p.m)}>
            {p.name}
          </button>
        ))}
      </div>
      <div className="cmp-grids">
        <table className="q-grid cmp-grid">
          <caption>Pairs (x, y): row x, column y. Tap to change.</caption>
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
                    <button type="button" className="q-cell cmp-cell" aria-pressed={m[i][j]} aria-label={`(${x}, ${y}) ${m[i][j] ? "in" : "not in"} f`} onClick={() => flip(i, j)}>
                      {m[i][j] ? "in" : ""}
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Arrow diagram from A to B" style={{ width: "100%", maxWidth: W }}>
          <defs>
            <marker id="fc-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill="var(--link)" />
            </marker>
          </defs>
          <text x={60} y={16} textAnchor="middle" className="geo-small">
            A
          </text>
          <text x={240} y={16} textAnchor="middle" className="geo-small">
            B
          </text>
          {A.map((_, i) =>
            B.map((_, j) =>
              m[i][j] ? <line key={`${i}${j}`} x1={73} y1={ay(i)} x2={225} y2={by(j)} stroke="var(--link)" strokeWidth={1.8} markerEnd="url(#fc-head)" /> : null,
            ),
          )}
          {A.map((x, i) => (
            <g key={x}>
              <circle cx={60} cy={ay(i)} r={12} fill="var(--canvas)" stroke={outs[i].length === 1 ? "currentColor" : "var(--error)"} strokeWidth={outs[i].length === 1 ? 1.5 : 2.5} />
              <text x={60} y={ay(i) + 4} textAnchor="middle" className="geo-small">
                {x}
              </text>
            </g>
          ))}
          {B.map((y, j) => (
            <g key={y}>
              <circle cx={240} cy={by(j)} r={12} fill="var(--canvas)" stroke="currentColor" strokeWidth={1.5} />
              <text x={240} y={by(j) + 4} textAnchor="middle" className="geo-small">
                {y}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <ul className="q-list hs-list">
        {A.map((x, i) => (
          <li key={x}>
            <span className="q-formula">input {x}</span>
            <span className={`q-why${outs[i].length === 1 ? "" : " q-false"}`}>
              {outs[i].length === 0 ? "no output: fails existence" : outs[i].length === 1 ? `exactly one output, f(${x}) = ${outs[i][0]}` : `outputs ${outs[i].join(" and ")}: fails uniqueness`}
            </span>
          </li>
        ))}
      </ul>
      <Readout>
        {isFn
          ? `This is a function from A to B: every input has exactly one arrow leaving it. Its range is {${ran.join(", ")}}${ran.length < B.length ? ", which is not all of B; that is allowed" : ""}.`
          : `Not a function from A to B: the inputs with a red ring need exactly one arrow each. As a relation, its domain is {${dom.join(", ")}} and its range is {${ran.join(", ")}}.`}
      </Readout>
    </Viz>
  );
}
