"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";

type Case = "fib" | "tri" | "markov" | "laxA" | "laxB" | "laxC" | "laxD";
type M2 = [number, number, number, number];
const CASES: Record<Case, { label: string; A: M2 }> = {
  fib: { label: "[1 1; 1 0]", A: [1, 1, 1, 0] },
  tri: { label: "[0 4; 0 .5]", A: [0, 4, 0, 0.5] },
  markov: { label: "[.9 .2; .1 .8]", A: [0.9, 0.2, 0.1, 0.8] },
  laxA: { label: "[3 2; 1 4]", A: [3, 2, 1, 4] },
  laxB: { label: "[3 2; −5 −3]", A: [3, 2, -5, -3] },
  laxC: { label: "[5 7; −3 −4]", A: [5, 7, -3, -4] },
  laxD: { label: "[5 6.9; −3 −4]", A: [5, 6.9, -3, -4] },
};

const fmt = (n: number, d = 3) => {
  const r = Math.round(n * 10 ** d) / 10 ** d;
  return r < 0 ? `−${-r}` : String(r === 0 ? 0 : r);
};

const mul = (p: M2, q: M2): M2 => [
  p[0] * q[0] + p[1] * q[2],
  p[0] * q[1] + p[1] * q[3],
  p[2] * q[0] + p[3] * q[2],
  p[2] * q[1] + p[3] * q[3],
];

const K = 40;

/** Strang 5.3 (stability of u_{k+1} = Au_k, the four examples from Lax), Lay 5.6: the eigenvalues against the unit circle decide whether the powers A^k die out, stay bounded or blow up. */
export function StabilityCircle() {
  const [c, setC] = useState<Case>("fib");
  const [t, setT] = useState(1);
  const A = CASES[c].A.map((v) => v * t) as M2;
  const tr = A[0] + A[3];
  const det = A[0] * A[3] - A[1] * A[2];
  const disc = tr * tr - 4 * det;
  const eig: { re: number; im: number }[] =
    disc >= 0
      ? [
          { re: (tr + Math.sqrt(disc)) / 2, im: 0 },
          { re: (tr - Math.sqrt(disc)) / 2, im: 0 },
        ]
      : [
          { re: tr / 2, im: Math.sqrt(-disc) / 2 },
          { re: tr / 2, im: -Math.sqrt(-disc) / 2 },
        ];
  const mods = eig.map((e) => Math.hypot(e.re, e.im));
  const rho = Math.max(...mods);
  const verdict =
    rho < 1 - 1e-9
      ? "stable: A^k → 0"
      : rho <= 1 + 1e-9
        ? "neutrally stable: the largest |λ| is exactly 1"
        : "unstable: A^k blows up";

  // log10 of the largest entry of A^k.
  const logs: number[] = [];
  let P: M2 = [1, 0, 0, 1];
  for (let k = 0; k <= K; k++) {
    const m = Math.max(...P.map(Math.abs));
    logs.push(m > 0 ? Math.max(-12, Math.log10(m)) : -12);
    P = mul(P, A);
  }
  const lo = Math.min(-1, Math.floor(Math.min(...logs)) - 1);
  const hi = Math.max(1, Math.ceil(Math.max(...logs)) + 1);
  const R = Math.max(1.5, rho * 1.2);

  return (
    <Viz label="Eigenvalues against the unit circle">
      <Controls>
        <Choice
          label="matrix"
          value={c}
          onChange={(v) => {
            setC(v);
            setT(1);
          }}
          options={(Object.keys(CASES) as Case[]).map((key) => ({
            value: key,
            label: CASES[key].label,
          }))}
        />
      </Controls>
      <Controls>
        <Stepper
          label="multiply A by"
          value={t}
          min={0.1}
          max={1.5}
          step={0.05}
          onChange={setT}
          format={(n) => fmt(n, 2)}
        />
      </Controls>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 12,
        }}
      >
        <Plot
          xmin={-R}
          xmax={R}
          ymin={-R}
          ymax={R}
          width={320}
          height={320}
          label="eigenvalues in the complex plane, with the unit circle"
        >
          {(s) => (
            <>
              <circle
                cx={s.x(0)}
                cy={s.y(0)}
                r={s.x(1) - s.x(0)}
                fill="var(--success)"
                fillOpacity={0.08}
                stroke="var(--success)"
              />
              {eig.map((e, i) => (
                <circle
                  key={i}
                  cx={s.x(e.re)}
                  cy={s.y(e.im)}
                  r={6 - i}
                  fill={mods[i] > 1 + 1e-9 ? "var(--error)" : "var(--link)"}
                />
              ))}
            </>
          )}
        </Plot>
        <Plot
          xmin={-1}
          xmax={K + 1}
          ymin={lo}
          ymax={hi}
          width={380}
          height={320}
          label="log10 of the largest entry of A^k, for k = 0 to 40"
        >
          {(s) => (
            <>
              <polyline
                points={logs.map((v, k) => `${s.x(k)},${s.y(v)}`).join(" ")}
                fill="none"
                stroke="currentColor"
                opacity={0.5}
              />
              {logs.map((v, k) => (
                <circle
                  key={k}
                  cx={s.x(k)}
                  cy={s.y(v)}
                  r={2.5}
                  fill="currentColor"
                />
              ))}
            </>
          )}
        </Plot>
      </div>
      <Readout>
        λ ={" "}
        {eig
          .map((e) =>
            Math.abs(e.im) < 1e-9
              ? fmt(e.re)
              : `${fmt(e.re)} ${e.im < 0 ? "−" : "+"} ${fmt(Math.abs(e.im))}i`,
          )
          .join(" and ")}
        , with |λ| = {mods.map((m) => fmt(m)).join(" and ")}. So the system is{" "}
        {verdict}. The right picture plots log10 of the largest entry of A^k: a
        straight line of slope log10 |λmax| once the largest eigenvalue takes
        over.
      </Readout>
    </Viz>
  );
}
