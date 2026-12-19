"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve } from "./plot";

const sgn = (n: number) => (n < 0 ? `−${-n}` : String(n));
const f2 = (n: number) => {
  const r = Math.round(n * 100) / 100;
  return r < 0 ? `−${-r}` : String(r);
};

/** Strang 5.1 (trace and determinant, eigenvalues of a 2 by 2 matrix), Lay 5.2 (the characteristic equation), Treil 4.1: the characteristic polynomial λ² − (trace)λ + det and where its roots go. */
export function CharPoly() {
  const [a, setA] = useState(4);
  const [b, setB] = useState(-5);
  const [c, setC] = useState(2);
  const [d, setD] = useState(-3);
  const T = a + d;
  const D = a * d - b * c;
  const disc = T * T - 4 * D;
  const p = (l: number) => l * l - T * l + D;
  const roots =
    disc > 0
      ? [(T - Math.sqrt(disc)) / 2, (T + Math.sqrt(disc)) / 2]
      : disc === 0
        ? [T / 2]
        : [];
  const L = Math.max(
    6,
    ...roots.map((r) => Math.ceil(Math.abs(r)) + 1),
    Math.ceil(Math.abs(T / 2)) + 2,
  );
  const Y = Math.max(
    8,
    Math.ceil(Math.abs(D)) + 2,
    Math.ceil(Math.abs(p(T / 2))) + 2,
  );
  const TD = 10;
  const poly =
    "λ²" +
    (T === 0
      ? ""
      : ` ${T > 0 ? "−" : "+"} ${Math.abs(T) === 1 ? "" : Math.abs(T)}λ`) +
    (D === 0 ? "" : ` ${D < 0 ? "−" : "+"} ${Math.abs(D)}`);

  return (
    <Viz label="The characteristic polynomial of a 2 × 2 matrix">
      <Controls>
        <Stepper
          label="a"
          value={a}
          min={-6}
          max={6}
          onChange={setA}
          format={sgn}
        />
        <Stepper
          label="b"
          value={b}
          min={-6}
          max={6}
          onChange={setB}
          format={sgn}
        />
        <Stepper
          label="c"
          value={c}
          min={-6}
          max={6}
          onChange={setC}
          format={sgn}
        />
        <Stepper
          label="d"
          value={d}
          min={-6}
          max={6}
          onChange={setD}
          format={sgn}
        />
      </Controls>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <Plot
          xmin={-L}
          xmax={L}
          ymin={-Y}
          ymax={Y}
          width={360}
          height={300}
          label="the graph of the characteristic polynomial, with its real roots marked"
        >
          {(s) => (
            <>
              <path
                d={curve(p, -L, L, s)}
                fill="none"
                stroke="var(--link)"
                strokeWidth={2}
              />
              {roots.map((r, i) => (
                <circle
                  key={i}
                  cx={s.x(r)}
                  cy={s.y(0)}
                  r={5}
                  fill="var(--error)"
                />
              ))}
            </>
          )}
        </Plot>
        <Plot
          xmin={-TD}
          xmax={TD}
          ymin={-TD}
          ymax={TD}
          width={300}
          height={300}
          label="the trace–determinant plane, with the parabola det = trace²/4"
        >
          {(s) => (
            <>
              <path
                d={curve((t) => (t * t) / 4, -TD, TD, s)}
                fill="none"
                stroke="currentColor"
                strokeDasharray="4 3"
                opacity={0.7}
              />
              <circle
                cx={s.x(T)}
                cy={s.y(D)}
                r={5}
                fill={disc < 0 ? "var(--success)" : "var(--error)"}
              />
            </>
          )}
        </Plot>
      </div>
      <p style={{ textAlign: "center", fontSize: 14 }}>
        left: p(λ) = det(A − λI) with its real roots · right: the point (trace,
        det); above the dashed parabola the roots are complex
      </p>
      <p className="mono-line" style={{ textAlign: "center" }}>
        A = [{sgn(a)} {sgn(b)}; {sgn(c)} {sgn(d)}] · p(λ) = {poly} · trace² − 4
        det = {sgn(disc)}
      </p>
      <p className="mono-line" style={{ textAlign: "center" }}>
        {disc > 0
          ? `λ = ${f2(roots[0])} and ${f2(roots[1])}`
          : disc === 0
            ? `λ = ${f2(T / 2)}, twice`
            : `λ = ${f2(T / 2)} ± ${f2(Math.sqrt(-disc) / 2)}i`}{" "}
        · sum = {sgn(T)} = trace · product = {sgn(D)} = det
      </p>
      <Readout>
        {disc > 0
          ? "Two real eigenvalues: the parabola crosses the axis twice. Their sum is the trace and their product is the determinant, whatever the off-diagonal entries are."
          : disc === 0
            ? "A repeated eigenvalue: the parabola only touches the axis, and the point sits on the dashed curve. Check whether A − λI has one or two independent null vectors."
            : "No real eigenvalues: the parabola stays above the axis. The roots are a complex conjugate pair, and the matrix turns every real vector."}
      </Readout>
    </Viz>
  );
}
