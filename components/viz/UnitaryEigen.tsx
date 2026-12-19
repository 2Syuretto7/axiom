"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import {
  type C,
  abs,
  c,
  cfmt,
  conj,
  dotH,
  eig2,
  evec2,
  expi,
  mul,
  scale,
  sub,
} from "./cx";

const deg = (n: number) => `${fmt(n)}°`;
const rad = (n: number) => (n * Math.PI) / 180;

/** Strang 5.5 (properties 1′ to 3′ of unitary matrices), Treil 5.6: U = e^{iα}[a, −b̄; b, ā] with |a|^2 + |b|^2 = 1. Its eigenvalues sit on the unit circle, its eigenvectors are orthogonal and it keeps every length. Stretching the second column by s breaks all three. */
export function UnitaryEigen() {
  const [t, setT] = useState(30);
  const [phi, setPhi] = useState(45);
  const [alpha, setAlpha] = useState(0);
  const [s, setS] = useState(1);
  const ph = expi(rad(alpha));
  const a = scale(expi(rad(phi)), Math.cos(rad(t)));
  const b = c(Math.sin(rad(t)));
  const u11 = mul(ph, a);
  const u21 = mul(ph, b);
  const u12 = scale(mul(ph, scale(conj(b), -1)), s);
  const u22 = scale(mul(ph, conj(a)), s);
  const [l1, l2] = eig2(u11, u12, u21, u22);
  const v1 = evec2(u11, u12, u21, u22, l1);
  const v2 = evec2(u11, u12, u21, u22, l2);
  const ip = dotH(v1, v2);
  const det = sub(mul(u11, u22), mul(u12, u21));
  const unitary = Math.abs(s - 1) < 1e-9;
  const repeated = abs(sub(l1, l2)) < 1e-6;
  // Images of the unit vectors (cos θ, sin θ) for many θ: their lengths.
  const lens: number[] = [];
  for (let k = 0; k < 90; k++) {
    const x: C[] = [
      c(Math.cos((k * Math.PI) / 90)),
      c(Math.sin((k * Math.PI) / 90)),
    ];
    const y0 = mul(u11, x[0]);
    const y1 = mul(u21, x[0]);
    const z0 = mul(u12, x[1]);
    const z1 = mul(u22, x[1]);
    lens.push(
      Math.hypot(
        abs(c(y0.re + z0.re, y0.im + z0.im)),
        abs(c(y1.re + z1.re, y1.im + z1.im)),
      ),
    );
  }
  const lo = Math.min(...lens);
  const hi = Math.max(...lens);
  const R = Math.max(1.6, Math.max(abs(l1), abs(l2)) * 1.2);

  return (
    <Viz label="A unitary matrix and its eigenvalues">
      <Controls>
        <Stepper
          label="t"
          value={t}
          min={0}
          max={90}
          step={15}
          onChange={setT}
          format={deg}
        />
        <Stepper
          label="φ"
          value={phi}
          min={-180}
          max={180}
          step={15}
          onChange={setPhi}
          format={deg}
        />
        <Stepper
          label="α"
          value={alpha}
          min={-180}
          max={180}
          step={15}
          onChange={setAlpha}
          format={deg}
        />
      </Controls>
      <Controls>
        <Stepper
          label="s, stretch of column 2"
          value={s}
          min={0.25}
          max={2}
          step={0.25}
          onChange={setS}
          format={(n) => fmt(n)}
        />
      </Controls>
      <p className="mono-line">
        U = [{cfmt(u11, 2)}, {cfmt(u12, 2)}; {cfmt(u21, 2)}, {cfmt(u22, 2)}]
      </p>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-R}
          xmax={R}
          ymin={-R}
          ymax={R}
          width={300}
          height={300}
          label="eigenvalues of U with the unit circle"
        >
          {(sc) => (
            <>
              <circle
                cx={sc.x(0)}
                cy={sc.y(0)}
                r={sc.x(1) - sc.x(0)}
                fill="none"
                stroke="var(--success)"
                strokeWidth={2}
              />
              {[l1, l2].map((l, i) => (
                <circle
                  key={i}
                  cx={sc.x(l.re)}
                  cy={sc.y(l.im)}
                  r={7 - 2 * i}
                  fill={unitary ? "var(--link)" : "var(--error)"}
                />
              ))}
            </>
          )}
        </Plot>
      </div>
      <Readout>
        λ = {cfmt(l1)} and {cfmt(l2)}, with |λ| = {fmt(abs(l1))} and{" "}
        {fmt(abs(l2))}. |det U| = {fmt(abs(det))}.{" "}
        {repeated
          ? "The eigenvalue is repeated here."
          : `Unit eigenvectors have xᴴy = ${cfmt(ip, 3)}${abs(ip) < 1e-6 ? ", orthogonal" : ", not orthogonal"}.`}{" "}
        For real unit vectors x, ‖Ux‖ runs from {fmt(lo)} to {fmt(hi)}
        {unitary
          ? ": every length is kept."
          : ": lengths change, so U is no longer unitary."}
      </Readout>
    </Viz>
  );
}
