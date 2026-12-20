"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { Arrow } from "./VectorSum";

const PRESETS = {
  sym: { label: "[[2,1],[1,2]]", A: [[2, 1], [1, 2]] },
  skew: { label: "[[1,2],[0,−1]]", A: [[1, 2], [0, -1]] },
  fib: { label: "Fibonacci [[0,1],[1,1]]", A: [[0, 1], [1, 1]] },
  shear: { label: "shear [[1,1],[0,1]]", A: [[1, 1], [0, 1]] },
} as const;
type Key = keyof typeof PRESETS;

function eigvec(A: readonly (readonly number[])[], lam: number): number[] {
  const [[a, b], [c, d]] = A;
  let v: number[];
  if (Math.abs(b) > 1e-12) v = [b, lam - a];
  else if (Math.abs(c) > 1e-12) v = [lam - d, c];
  else v = Math.abs(a - lam) < 1e-12 ? [1, 0] : [0, 1];
  const n = Math.hypot(v[0], v[1]);
  return [v[0] / n, v[1] / n];
}

/** Axler 5.55 and 5D exercise 21: a diagonalisable operator splits each vector along its eigenvectors, and T^k multiplies each piece by λ^k. The shear has only one eigenline, so the splitting fails. */
export function EigenSplit() {
  const [key, setKey] = useState<Key>("sym");
  const [vx, setVx] = useState(1);
  const [vy, setVy] = useState(0);
  const [k, setK] = useState(1);
  const A = PRESETS[key].A;
  const [[a, b], [c, d]] = A;
  const tr = a + d;
  const det = a * d - b * c;
  const disc = tr * tr - 4 * det;
  const R = 6;

  let Tk = [vx, vy];
  for (let i = 0; i < k; i++) Tk = [a * Tk[0] + b * Tk[1], c * Tk[0] + d * Tk[1]];

  const repeated = Math.abs(disc) < 1e-12;
  const l1 = (tr + Math.sqrt(Math.max(disc, 0))) / 2;
  const l2 = (tr - Math.sqrt(Math.max(disc, 0))) / 2;
  const u1 = eigvec(A, l1);
  const u2 = eigvec(A, l2);
  const dt = u1[0] * u2[1] - u1[1] * u2[0];
  const c1 = repeated ? 0 : (vx * u2[1] - vy * u2[0]) / dt;
  const c2 = repeated ? 0 : (u1[0] * vy - u1[1] * vx) / dt;
  const p1 = [c1 * u1[0], c1 * u1[1]];
  const p2 = [c2 * u2[0], c2 * u2[1]];
  const q1 = [p1[0] * l1 ** k, p1[1] * l1 ** k];
  const q2 = [p2[0] * l2 ** k, p2[1] * l2 ** k];

  type Sc = { x: (t: number) => number; y: (t: number) => number };
  function eigenline(sc: Sc, u: number[], colour: string, key: string) {
    return <line key={key} x1={sc.x(-20 * u[0])} y1={sc.y(-20 * u[1])} x2={sc.x(20 * u[0])} y2={sc.y(20 * u[1])} stroke={colour} strokeWidth={1.5} strokeDasharray="6 4" opacity={0.8} />;
  }

  return (
    <Viz label="Splitting a vector along eigenvectors and applying powers">
      <Controls>
        <Choice label="operator" options={(Object.keys(PRESETS) as Key[]).map((x) => ({ value: x, label: PRESETS[x].label }))} value={key} onChange={setKey} />
      </Controls>
      <Controls>
        <Stepper label="v x" value={vx} min={-3} max={3} onChange={setVx} />
        <Stepper label="v y" value={vy} min={-3} max={3} onChange={setVy} />
        <Stepper label="power k" value={k} min={0} max={5} onChange={setK} />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot xmin={-R} xmax={R} ymin={-R} ymax={R} width={380} height={380} label="eigenlines, the vector v split along them, and T^k v">
          {(sc) => (
            <>
              {eigenline(sc, u1, "var(--link)", "e1")}
              {!repeated && eigenline(sc, u2, "var(--success)", "e2")}
              {!repeated && (
                <>
                  <Arrow s={sc} x0={0} y0={0} x1={q1[0]} y1={q1[1]} color="var(--link)" />
                  <Arrow s={sc} x0={0} y0={0} x1={q2[0]} y1={q2[1]} color="var(--success)" />
                  <line x1={sc.x(q1[0])} y1={sc.y(q1[1])} x2={sc.x(Tk[0])} y2={sc.y(Tk[1])} stroke="currentColor" strokeDasharray="3 3" opacity={0.5} />
                  <line x1={sc.x(q2[0])} y1={sc.y(q2[1])} x2={sc.x(Tk[0])} y2={sc.y(Tk[1])} stroke="currentColor" strokeDasharray="3 3" opacity={0.5} />
                </>
              )}
              <Arrow s={sc} x0={0} y0={0} x1={vx} y1={vy} color="currentColor" width={1.6} dash="4 3" />
              <Arrow s={sc} x0={0} y0={0} x1={Tk[0]} y1={Tk[1]} color="var(--error)" width={3} />
            </>
          )}
        </Plot>
      </div>
      <Readout>
        {repeated ? (
          <>
            The characteristic polynomial is (x − {fmt(l1)})², but the only eigenvectors lie on the blue line. There are not enough eigenvectors to form a basis, so this operator is not diagonalisable, and v cannot be split along eigenvectors. Watch T^k v (red) = ({fmt(Tk[0])}, {fmt(Tk[1])}): its growth is not a pure power of {fmt(l1)} but picks up a factor proportional to k.
          </>
        ) : (
          <>
            Eigenvalues {fmt(l1)} (blue line) and {fmt(l2)} (green line). The vector v = ({vx}, {vy}) splits as {fmt(c1)}u₁ + {fmt(c2)}u₂ along unit eigenvectors. Then T^{k} v = {fmt(c1)}·{fmt(l1)}^{k}·u₁ + {fmt(c2)}·{fmt(l2)}^{k}·u₂ = ({fmt(Tk[0])}, {fmt(Tk[1])}), the red arrow, which is the diagonal of the parallelogram on the two coloured pieces. In the basis u₁, u₂ the matrix of T is diag({fmt(l1)}, {fmt(l2)}), and powers act on each eigen-direction separately.
          </>
        )}
      </Readout>
    </Viz>
  );
}
