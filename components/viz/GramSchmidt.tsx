"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Arrow3, Plot3D, useView } from "./Plot3D";
import { q, qadd, qdiv, qmul, qstr, qsub, qval, qzero, type Q } from "./linalg";

type Case = "skew" | "stair" | "flat";
const CASES: Record<Case, { label: string; vs: number[][] }> = {
  skew: {
    label: "a = (1, 1, 0), b = (1, 0, 1), c = (0, 1, 1)",
    vs: [
      [1, 1, 0],
      [1, 0, 1],
      [0, 1, 1],
    ],
  },
  stair: {
    label: "a = (0, 0, 1), b = (0, 1, 1), c = (1, 1, 1)",
    vs: [
      [0, 0, 1],
      [0, 1, 1],
      [1, 1, 1],
    ],
  },
  flat: {
    label: "dependent: (1, −1, 0), (0, 1, −1), (1, 0, −1)",
    vs: [
      [1, -1, 0],
      [0, 1, -1],
      [1, 0, -1],
    ],
  },
};
const IN = ["a", "b", "c"];
const OUT = ["A", "B", "C"];
const COLORS = ["var(--link)", "var(--success)", "var(--error)"];

const dotQ = (u: Q[], v: Q[]) =>
  u.reduce((s, t, i) => qadd(s, qmul(t, v[i])), q(0));
const vq = (v: Q[]) => `(${v.map(qstr).join(", ")})`;

/** Strang 3.4, Lay 6.4, Treil 5.3: Gram–Schmidt subtracts from each new vector its projections onto the earlier ones. */
export function GramSchmidt() {
  const [c, setC] = useState<Case>("skew");
  const [step, setStep] = useState(3);
  const view = useView(35, 20);
  const vs = CASES[c].vs.map((v) => v.map((t) => q(t)));

  // Orthogonal (unnormalised) vectors, and the pieces removed from each input.
  const outs: Q[][] = [];
  const removed: Q[][] = [];
  const coefs: string[][] = [];
  vs.forEach((v) => {
    let w = v;
    const rem = v.map(() => q(0));
    const cs: string[] = [];
    outs.forEach((u, j) => {
      const uu = dotQ(u, u);
      if (qzero(uu)) return;
      const k = qdiv(dotQ(v, u), uu);
      if (!qzero(k))
        cs.push(
          k.n < 0
            ? ` + ${qstr(q(-k.n, k.d))}${OUT[j]}`
            : ` − ${qstr(k)}${OUT[j]}`,
        );
      w = w.map((t, i) => qsub(t, qmul(k, u[i])));
      for (let i = 0; i < 3; i++) rem[i] = qadd(rem[i], qmul(k, u[i]));
    });
    outs.push(w);
    removed.push(rem);
    coefs.push(cs);
  });
  const num = (v: Q[]) => v.map(qval);
  const len2 = outs.map((u) => dotQ(u, u));
  const shown = outs.slice(0, step);
  // R = QᵀA: entries qᵢᵀaⱼ = (Aᵢᵀaⱼ)/‖Aᵢ‖.
  const R = outs.map((u, i) =>
    vs.map((v, j) =>
      j < i || qzero(len2[i]) ? 0 : qval(dotQ(u, v)) / Math.sqrt(qval(len2[i])),
    ),
  );
  const f = (n: number) => {
    const r = Math.abs(n) < 5e-10 ? 0 : n;
    return (
      (r < 0 ? "−" : "") +
      Math.abs(r)
        .toFixed(3)
        .replace(/\.?0+$/, "")
    );
  };
  const dependent = len2.some(qzero);

  return (
    <Viz label="Gram–Schmidt, one vector at a time">
      <Controls>
        <Choice
          label="vectors"
          value={c}
          onChange={setC}
          options={(Object.keys(CASES) as Case[]).map((k) => ({
            value: k,
            label: CASES[k].label,
          }))}
        />
      </Controls>
      <Controls>
        <Stepper
          label="step"
          value={step}
          min={0}
          max={3}
          onChange={setStep}
          format={(n) => `${n} of 3`}
        />
        {view.controls}
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot3D
          range={1.3}
          az={view.az}
          el={view.el}
          width={440}
          height={380}
          label="the inputs a, b, c and the orthogonal outputs A, B, C"
        >
          {(p) => (
            <>
              {vs.map((v, i) => (
                <Arrow3
                  key={`in${i}`}
                  p={p}
                  a={[0, 0, 0]}
                  b={num(v)}
                  color={COLORS[i]}
                  width={1.5}
                  dash="4 4"
                />
              ))}
              {step > 0 && step - 1 > 0 && !qzero(len2[step - 1]) && (
                <Arrow3
                  p={p}
                  a={num(removed[step - 1])}
                  b={num(vs[step - 1])}
                  color="currentColor"
                  width={1.2}
                  dash="2 3"
                />
              )}
              {shown.map((u, i) => (
                <Arrow3
                  key={`out${i}`}
                  p={p}
                  a={[0, 0, 0]}
                  b={num(u)}
                  color={COLORS[i]}
                  width={3.2}
                />
              ))}
            </>
          )}
        </Plot3D>
      </div>
      <p style={{ textAlign: "center", fontSize: 14 }}>
        dashed: the inputs a, b, c · solid: the orthogonal A, B, C · dotted: the
        last subtraction
      </p>
      {shown.map((u, i) => (
        <p key={i} className="mono-line" style={{ textAlign: "center" }}>
          {OUT[i]} = {IN[i]}
          {coefs[i].join("")} = {vq(u)} · ‖{OUT[i]}‖² = {qstr(len2[i])}
        </p>
      ))}
      {step === 3 && !dependent && (
        <p className="mono-line" style={{ textAlign: "center" }}>
          R = QᵀA = [{R.map((row) => row.map(f).join(" ")).join("; ")}] · upper
          triangular
        </p>
      )}
      <Readout>
        {step === 0
          ? "Three independent directions that are not perpendicular. Step through the process."
          : dependent && step === 3
            ? "The third vector lies in the plane of the first two, so nothing is left after the subtraction: C = 0. Gram–Schmidt detects dependence, and the span is only a plane."
            : step === 3
              ? "A, B and C are mutually perpendicular and span the same space as a, b and c. Dividing by their lengths gives Q, and the coefficients that were subtracted fill the upper triangular R with A = QR."
              : `Each new vector loses its projections onto the earlier outputs, and what remains is perpendicular to all of them. The span of the first ${step} outputs equals the span of the first ${step} inputs.`}
      </Readout>
    </Viz>
  );
}
