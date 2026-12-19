"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";
import { expm2, type M2 } from "./expm";
import { Arrow } from "./VectorSum";

type Case = "rotation" | "skew" | "diffusion" | "saddle" | "shear" | "spiral";
const CASES: Record<Case, { label: string; A: M2 }> = {
  rotation: { label: "[0 −1; 1 0]", A: [0, -1, 1, 0] },
  skew: { label: "[0 2; −2 0]", A: [0, 2, -2, 0] },
  diffusion: { label: "[−2 1; 1 −2]", A: [-2, 1, 1, -2] },
  saddle: { label: "[1 0; 0 −1]", A: [1, 0, 0, -1] },
  shear: { label: "[0 1; 0 0]", A: [0, 1, 0, 0] },
  spiral: { label: "[−.2 −1; 1 −.2]", A: [-0.2, -1, 1, -0.2] },
};

const fmt = (n: number, d = 3) => {
  const r = Math.round(n * 10 ** d) / 10 ** d;
  return r < 0 ? `−${-r}` : String(r === 0 ? 0 : r);
};

/** Strang 5.4 (properties of e^(At): det e^(At) = e^(t·trace A), e^(−At) is the inverse, skew-symmetric A gives orthogonal e^(At)): the unit square and unit circle carried by the matrix e^(At). */
export function ExpFlow() {
  const [c, setC] = useState<Case>("rotation");
  const [t, setT] = useState(0.5);
  const A = CASES[c].A;
  const E = expm2(A, t);
  const det = E[0] * E[3] - E[1] * E[2];
  const tr = A[0] + A[3];
  const skew = A[0] === 0 && A[3] === 0 && A[1] === -A[2];
  const R = 3;
  const sq: [number, number][] = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ];
  const img = sq.map(([x, y]) => [E[0] * x + E[1] * y, E[2] * x + E[3] * y]);
  const circle = Array.from({ length: 121 }, (_, i) => {
    const a = (2 * Math.PI * i) / 120;
    const x = Math.cos(a);
    const y = Math.sin(a);
    return [E[0] * x + E[1] * y, E[2] * x + E[3] * y];
  });

  return (
    <Viz label="What the matrix e^(At) does to the plane">
      <Controls>
        <Choice
          label="A"
          value={c}
          onChange={setC}
          options={(Object.keys(CASES) as Case[]).map((key) => ({
            value: key,
            label: CASES[key].label,
          }))}
        />
      </Controls>
      <Controls>
        <Stepper
          label="t"
          value={t}
          min={-1.5}
          max={1.5}
          step={0.1}
          onChange={setT}
          format={(v) => fmt(v, 2)}
        />
      </Controls>
      <p className="mono-line">
        e^(At) = [{fmt(E[0])} {fmt(E[1])}; {fmt(E[2])} {fmt(E[3])}]
      </p>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-R}
          xmax={R}
          ymin={-R}
          ymax={R}
          width={400}
          height={400}
          label="the unit square and circle, and their images under e^(At)"
        >
          {(s) => (
            <>
              <polygon
                points={sq.map(([x, y]) => `${s.x(x)},${s.y(y)}`).join(" ")}
                fill="currentColor"
                fillOpacity={0.06}
                stroke="currentColor"
                strokeDasharray="4 3"
                opacity={0.5}
              />
              <circle
                cx={s.x(0)}
                cy={s.y(0)}
                r={s.x(1) - s.x(0)}
                fill="none"
                stroke="currentColor"
                strokeDasharray="4 3"
                opacity={0.4}
              />
              <polygon
                points={img.map(([x, y]) => `${s.x(x)},${s.y(y)}`).join(" ")}
                fill="var(--link)"
                fillOpacity={0.18}
                stroke="var(--link)"
              />
              <polyline
                points={circle.map(([x, y]) => `${s.x(x)},${s.y(y)}`).join(" ")}
                fill="none"
                stroke="var(--success)"
                strokeWidth={1.5}
              />
              <Arrow
                s={s}
                x0={0}
                y0={0}
                x1={E[0]}
                y1={E[2]}
                color="var(--error)"
              />
              <Arrow
                s={s}
                x0={0}
                y0={0}
                x1={E[1]}
                y1={E[3]}
                color="var(--link)"
              />
            </>
          )}
        </Plot>
      </div>
      <Readout>
        The arrows are the columns of e^(At), the images of (1, 0) and (0, 1).
        Area of the image square: det e^(At) = {fmt(det)}, and e^(t · trace A) =
        e^({fmt(t * tr, 3)}) = {fmt(Math.exp(t * tr))}.{" "}
        {skew
          ? "A is skew-symmetric, so e^(At) is orthogonal: the circle is only turned, never stretched."
          : ""}
        {t < 0
          ? " Negative t runs the flow backwards: e^(−At) is the inverse of e^(At)."
          : ""}
      </Readout>
    </Viz>
  );
}
