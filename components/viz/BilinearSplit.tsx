"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { Arrow } from "./VectorSum";

const deg = Math.PI / 180;

/** Munkres sections 26 and 27, Spivak chapter 4: a 2-tensor on R² is f(x, y) = xᵀAy with A = [f(eᵢ, eⱼ)]. It splits into a symmetric part and an alternating part; the alternating part is a multiple of det[x y], the signed area of the parallelogram on x and y, and f is alternating exactly when A is antisymmetric. */
export function BilinearSplit() {
  const [a11, setA11] = useState(1);
  const [a12, setA12] = useState(2);
  const [a21, setA21] = useState(0);
  const [a22, setA22] = useState(-1);
  const [tx, setTx] = useState(15);
  const [ty, setTy] = useState(105);
  const x = [1.6 * Math.cos(tx * deg), 1.6 * Math.sin(tx * deg)];
  const y = [1.3 * Math.cos(ty * deg), 1.3 * Math.sin(ty * deg)];
  const f = (u: number[], v: number[]) => u[0] * (a11 * v[0] + a12 * v[1]) + u[1] * (a21 * v[0] + a22 * v[1]);
  const fxy = f(x, y);
  const fyx = f(y, x);
  const det = x[0] * y[1] - x[1] * y[0];
  const c = (a12 - a21) / 2;
  const alternating = a11 === 0 && a22 === 0 && a12 === -a21;
  const symmetric = a12 === a21;
  return (
    <Viz label="A 2-tensor and its alternating part">
      <Controls>
        <Stepper label="f(e₁, e₁)" value={a11} min={-3} max={3} step={1} onChange={setA11} />
        <Stepper label="f(e₁, e₂)" value={a12} min={-3} max={3} step={1} onChange={setA12} />
        <Stepper label="f(e₂, e₁)" value={a21} min={-3} max={3} step={1} onChange={setA21} />
        <Stepper label="f(e₂, e₂)" value={a22} min={-3} max={3} step={1} onChange={setA22} />
        <Stepper label="angle of x" value={tx} min={0} max={345} step={15} onChange={setTx} format={(v) => `${v}°`} />
        <Stepper label="angle of y" value={ty} min={0} max={345} step={15} onChange={setTy} format={(v) => `${v}°`} />
      </Controls>
      <Plot xmin={-2} xmax={2} ymin={-2} ymax={2} width={380} height={380} label={`Vectors x at ${tx} degrees and y at ${ty} degrees, with the parallelogram they span; its signed area det[x y] is ${fmt(det, 3)}.`}>
        {(s) => (
          <>
            <path
              d={`M${s.x(0)},${s.y(0)}L${s.x(x[0])},${s.y(x[1])}L${s.x(x[0] + y[0])},${s.y(x[1] + y[1])}L${s.x(y[0])},${s.y(y[1])}Z`}
              fill={det >= 0 ? "var(--success)" : "var(--error)"}
              fillOpacity={0.2}
            />
            <Arrow s={s} x0={0} y0={0} x1={x[0]} y1={x[1]} color="var(--link)" />
            <Arrow s={s} x0={0} y0={0} x1={y[0]} y1={y[1]} color="var(--error)" />
          </>
        )}
      </Plot>
      <Readout>
        {`f(x, y) = ${fmt(fxy, 3)} and f(y, x) = ${fmt(fyx, 3)}. The symmetric part ½(f(x, y) + f(y, x)) = ${fmt((fxy + fyx) / 2, 3)}; the alternating part ½(f(x, y) − f(y, x)) = ${fmt((fxy - fyx) / 2, 3)}, which is ${fmt(c, 2)} × det[x y] = ${fmt(c, 2)} × ${fmt(det, 3)}. ${alternating ? "Here A is antisymmetric with zero diagonal, so f itself is alternating: f = f(e₁, e₂)·det, and swapping x and y changes its sign." : symmetric ? "Here A is symmetric, so f(x, y) = f(y, x) and the alternating part is zero." : "f is neither symmetric nor alternating."}`}
      </Readout>
    </Viz>
  );
}
