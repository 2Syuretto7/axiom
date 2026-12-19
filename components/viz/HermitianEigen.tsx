"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { abs, c, cfmt, dotH, eig2, evec2 } from "./cx";

/** Strang 5.5 (properties 2 and 3 of Hermitian matrices): A = [a, p − iq; p + iq + ε, d]. At ε = 0 the matrix is Hermitian, its eigenvalues sit on the real axis and its eigenvectors are orthogonal. Move ε and both facts fail. */
export function HermitianEigen() {
  const [a, setA] = useState(2);
  const [d, setD] = useState(5);
  const [p, setP] = useState(3);
  const [q, setQ] = useState(3);
  const [eps, setEps] = useState(0);
  const z = c(p, -q);
  const w = c(p + eps, q);
  const [l1, l2] = eig2(c(a), z, w, c(d));
  const v1 = evec2(c(a), z, w, c(d), l1);
  const v2 = evec2(c(a), z, w, c(d), l2);
  const ip = dotH(v1, v2);
  const herm = Math.abs(eps) < 1e-9;
  const real = Math.abs(l1.im) < 1e-9 && Math.abs(l2.im) < 1e-9;
  const repeated = abs(c(l1.re - l2.re, l1.im - l2.im)) < 1e-9;
  const R = Math.max(10, Math.ceil(Math.max(abs(l1), abs(l2)) + 1));

  return (
    <Viz label="Where the eigenvalues of a 2 by 2 matrix live">
      <Controls>
        <Stepper
          label="a"
          value={a}
          min={-5}
          max={5}
          step={1}
          onChange={setA}
          format={(n) => fmt(n)}
        />
        <Stepper
          label="d"
          value={d}
          min={-5}
          max={5}
          step={1}
          onChange={setD}
          format={(n) => fmt(n)}
        />
        <Stepper
          label="p"
          value={p}
          min={-4}
          max={4}
          step={1}
          onChange={setP}
          format={(n) => fmt(n)}
        />
        <Stepper
          label="q"
          value={q}
          min={-4}
          max={4}
          step={1}
          onChange={setQ}
          format={(n) => fmt(n)}
        />
      </Controls>
      <Controls>
        <Stepper
          label="ε, the break from Hermitian"
          value={eps}
          min={-8}
          max={8}
          step={0.5}
          onChange={setEps}
          format={(n) => fmt(n)}
        />
      </Controls>
      <p className="mono-line">
        A = [{fmt(a)}, {cfmt(z)}; {cfmt(w)}, {fmt(d)}]{herm ? " = Aᴴ" : " ≠ Aᴴ"}
      </p>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-R}
          xmax={R}
          ymin={-R / 2}
          ymax={R / 2}
          width={460}
          height={240}
          label="the two eigenvalues in the complex plane"
        >
          {(s) => (
            <>
              <line
                x1={s.x(-R)}
                x2={s.x(R)}
                y1={s.y(0)}
                y2={s.y(0)}
                stroke="var(--success)"
                strokeWidth={3}
                opacity={0.5}
              />
              {[l1, l2].map((l, i) => (
                <circle
                  key={i}
                  cx={s.x(l.re)}
                  cy={s.y(l.im)}
                  r={7 - 2 * i}
                  fill={real ? "var(--link)" : "var(--error)"}
                />
              ))}
            </>
          )}
        </Plot>
      </div>
      <Readout>
        λ = {cfmt(l1)} and {cfmt(l2)}
        {real ? ", both real" : ", off the real axis"}.{" "}
        {repeated
          ? "The eigenvalue is repeated, so the eigenvectors are not pinned down as a pair."
          : `Unit eigenvectors x = (${cfmt(v1[0], 2)}, ${cfmt(v1[1], 2)}) and y = (${cfmt(v2[0], 2)}, ${cfmt(v2[1], 2)}) have xᴴy = ${cfmt(ip, 3)}${abs(ip) < 1e-9 ? ": orthogonal" : ": not orthogonal"}.`}{" "}
        {herm
          ? "Change a, d, p, q as you like: while A = Aᴴ the dots never leave the green line."
          : "With ε ≠ 0 the lower entry is no longer the conjugate of the upper one, and nothing protects either property."}
      </Readout>
    </Viz>
  );
}
