"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";
import { Arrow } from "./VectorSum";
import { q, qmul, qstr, qsub } from "./linalg";

const sgn = (n: number) => (n < 0 ? `−${-n}` : String(n));

/** Strang 3.2: p = (aᵀb / aᵀa) a, the error e = b − p is perpendicular to a, and P = aaᵀ / aᵀa. */
export function LineProjection() {
  const [a1, setA1] = useState(2);
  const [a2, setA2] = useState(1);
  const [b1, setB1] = useState(3);
  const [b2, setB2] = useState(4);

  const ata = a1 * a1 + a2 * a2;
  const atb = a1 * b1 + a2 * b2;
  const btb = b1 * b1 + b2 * b2;
  const R = 5;

  if (ata === 0) {
    return (
      <Viz label="Projecting b onto the line through a">
        <Controls>
          <Stepper
            label="a₁"
            value={a1}
            min={-4}
            max={4}
            onChange={setA1}
            format={sgn}
          />
          <Stepper
            label="a₂"
            value={a2}
            min={-4}
            max={4}
            onChange={setA2}
            format={sgn}
          />
        </Controls>
        <Readout>a = 0 spans no line. Make a nonzero.</Readout>
      </Viz>
    );
  }

  const xhat = q(atb, ata);
  const p = [qmul(xhat, q(a1)), qmul(xhat, q(a2))];
  const e = [qsub(q(b1), p[0]), qsub(q(b2), p[1])];
  const pn = p.map((t) => t.n / t.d);
  const cos = btb === 0 ? 0 : atb / Math.sqrt(ata * btb);
  const angle =
    btb === 0
      ? null
      : (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI;
  const P = [
    [q(a1 * a1, ata), q(a1 * a2, ata)],
    [q(a2 * a1, ata), q(a2 * a2, ata)],
  ];
  const s = R / Math.max(Math.abs(a1), Math.abs(a2));

  return (
    <Viz label="Projecting b onto the line through a">
      <Controls>
        <Stepper
          label="a₁"
          value={a1}
          min={-4}
          max={4}
          onChange={setA1}
          format={sgn}
        />
        <Stepper
          label="a₂"
          value={a2}
          min={-4}
          max={4}
          onChange={setA2}
          format={sgn}
        />
        <Stepper
          label="b₁"
          value={b1}
          min={-4}
          max={4}
          onChange={setB1}
          format={sgn}
        />
        <Stepper
          label="b₂"
          value={b2}
          min={-4}
          max={4}
          onChange={setB2}
          format={sgn}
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
          label="b, its projection p onto the line through a, and the error e"
        >
          {(sc) => (
            <>
              <line
                x1={sc.x(-s * a1)}
                y1={sc.y(-s * a2)}
                x2={sc.x(s * a1)}
                y2={sc.y(s * a2)}
                stroke="var(--link)"
                opacity={0.35}
                strokeWidth={2}
              />
              <Arrow
                s={sc}
                x0={0}
                y0={0}
                x1={a1}
                y1={a2}
                color="var(--link)"
                width={3}
              />
              <Arrow
                s={sc}
                x0={0}
                y0={0}
                x1={b1}
                y1={b2}
                color="currentColor"
                width={2.5}
              />
              <Arrow
                s={sc}
                x0={0}
                y0={0}
                x1={pn[0]}
                y1={pn[1]}
                color="var(--success)"
                width={3}
              />
              <Arrow
                s={sc}
                x0={pn[0]}
                y0={pn[1]}
                x1={b1}
                y1={b2}
                color="var(--error)"
                dash="6 4"
              />
            </>
          )}
        </Plot>
      </div>
      <p style={{ textAlign: "center", fontSize: 14 }}>
        blue: a and its line · black: b · green: p · red dashed: e = b − p
      </p>
      <p className="mono-line" style={{ textAlign: "center" }}>
        x̂ = aᵀb / aᵀa = {sgn(atb)}/{ata} = {qstr(xhat)} · p = x̂a = ({qstr(p[0])}
        , {qstr(p[1])}) · e = ({qstr(e[0])}, {qstr(e[1])}) · aᵀe = 0
      </p>
      <p className="mono-line" style={{ textAlign: "center" }}>
        P = aaᵀ / aᵀa = [{qstr(P[0][0])} {qstr(P[0][1])}; {qstr(P[1][0])}{" "}
        {qstr(P[1][1])}] · cos θ = aᵀb / (‖a‖‖b‖) ={" "}
        {btb === 0 ? "undefined" : cos.toFixed(3).replace("-", "−")}
      </p>
      <Readout>
        {btb === 0
          ? "b = 0 projects to p = 0, and there is no angle."
          : `The angle between a and b is about ${angle!.toFixed(1)}°. The point p on the line is the closest one to b because e is perpendicular to the line. Schwarz: |aᵀb|² = ${atb * atb} ≤ ‖a‖²‖b‖² = ${ata * btb}${
              atb * atb === ata * btb
                ? ", with equality, because b lies on the line: then e = 0 and p = b."
                : "."
            } Change a to a multiple of itself: x̂ changes, but p and P do not, since they depend only on the line.`}
      </Readout>
    </Viz>
  );
}
