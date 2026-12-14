"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";
import { polyString, sup, trimPoly } from "./poly";

const term = (a: number, k: number) => (k === 0 ? fmt(a) : `${a === 1 ? "" : a === -1 ? "−" : fmt(a)}x${k > 1 ? sup(k) : ""}`);

export function PolyGrid() {
  const [p, setP] = useState([1, 2, 1]); // 1 + 2x + x²
  const [q, setQ] = useState([-3, 1, 0]); // −3 + x
  const P = trimPoly(p);
  const Q = trimPoly(q);
  const prod = Array(P.length + Q.length - 1).fill(0);
  P.forEach((a, i) => Q.forEach((b, j) => (prod[i + j] += a * b)));
  const tones = ["tone-a", "tone-b", "tone-c", "tone-d", "tone-e"];
  const setAt = (arr: number[], set: (v: number[]) => void, k: number) => (v: number) => set(arr.map((x, i) => (i === k ? v : x)));
  const degP = P.length - 1;
  const degQ = Q.length - 1;
  const zeroP = P.length === 1 && P[0] === 0;
  const zeroQ = Q.length === 1 && Q[0] === 0;

  return (
    <Viz>
      <Controls>
        <span className="mono-line">P:</span>
        {[2, 1, 0].map((k) => (
          <Stepper key={k} label={k === 0 ? "const" : `x${k > 1 ? sup(k) : ""}`} value={p[k]} min={-5} max={5} onChange={setAt(p, setP, k)} format={fmt} />
        ))}
      </Controls>
      <Controls>
        <span className="mono-line">Q:</span>
        {[2, 1, 0].map((k) => (
          <Stepper key={k} label={k === 0 ? "const" : `x${k > 1 ? sup(k) : ""}`} value={q[k]} min={-5} max={5} onChange={setAt(q, setQ, k)} format={fmt} />
        ))}
      </Controls>
      <p className="mono-line">
        ({polyString(P)})({polyString(Q)})
      </p>
      <table className="viz-table">
        <thead>
          <tr>
            <th>×</th>
            {Q.map((b, j) => (b === 0 ? null : <th key={j}>{term(b, j)}</th>))}
          </tr>
        </thead>
        <tbody>
          {P.map((a, i) =>
            a === 0 ? null : (
              <tr key={i}>
                <th>{term(a, i)}</th>
                {Q.map((b, j) => (b === 0 ? null : <td key={j} className={`num ${tones[(i + j) % 5]}`}>{term(a * b, i + j)}</td>))}
              </tr>
            ),
          )}
        </tbody>
      </table>
      <p className="mono-line">
        = <span className="hot">{polyString(trimPoly(prod))}</span>
      </p>
      <Readout>
        Every term of P meets every term of Q once. Cells of the same colour have the same power of x, and they are added to give one coefficient of the product.{" "}
        {zeroP || zeroQ ? "One factor is the zero polynomial, so the product is zero." : `The degrees add: ${degP} + ${degQ} = ${degP + degQ}, because the leading terms ${term(P[degP], degP)} and ${term(Q[degQ], degQ)} multiply to ${term(P[degP] * Q[degQ], degP + degQ)}, which nothing else can cancel.`}
      </Readout>
    </Viz>
  );
}
