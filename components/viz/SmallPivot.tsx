"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** Round to three significant figures, as Strang's "extremely weak computer" does. */
const fl = (x: number) => (x === 0 ? 0 : Number(x.toPrecision(3)));
const show = (x: number) => {
  if (x === 0) return "0";
  const a = Math.abs(x);
  const sign = x < 0 ? "−" : "";
  if (a >= 1e5 || a < 1e-3) {
    const e = Math.floor(Math.log10(a));
    const m = fl(a / 10 ** e);
    return `${sign}${m} × 10^${e < 0 ? "−" : ""}${Math.abs(e)}`;
  }
  return `${sign}${fl(a)}`;
};

/** Strang 1.7 (1O, 1P): a tiny pivot ruins elimination in three-digit arithmetic; partial pivoting rescues it. */
export function SmallPivot() {
  const [k, setK] = useState(4);
  const [pivot, setPivot] = useState(false);
  const eps = 10 ** -k;
  const exactU = 1 / (1 - eps);
  const exactV = (1 - 2 * eps) / (1 - eps);
  const lines: string[] = [];
  let u: number;
  let v: number;
  if (!pivot) {
    const l = fl(1 / eps);
    const a22 = fl(1 - fl(l * 1));
    const b2 = fl(2 - fl(l * 1));
    lines.push(`pivot ε = ${show(eps)}, multiplier ℓ = 1/ε = ${show(l)}`);
    lines.push(`row 2 − ℓ·row 1:  ${show(a22)} v = ${show(b2)}`);
    v = fl(b2 / a22);
    u = fl(fl(1 - v) / eps);
    lines.push(`v = ${show(v)},  then εu = 1 − v gives u = ${show(u)}`);
  } else {
    const l = fl(eps);
    const a22 = fl(1 - fl(l * 1));
    const b2 = fl(1 - fl(l * 2));
    lines.push(`exchange rows: pivot 1, multiplier ℓ = ε = ${show(l)}`);
    lines.push(`row 2 − ℓ·row 1:  ${show(a22)} v = ${show(b2)}`);
    v = fl(b2 / a22);
    u = fl(2 - v);
    lines.push(`v = ${show(v)},  then u + v = 2 gives u = ${show(u)}`);
  }
  const bad = Math.abs(u - exactU) > 0.01;
  return (
    <Viz label="A small pivot in three-digit arithmetic">
      <p className="mono-line">
        εu + v = 1
        <br />u + v = 2
      </p>
      <Controls>
        <Stepper label="k, where ε = 10^−k" value={k} min={1} max={8} onChange={setK} />
        <button type="button" className="choice-option" aria-pressed={pivot} onClick={() => setPivot(!pivot)}>
          {pivot ? "Partial pivoting on" : "Partial pivoting off"}
        </button>
      </Controls>
      <p className="mono-line">
        {lines.map((t, i) => (
          <span key={i}>
            {t}
            <br />
          </span>
        ))}
        <span className={bad ? undefined : "hot"}>
          computed (u, v) = ({show(u)}, {show(v)}) · true (u, v) = ({exactU.toFixed(5)}, {exactV.toFixed(5)})
        </span>
      </p>
      <Readout>
        {bad
          ? `Every number is kept to three significant figures. The huge multiplier ${show(1 / eps)} wipes out the 1s in row 2, v comes out as 1 (nearly right), and then dividing 1 − v by the tiny pivot turns a small error in v into a total error in u. The matrix is not to blame: it is far from singular. The algorithm is.`
          : pivot
            ? "With the larger entry 1 as pivot, the multiplier is ε, which is at most 1 in size. Rounding errors stay small, and both u and v are right to three figures. This is partial pivoting: always choose the largest available pivot in the column."
            : "With ε this large, three figures are still enough. Make ε smaller and watch u."}
      </Readout>
    </Viz>
  );
}
