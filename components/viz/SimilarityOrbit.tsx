"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type M2 = [number, number, number, number];
type Base = "diag" | "jordan" | "identity" | "spiral";
const BASES: Record<Base, { label: string; A: M2 }> = {
  diag: { label: "diag(2, 0.5)", A: [2, 0, 0, 0.5] },
  jordan: { label: "Jordan block [1 1; 0 1]", A: [1, 1, 0, 1] },
  identity: { label: "I", A: [1, 0, 0, 1] },
  spiral: { label: "[1 −1; 1 1]", A: [1, -1, 1, 1] },
};

const mul = (p: M2, q: M2): M2 => [
  p[0] * q[0] + p[1] * q[2],
  p[0] * q[1] + p[1] * q[3],
  p[2] * q[0] + p[3] * q[2],
  p[2] * q[1] + p[3] * q[3],
];
const det = (p: M2) => p[0] * p[3] - p[1] * p[2];
const inv = (p: M2): M2 => {
  const d = det(p);
  return [p[3] / d, -p[1] / d, -p[2] / d, p[0] / d];
};

/** Strang 5.6 (5P, examples 1 and 4): B = M⁻¹AM for any invertible M. The entries, the eigenvector directions and the picture all move; trace, determinant, eigenvalues and the number of eigenvector lines stay. */
export function SimilarityOrbit() {
  const [base, setBase] = useState<Base>("jordan");
  const [m, setM] = useState<M2>([1, 1, 0, 1]);
  const A = BASES[base].A;
  const d = det(m);
  const ok = Math.abs(d) > 1e-9;
  const B = ok ? mul(inv(m), mul(A, m)) : A;
  const tr = B[0] + B[3];
  const dt = det(B);
  const disc = tr * tr - 4 * dt;
  // Real eigenvector directions of B.
  const dirs: [number, number][] = [];
  let lineCount = 0;
  let eigText: string;
  if (disc < -1e-9) {
    eigText = `${fmt(tr / 2)} ± ${fmt(Math.sqrt(-disc) / 2)}i, complex, so no real eigenvector lines`;
  } else {
    const r = Math.sqrt(Math.max(0, disc));
    const ls = Math.abs(r) < 1e-9 ? [tr / 2] : [(tr + r) / 2, (tr - r) / 2];
    eigText =
      ls.length === 1
        ? `${fmt(ls[0])} twice`
        : `${fmt(ls[0])} and ${fmt(ls[1])}`;
    for (const l of ls) {
      const a = B[0] - l;
      const b = B[1];
      const c = B[2];
      const e = B[3] - l;
      if (Math.max(Math.abs(a), Math.abs(b), Math.abs(c), Math.abs(e)) < 1e-9) {
        lineCount = Infinity;
        continue;
      }
      const v: [number, number] = Math.hypot(a, b) > 1e-9 ? [-b, a] : [-e, c];
      const n = Math.hypot(v[0], v[1]);
      dirs.push([v[0] / n, v[1] / n]);
      lineCount += 1;
    }
  }
  const R = 3.5;
  const ellipse = Array.from({ length: 121 }, (_, k) => {
    const t = (2 * Math.PI * k) / 120;
    const x = Math.cos(t);
    const y = Math.sin(t);
    return [B[0] * x + B[1] * y, B[2] * x + B[3] * y];
  });
  const setEntry = (i: number) => (v: number) =>
    setM((old) => old.map((o, j) => (j === i ? v : o)) as M2);

  return (
    <Viz label="One matrix, many similar copies">
      <Controls>
        <Choice
          label="A"
          value={base}
          onChange={setBase}
          options={(Object.keys(BASES) as Base[]).map((k) => ({
            value: k,
            label: BASES[k].label,
          }))}
        />
      </Controls>
      <Controls>
        {["m11", "m12", "m21", "m22"].map((name, i) => (
          <Stepper
            key={name}
            label={name}
            value={m[i]}
            min={-2}
            max={2}
            step={0.5}
            onChange={setEntry(i)}
            format={(n) => fmt(n)}
          />
        ))}
      </Controls>
      <p className="mono-line">
        {ok
          ? `B = M⁻¹AM = [${fmt(B[0], 2)}, ${fmt(B[1], 2)}; ${fmt(B[2], 2)}, ${fmt(B[3], 2)}]`
          : "M is singular, so it is not a change of basis. Showing A."}
      </p>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-R}
          xmax={R}
          ymin={-R}
          ymax={R}
          width={320}
          height={320}
          label="the image of the unit circle under B, with B's eigenvector lines"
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
              <polyline
                points={ellipse
                  .map(([x, y]) => `${s.x(x)},${s.y(y)}`)
                  .join(" ")}
                fill="var(--link)"
                fillOpacity={0.12}
                stroke="var(--link)"
                strokeWidth={2}
              />
              {dirs.map(([x, y], i) => (
                <line
                  key={i}
                  x1={s.x(-R * x)}
                  y1={s.y(-R * y)}
                  x2={s.x(R * x)}
                  y2={s.y(R * y)}
                  stroke="var(--success)"
                  strokeWidth={2}
                />
              ))}
            </>
          )}
        </Plot>
      </div>
      <Readout>
        trace {fmt(tr)}, determinant {fmt(dt)}, eigenvalues {eigText}.{" "}
        {lineCount === Infinity
          ? "B = I: every line is an eigenvector line, whatever M is, since M⁻¹IM = I."
          : disc >= -1e-9
            ? `${lineCount} line${lineCount === 1 ? "" : "s"} of eigenvectors.`
            : ""}{" "}
        Change M: the entries of B, its picture and its eigenvector lines all
        move, but these numbers never do.
      </Readout>
    </Viz>
  );
}
