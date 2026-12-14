"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";
import { polyString } from "./poly";

export function SyntheticDivision() {
  const [c, setC] = useState([-6, 1, -4, 1]); // x³ − 4x² + x − 6, constant first
  const [a, setA] = useState(2);
  const [shown, setShown] = useState(1);
  const top = [...c].reverse(); // leading first
  const bottom: number[] = [top[0]];
  const carried: number[] = [0];
  for (let i = 1; i < top.length; i++) {
    carried.push(bottom[i - 1] * a);
    bottom.push(top[i] + bottom[i - 1] * a);
  }
  const n = top.length;
  const done = shown >= n;
  const q = bottom.slice(0, n - 1).reverse();
  const r = bottom[n - 1];
  const set = (k: number) => (v: number) => {
    setC(c.map((x, i) => (i === k ? v : x)));
    setShown(1);
  };

  return (
    <Viz>
      <Controls>
        {[3, 2, 1, 0].map((k) => (
          <Stepper key={k} label={k === 0 ? "const" : k === 1 ? "x" : k === 2 ? "x²" : "x³"} value={c[k]} min={k === 3 ? 1 : -9} max={9} onChange={set(k)} format={fmt} />
        ))}
      </Controls>
      <Controls>
        <Stepper label="divide by x − a, a =" value={a} min={-5} max={5} onChange={(v) => { setA(v); setShown(1); }} format={fmt} />
        <button type="button" className="choice-option viz-button" disabled={done} onClick={() => setShown((s) => s + 1)}>
          Next step
        </button>
        <button type="button" className="choice-option viz-button" onClick={() => setShown(n)}>
          Finish
        </button>
        <button type="button" className="choice-option viz-button" onClick={() => setShown(1)}>
          Start again
        </button>
      </Controls>
      <p className="mono-line">
        ({polyString(c)}) ÷ (x {a < 0 ? `+ ${fmt(-a)}` : `− ${fmt(a)}`})
      </p>
      <table className="viz-table synthetic">
        <tbody>
          <tr>
            <td className="num hot">{fmt(a)}</td>
            {top.map((t, i) => (
              <td key={i} className="num">{fmt(t)}</td>
            ))}
          </tr>
          <tr>
            <td />
            {carried.map((t, i) => (
              <td key={i} className="num">{i === 0 || i >= shown ? "" : fmt(t)}</td>
            ))}
          </tr>
          <tr className="now">
            <td />
            {bottom.map((t, i) => (
              <td key={i} className={`num ${i === n - 1 ? "tone-b" : ""}`}>{i < shown ? fmt(t) : ""}</td>
            ))}
          </tr>
        </tbody>
      </table>
      <p className="mono-line">
        {done ? (
          <>
            quotient <span className="hot">{polyString(q)}</span>, remainder <span className="tone-b">{fmt(r)}</span>
          </>
        ) : (
          "…"
        )}
      </p>
      <Readout>
        {shown === 1
          ? `Bring the leading coefficient ${fmt(top[0])} straight down. Then press Next step.`
          : !done
            ? `Multiply the last number on the bottom row by a = ${fmt(a)} to get ${fmt(carried[shown - 1])}, write it under the next coefficient, and add: ${fmt(top[shown - 1])} + ${carried[shown - 1] < 0 ? `(${fmt(carried[shown - 1])})` : fmt(carried[shown - 1])} = ${fmt(bottom[shown - 1])}.`
            : r === 0
              ? `The remainder is 0, so x − ${fmt(a)} is a factor: ${polyString(c)} = (x ${a < 0 ? `+ ${fmt(-a)}` : `− ${fmt(a)}`})(${polyString(q)}).`
              : `So ${polyString(c)} = (x ${a < 0 ? `+ ${fmt(-a)}` : `− ${fmt(a)}`})(${polyString(q)}) ${r < 0 ? "−" : "+"} ${fmt(Math.abs(r))}.`}
      </Readout>
    </Viz>
  );
}
