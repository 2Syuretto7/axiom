"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Fn = "square" | "saw" | "tri" | "step";
const TWO_PI = 2 * Math.PI;
const FNS: Record<Fn, { label: string; f: (t: number) => number }> = {
  square: { label: "square wave", f: (t) => (t < Math.PI ? 1 : -1) },
  saw: { label: "f(t) = 2π − t", f: (t) => TWO_PI - t },
  tri: { label: "f(t) = |t − π|", f: (t) => Math.abs(t - Math.PI) },
  step: { label: "step: 1 then 0", f: (t) => (t < Math.PI ? 1 : 0) },
};

// Midpoint rule on [0, 2π]; with an even number of panels no sample falls on the jump at π.
function integrate(g: (t: number) => number, n = 4000): number {
  const h = TWO_PI / n;
  let s = 0;
  for (let i = 0; i < n; i++) s += g((i + 0.5) * h);
  return s * h;
}

const sub = (k: number) =>
  String(k)
    .split("")
    .map((d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)])
    .join("");

/** Strang 3.4 (Fourier series), Lay 6.8: the Fourier coefficients are projections onto orthogonal sines and cosines, and the partial sums are best approximations. */
export function FourierApprox() {
  const [fn, setFn] = useState<Fn>("square");
  const [n, setN] = useState(3);
  const { f } = FNS[fn];

  // a_k = (1/π)(f, cos kt), b_k = (1/π)(f, sin kt); the constant term is a₀/2.
  const a: number[] = [];
  const b: number[] = [];
  for (let k = 0; k <= n; k++) {
    a.push(integrate((t) => f(t) * Math.cos(k * t)) / Math.PI);
    b.push(k === 0 ? 0 : integrate((t) => f(t) * Math.sin(k * t)) / Math.PI);
  }
  const S = (t: number) =>
    a[0] / 2 +
    a
      .slice(1)
      .reduce(
        (s, ak, j) =>
          s + ak * Math.cos((j + 1) * t) + b[j + 1] * Math.sin((j + 1) * t),
        0,
      );
  const ff = integrate((t) => f(t) * f(t));
  const err = integrate((t) => (f(t) - S(t)) ** 2);
  const bessel =
    Math.PI *
    (a[0] ** 2 / 2 +
      a.slice(1).reduce((s, ak, j) => s + ak ** 2 + b[j + 1] ** 2, 0));
  const c = (x: number) => fmt(Math.abs(x) < 5e-6 ? 0 : x, 3);
  const terms = Array.from({ length: Math.min(n, 5) }, (_, j) => j + 1);
  const ymin = fn === "saw" ? -1 : fn === "tri" ? -0.5 : -1.6;
  const ymax = fn === "saw" ? 7 : fn === "tri" ? 3.6 : 1.6;

  return (
    <Viz label="Fourier approximations of order n">
      <Controls>
        <Choice
          label="function"
          value={fn}
          onChange={setFn}
          options={(Object.keys(FNS) as Fn[]).map((k) => ({
            value: k,
            label: FNS[k].label,
          }))}
        />
      </Controls>
      <Controls>
        <Stepper label="order n" value={n} min={0} max={20} onChange={setN} />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-0.3}
          xmax={6.6}
          ymin={ymin}
          ymax={ymax}
          width={500}
          height={300}
          label="the function and its Fourier approximation on 0 to 2π"
        >
          {(s) => (
            <>
              <path
                d={curve(f, 0, TWO_PI - 1e-9, s, 600, 1e4, 0.5)}
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                opacity={0.55}
              />
              <path
                d={curve(S, 0, TWO_PI, s, 600)}
                fill="none"
                stroke="var(--link)"
                strokeWidth={2.5}
              />
            </>
          )}
        </Plot>
      </div>
      <p style={{ textAlign: "center", fontSize: 14 }}>
        grey: f on 0 ≤ t ≤ 2π · blue: the approximation of order {n}
      </p>
      <p className="mono-line" style={{ textAlign: "center" }}>
        a₀/2 = {c(a[0] / 2)}
        {terms.map(
          (k) => ` · a${sub(k)} = ${c(a[k])}, b${sub(k)} = ${c(b[k])}`,
        )}
        {n > 5 ? " · …" : ""}
      </p>
      <p className="mono-line" style={{ textAlign: "center" }}>
        ‖f‖² = {c(ff)} · ‖approximation‖² = {c(bessel)} · ‖f − approximation‖² ={" "}
        {c(err)}
      </p>
      <Readout>
        {`Each coefficient is an inner product, the projection of f onto one sine or cosine, and adding a term never undoes the earlier ones because the sines and cosines are orthogonal. Pythagoras splits ‖f‖² into the part captured and the error, and the error shrinks as n grows.${fn === "square" || fn === "step" ? " Near the jump the approximation overshoots by a fixed amount however large n is, but the overshoot gets narrower, so the squared error still goes to zero." : ""}`}
      </Readout>
    </Viz>
  );
}
