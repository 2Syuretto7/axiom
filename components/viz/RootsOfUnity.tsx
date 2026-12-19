"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { Arrow } from "./VectorSum";

/** Strang 3.5: the powers of W = wʲ walk around the circle and add up to zero unless W = 1, which makes the columns of the Fourier matrix orthogonal. */
export function RootsOfUnity() {
  const [n, setN] = useState(8);
  const [j, setJ] = useState(1);
  const jj = ((j % n) + n) % n;
  const ang = (2 * Math.PI) / n;
  const roots = Array.from({ length: n }, (_, k) => [
    Math.cos(k * ang),
    Math.sin(k * ang),
  ]);
  // Partial sums of 1 + W + W² + … with W = wʲ.
  const pts = [[0, 0]];
  for (let k = 0; k < n; k++) {
    const [x, y] = pts[pts.length - 1];
    pts.push([x + Math.cos(jj * k * ang), y + Math.sin(jj * k * ang)]);
  }
  const [sx, sy] = pts[n];
  const z = (v: number) => fmt(Math.abs(v) < 1e-9 ? 0 : v, 3);
  const R = Math.max(1.4, ...pts.flat().map((v) => Math.abs(v))) * 1.08 + 0.1;
  const sup = (k: number) =>
    String(k)
      .split("")
      .map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)])
      .join("");
  const cz = (re: number, im: number) =>
    Math.abs(im) < 1e-9
      ? z(re)
      : `${z(re)} ${im < 0 ? "−" : "+"} ${z(Math.abs(im))}i`;
  const wRe = Math.cos(ang);
  const wIm = Math.sin(ang);

  return (
    <Viz label="Roots of unity and why their powers add to zero">
      <Controls>
        <Stepper
          label="n"
          value={n}
          min={2}
          max={12}
          onChange={(v) => {
            setN(v);
            setJ(Math.min(j, v - 1));
          }}
        />
        <Stepper label="row j" value={j} min={0} max={n - 1} onChange={setJ} />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-R}
          xmax={R}
          ymin={-R}
          ymax={R}
          width={400}
          height={400}
          label="the n-th roots of unity and the sum of the powers of W"
        >
          {(s) => (
            <>
              <circle
                cx={s.x(0)}
                cy={s.y(0)}
                r={s.x(1) - s.x(0)}
                fill="none"
                stroke="currentColor"
                opacity={0.3}
              />
              {roots.map(([x, y], k) => (
                <circle
                  key={k}
                  cx={s.x(x)}
                  cy={s.y(y)}
                  r={k === 1 ? 5 : 3.5}
                  fill={k === 1 ? "var(--error)" : "currentColor"}
                  opacity={k === 1 ? 1 : 0.6}
                />
              ))}
              {pts.slice(0, n).map(([x, y], k) => (
                <Arrow
                  key={k}
                  s={s}
                  x0={x}
                  y0={y}
                  x1={pts[k + 1][0]}
                  y1={pts[k + 1][1]}
                  color="var(--link)"
                  width={2.2}
                />
              ))}
            </>
          )}
        </Plot>
      </div>
      <p style={{ textAlign: "center", fontSize: 14 }}>
        dots: the {n} roots of zⁿ = 1, with w = e^(2πi/{n}) in red · blue: 1 + W
        + W² + … + Wⁿ⁻¹ added head to tail, W = w{sup(jj)}
      </p>
      <p className="mono-line" style={{ textAlign: "center" }}>
        w = {cz(wRe, wIm)} · sum = {cz(sx, sy)}
      </p>
      <Readout>
        {jj === 0
          ? `W = 1, so every term is 1 and the sum is n = ${n}. This is the inner product of a column of F with itself: every column has squared length n.`
          : `W = w${sup(jj)} is a root of unity other than 1. Its ${n} powers visit the roots in a fixed pattern and the arrows close up into a polygon, so the sum is zero. This sum is the inner product of two different columns of F, so the columns are orthogonal.`}
      </Readout>
    </Viz>
  );
}
