"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";
import { Arrow } from "./VectorSum";

type Case = "markov" | "sym" | "proj" | "reflect" | "rotate" | "shear";
const CASES: Record<
  Case,
  { label: string; A: [number, number, number, number] }
> = {
  markov: { label: "[.8 .3; .2 .7]", A: [0.8, 0.3, 0.2, 0.7] },
  sym: { label: "[2 1; 1 2]", A: [2, 1, 1, 2] },
  proj: { label: "projection", A: [0.5, 0.5, 0.5, 0.5] },
  reflect: { label: "reflection", A: [0, 1, 1, 0] },
  rotate: { label: "rotation", A: [0, -1, 1, 0] },
  shear: { label: "shear", A: [1, 1, 0, 1] },
};

const f2 = (n: number) => {
  const r = Math.round(n * 100) / 100;
  return r < 0 ? `−${(-r).toFixed(2)}` : r.toFixed(2);
};

/** Real eigen-directions of a 2 by 2 matrix, as angles in [0, 180). */
function eigenAngles([a, b, c, d]: [number, number, number, number]): {
  angle: number;
  lambda: number;
}[] {
  const T = a + d;
  const D = a * d - b * c;
  const disc = T * T - 4 * D;
  if (disc < -1e-12) return [];
  const ls =
    disc < 1e-12
      ? [T / 2]
      : [(T + Math.sqrt(disc)) / 2, (T - Math.sqrt(disc)) / 2];
  const out: { angle: number; lambda: number }[] = [];
  for (const l of ls) {
    // Null vector of [[a - l, b], [c, d - l]].
    let v: [number, number];
    if (Math.abs(b) > 1e-12 || Math.abs(a - l) > 1e-12) v = [-b, a - l];
    else v = [d - l, -c];
    if (Math.hypot(...v) < 1e-12) {
      // A − λI is zero: every direction is an eigenvector.
      return [{ angle: NaN, lambda: l }];
    }
    let ang = (Math.atan2(v[1], v[0]) * 180) / Math.PI;
    ang = ((ang % 180) + 180) % 180;
    out.push({ angle: ang, lambda: l });
  }
  return out;
}

/** Strang 5.1 (the eigshow demonstration), Lay 5.1, Treil 4.1: as x goes round the unit circle, Ax is parallel to x exactly at the eigenvectors. */
export function EigenHunt() {
  const [c, setC] = useState<Case>("markov");
  const [idx, setIdx] = useState(0);
  const A = CASES[c].A;
  const [a, b, cc, d] = A;
  const eig = eigenAngles(A);
  // Multiples of 15° together with the eigen-directions, so that stepping can land on them.
  const stops = Array.from(
    new Set(
      [
        ...Array.from({ length: 24 }, (_, i) => i * 15),
        ...eig
          .filter((e) => !Number.isNaN(e.angle))
          .flatMap((e) => [e.angle, e.angle + 180]),
      ].map((v) => Math.round(v * 10) / 10),
    ),
  ).sort((p, q) => p - q);
  const k = Math.min(idx, stops.length - 1);
  const deg = stops[k];
  const t = (deg * Math.PI) / 180;
  const x: [number, number] = [Math.cos(t), Math.sin(t)];
  const Ax: [number, number] = [a * x[0] + b * x[1], cc * x[0] + d * x[1]];
  const cross = x[0] * Ax[1] - x[1] * Ax[0];
  const dotp = x[0] * Ax[0] + x[1] * Ax[1];
  const parallel = Math.abs(cross) < 1e-6;
  const R = 3.2;
  const ellipse = Array.from({ length: 121 }, (_, i) => {
    const s = (i * Math.PI) / 60;
    return [
      a * Math.cos(s) + b * Math.sin(s),
      cc * Math.cos(s) + d * Math.sin(s),
    ];
  });

  return (
    <Viz label="Hunting for eigenvectors">
      <Controls>
        <Choice
          label="matrix"
          value={c}
          onChange={(v) => {
            setC(v);
            setIdx(0);
          }}
          options={(Object.keys(CASES) as Case[]).map((k) => ({
            value: k,
            label: CASES[k].label,
          }))}
        />
      </Controls>
      <Controls>
        <Stepper
          label="angle of x"
          value={k}
          min={0}
          max={stops.length - 1}
          onChange={setIdx}
          format={() => `${deg}°`}
        />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-R}
          xmax={R}
          ymin={-R}
          ymax={R}
          width={400}
          height={400}
          label="the unit vector x, its image Ax, and the curve traced by Ax"
        >
          {(s) => (
            <>
              <circle
                cx={s.x(0)}
                cy={s.y(0)}
                r={s.x(1) - s.x(0)}
                fill="none"
                stroke="currentColor"
                opacity={0.35}
              />
              <polyline
                points={ellipse
                  .map(([u, v]) => `${s.x(u)},${s.y(v)}`)
                  .join(" ")}
                fill="none"
                stroke="var(--success)"
                strokeDasharray="3 3"
                opacity={0.7}
              />
              {eig
                .filter((e) => !Number.isNaN(e.angle))
                .map((e, i) => {
                  const r = (e.angle * Math.PI) / 180;
                  return (
                    <line
                      key={i}
                      x1={s.x(-R * 2 * Math.cos(r))}
                      y1={s.y(-R * 2 * Math.sin(r))}
                      x2={s.x(R * 2 * Math.cos(r))}
                      y2={s.y(R * 2 * Math.sin(r))}
                      stroke="var(--error)"
                      strokeDasharray="6 4"
                      opacity={0.55}
                    />
                  );
                })}
              <Arrow
                s={s}
                x0={0}
                y0={0}
                x1={x[0]}
                y1={x[1]}
                color="var(--link)"
                width={3}
              />
              <Arrow
                s={s}
                x0={0}
                y0={0}
                x1={Ax[0]}
                y1={Ax[1]}
                color="var(--success)"
                width={3}
              />
            </>
          )}
        </Plot>
      </div>
      <p style={{ textAlign: "center", fontSize: 14 }}>
        blue: x on the unit circle · green: Ax, with the dashed curve it traces
        · red dashed: the eigenvector lines
      </p>
      <p className="mono-line" style={{ textAlign: "center" }}>
        x = ({f2(x[0])}, {f2(x[1])}) · Ax = ({f2(Ax[0])}, {f2(Ax[1])})
        {parallel ? ` · Ax = ${f2(Math.abs(dotp) < 1e-6 ? 0 : dotp)} x` : ""}
      </p>
      <Readout>
        {parallel
          ? Math.hypot(...Ax) < 1e-6
            ? "Ax = 0: x is in the nullspace, an eigenvector with eigenvalue 0."
            : `Ax lies along x: this is an eigenvector, with eigenvalue ${f2(dotp)}.${dotp < 0 ? " The eigenvalue is negative, so Ax points the opposite way." : ""}`
          : eig.length === 0
            ? "This matrix turns every vector: Ax is never parallel to x, so there are no real eigenvectors. Its eigenvalues are complex."
            : eig.length === 1 && Number.isNaN(eig[0].angle)
              ? "Every vector is an eigenvector."
              : `Ax is ${cross > 0 ? "ahead of" : "behind"} x. Step the angle to where the green arrow lines up with the blue one; it happens on the red lines, ${eig.length === 1 ? "and here there is only one such line" : "and there are two of them"}.`}
      </Readout>
    </Viz>
  );
}
