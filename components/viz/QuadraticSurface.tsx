"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

const N = 36;

function poly(a: number, b2: number, c: number): string {
  const terms: string[] = [];
  const add = (k: number, m: string) => {
    if (Math.abs(k) < 1e-12) return;
    const mag = Math.abs(k) === 1 ? m : `${fmt(Math.abs(k))}${m}`;
    terms.push(
      terms.length === 0
        ? k < 0
          ? `−${mag}`
          : mag
        : k < 0
          ? ` − ${mag}`
          : ` + ${mag}`,
    );
  };
  add(a, "x²");
  add(b2, "xy");
  add(c, "y²");
  return terms.length ? terms.join("") : "0";
}

/** Strang 6.1 (bowl versus saddle), Lay 7.2: the sign pattern of f = ax² + 2bxy + cy² over the plane, with the eigenvector axes of A = [a b; b c]. Positive values blue, negative red. */
export function QuadraticSurface() {
  const [a, setA] = useState(2);
  const [b, setB] = useState(2);
  const [c, setC] = useState(1);
  const f = (x: number, y: number) => a * x * x + 2 * b * x * y + c * y * y;
  const disc = Math.sqrt((a - c) * (a - c) + 4 * b * b);
  const l1 = (a + c + disc) / 2;
  const l2 = (a + c - disc) / 2;
  let q: [number, number] =
    Math.abs(b) > 1e-9 ? [b, l1 - a] : a >= c ? [1, 0] : [0, 1];
  const n = Math.hypot(q[0], q[1]);
  q = [q[0] / n, q[1] / n];
  const R = 2;
  let M = 0;
  const cells: { x: number; y: number; v: number }[] = [];
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++) {
      const x = -R + ((i + 0.5) * 2 * R) / N;
      const y = -R + ((j + 0.5) * 2 * R) / N;
      const v = f(x, y);
      M = Math.max(M, Math.abs(v));
      cells.push({ x, y, v });
    }
  const det = a * c - b * b;
  const tol = 1e-9;
  const kind =
    l2 > tol
      ? "positive definite: a bowl, with a minimum at the origin"
      : l1 < -tol
        ? "negative definite: an upside-down bowl, with a maximum at the origin"
        : l1 > tol && l2 < -tol
          ? "indefinite: a saddle, going up along one axis and down along the other"
          : l1 > tol
            ? "positive semidefinite: a valley, zero along a whole line"
            : l2 < -tol
              ? "negative semidefinite: a ridge, zero along a whole line"
              : "zero";
  const h = (2 * R) / N;

  return (
    <Viz label="Bowl, saddle or valley">
      <Controls>
        <Stepper
          label="a"
          value={a}
          min={-4}
          max={4}
          step={0.5}
          onChange={setA}
          format={(v) => fmt(v)}
        />
        <Stepper
          label="b"
          value={b}
          min={-4}
          max={4}
          step={0.5}
          onChange={setB}
          format={(v) => fmt(v)}
        />
        <Stepper
          label="c"
          value={c}
          min={-4}
          max={4}
          step={0.5}
          onChange={setC}
          format={(v) => fmt(v)}
        />
      </Controls>
      <p className="mono-line">
        f = {poly(a, 2 * b, c)}, A = [{fmt(a)}, {fmt(b)}; {fmt(b)}, {fmt(c)}]
      </p>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-R}
          xmax={R}
          ymin={-R}
          ymax={R}
          width={340}
          height={340}
          label="sign of f: blue positive, red negative, with the eigenvector axes of A"
        >
          {(s) => (
            <>
              {cells.map(({ x, y, v }, k) => (
                <rect
                  key={k}
                  x={s.x(x - h / 2)}
                  y={s.y(y + h / 2)}
                  width={s.x(h) - s.x(0) + 0.5}
                  height={s.y(0) - s.y(h) + 0.5}
                  fill={v >= 0 ? "var(--link)" : "var(--error)"}
                  fillOpacity={
                    M > 0 ? 0.08 + 0.6 * Math.sqrt(Math.abs(v) / M) : 0
                  }
                />
              ))}
              {[q, [-q[1], q[0]] as [number, number]].map((d, i) => (
                <line
                  key={i}
                  x1={s.x(-R * d[0])}
                  y1={s.y(-R * d[1])}
                  x2={s.x(R * d[0])}
                  y2={s.y(R * d[1])}
                  stroke="currentColor"
                  strokeWidth={1.5}
                  strokeDasharray="5 3"
                />
              ))}
            </>
          )}
        </Plot>
      </div>
      <Readout>
        a = {fmt(a)} and ac − b² = {fmt(det)}. The eigenvalues of A are{" "}
        {fmt(l1)} and {fmt(l2)}, so f is {kind}. Along the dashed axes f is λ
        times the squared distance from the origin: the eigenvalues are the
        curvatures in those two directions.
      </Readout>
    </Viz>
  );
}
