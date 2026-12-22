"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { polyString } from "./poly";
import { fmt } from "./plot";

/** The element a + b√2 + c√3 + d√6 of Q(√2, √3), its images under the four sign changes, and the polynomial with those images as roots. The distinct images are the roots of the minimal polynomial. */
export function ConjugatePolynomial() {
  const [a, setA] = useState(0);
  const [b, setB] = useState(1);
  const [c, setC] = useState(1);
  const [d, setD] = useState(0);
  const images = [
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ].map(([s, t]) => ({ s, t, key: `${b * s},${c * t},${d * s * t}`, v: a + b * s * Math.SQRT2 + c * t * Math.sqrt(3) + d * s * t * Math.sqrt(6) }));
  const distinct = images.filter((x, i) => images.findIndex((y) => y.key === x.key) === i);
  const poly = distinct.reduce<number[]>((f, x) => {
    const out = Array(f.length + 1).fill(0);
    f.forEach((u, i) => {
      out[i + 1] += u;
      out[i] -= u * x.v;
    });
    return out;
  }, [1]).map((u) => Math.round(u));
  const lo = Math.min(-4, ...images.map((x) => x.v)) - 0.6;
  const hi = Math.max(4, ...images.map((x) => x.v)) + 0.6;
  const X = (v: number) => 20 + ((v - lo) / (hi - lo)) * 480;
  const n = distinct.length;
  const term = (k: number, r: string) => (k === 0 ? "" : `${k < 0 ? " − " : " + "}${Math.abs(k) === 1 ? "" : Math.abs(k)}${r}`);
  const name = `${a || ""}${term(b, "√2")}${term(c, "√3")}${term(d, "√6")}`.replace(/^ \+ /, "").replace(/^ − /, "−") || "0";
  return (
    <Viz label="an element and its conjugates">
      <Controls>
        <Stepper label="a" value={a} min={-3} max={3} onChange={setA} />
        <Stepper label="b" value={b} min={-2} max={2} onChange={setB} />
        <Stepper label="c" value={c} min={-2} max={2} onChange={setC} />
        <Stepper label="d" value={d} min={-2} max={2} onChange={setD} />
      </Controls>
      <svg viewBox="0 0 520 90" role="img" aria-label="the conjugates on the number line" style={{ width: "100%", maxWidth: 520, display: "block", margin: "0 auto" }}>
        <line x1={14} x2={506} y1={50} y2={50} stroke="currentColor" opacity={0.5} />
        {Array.from({ length: Math.floor(hi) - Math.ceil(lo) + 1 }, (_, i) => Math.ceil(lo) + i).map((v) => (
          <g key={v}>
            <line x1={X(v)} x2={X(v)} y1={46} y2={54} stroke="currentColor" opacity={0.5} />
            {v % 2 === 0 ? (
              <text x={X(v)} y={72} fontSize={11} textAnchor="middle" fill="currentColor" opacity={0.6}>
                {fmt(v)}
              </text>
            ) : null}
          </g>
        ))}
        {distinct.map((x) => (
          <circle key={x.key} cx={X(x.v)} cy={50} r={6} fill={x === distinct[0] ? "var(--error)" : "var(--link)"} />
        ))}
      </svg>
      <p className="mono-line" style={{ textAlign: "center" }}>
        α = {name} · minimal polynomial {polyString(poly)}
      </p>
      <Readout>
        Changing the signs of √2 and √3 sends α to {n === 1 ? "itself only" : `${n} different numbers`} (red is α itself), and the polynomial with exactly these roots has whole-number coefficients. So α has degree {n} over Q
        {n === 4 ? ", and Q(α) is all of Q(√2, √3)." : n === 2 ? ", and Q(α) is a quadratic field inside Q(√2, √3)." : ": it is rational."}
      </Readout>
    </Viz>
  );
}
