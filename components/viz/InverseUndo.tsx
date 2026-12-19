"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz, gcd } from "./parts";
import { Plot } from "./plot";
import { num } from "./linalg";

// An F, so that turns and flips can be told apart.
const SHAPE = [
  [0, 0], [0, 3], [2, 3], [2, 2.4], [0.6, 2.4], [0.6, 1.8], [1.6, 1.8], [1.6, 1.2], [0.6, 1.2], [0.6, 0],
];

type S = { x: (v: number) => number; y: (v: number) => number };
const path = (m: number[][], s: S) => SHAPE.map(([x, y]) => `${s.x(m[0][0] * x + m[0][1] * y)},${s.y(m[1][0] * x + m[1][1] * y)}`).join(" ");

/** Strang 1.6 (note 5) and Lay 2.2 (theorem 4): A moves the F, A⁻¹ brings it back, unless ad − bc = 0. */
export function InverseUndo() {
  const [a, setA] = useState(2);
  const [b, setB] = useState(1);
  const [c, setC] = useState(1);
  const [d, setD] = useState(1);
  const [undo, setUndo] = useState(false);
  const A = [[a, b], [c, d]];
  const D = a * d - b * c;
  const inv = D !== 0 ? [[d / D, -b / D], [-c / D, a / D]] : null;
  const fr = (x: number) => {
    if (Number.isInteger(x)) return num(x);
    const s = x < 0 ? "−" : "";
    const top = Math.round(Math.abs(x) * Math.abs(D));
    const g = gcd(top, Math.abs(D));
    return `${s}${top / g}/${Math.abs(D) / g}`;
  };
  return (
    <Viz label="A moves the F; A⁻¹ brings it back">
      <Controls>
        <Stepper label="a" value={a} min={-3} max={3} onChange={setA} />
        <Stepper label="b" value={b} min={-3} max={3} onChange={setB} />
      </Controls>
      <Controls>
        <Stepper label="c" value={c} min={-3} max={3} onChange={setC} />
        <Stepper label="d" value={d} min={-3} max={3} onChange={setD} />
      </Controls>
      <Controls>
        <button type="button" className="choice-option" aria-pressed={undo} onClick={() => setUndo(!undo)}>
          {undo ? "Hide A⁻¹" : "Apply A⁻¹ to the red F"}
        </button>
      </Controls>
      <Plot xmin={-9} xmax={9} ymin={-9} ymax={9} width={420} height={420} label="The letter F (grey), its image under A (red), and A⁻¹ applied to that image (green).">
        {(s) => (
          <>
            <polygon points={path([[1, 0], [0, 1]], s)} fill="currentColor" fillOpacity={0.12} stroke="currentColor" strokeOpacity={0.5} />
            <polygon points={path(A, s)} fill="var(--error)" fillOpacity={0.2} stroke="var(--error)" strokeWidth={2} />
            {undo && inv ? <polygon points={path([[1, 0], [0, 1]], s)} fill="none" stroke="var(--success)" strokeWidth={3} strokeDasharray="6 4" /> : null}
          </>
        )}
      </Plot>
      <p className="mono-line">
        A = [{num(a)} {num(b)}; {num(c)} {num(d)}] · ad − bc = {num(D)}
        {inv ? (
          <>
            <br />
            A⁻¹ = {Math.abs(D) === 1 ? "" : `(1/${num(D)}) [${num(d)} ${num(-b)}; ${num(-c)} ${num(a)}] = `}[{fr(inv[0][0])} {fr(inv[0][1])}; {fr(inv[1][0])} {fr(inv[1][1])}]
          </>
        ) : null}
      </p>
      <Readout>
        {inv
          ? undo
            ? "A⁻¹ takes every point of the red F back to where it started: the green outline sits exactly on the grey F. Doing A and then A⁻¹ is doing nothing, A⁻¹A = I."
            : `ad − bc = ${num(D)} is not zero, so the red F is a genuine (stretched, sheared or flipped) copy, and no two points landed in the same place. ${D < 0 ? "The negative sign means the F has been flipped. " : ""}Press the button to undo A.`
          : a === 0 && b === 0 && c === 0 && d === 0
            ? "The zero matrix sends the whole plane to the origin. Nothing can undo that."
            : "ad − bc = 0: the columns of A lie on one line, and A flattens the whole plane onto that line. Different points of the F have landed on the same point, so no matrix can send them back to different places. A has no inverse."}
      </Readout>
    </Viz>
  );
}
