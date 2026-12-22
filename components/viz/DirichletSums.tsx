"use client";

import { useState } from "react";
import { abs, by, type C, c, Curve, minus, Pair, plus, show } from "./complex";
import { Dot, Handle, Stage } from "./geo";
import { Choice, Controls, Readout, Viz } from "./parts";
import { fmt } from "./plot";
import { npow } from "./special";

const COEF = {
  one: { label: "1", a: () => 1, abs: 1, con: 1 },
  alt: { label: "1, −1, 1, −1, …", a: (n: number) => (n % 2 ? 1 : -1), abs: 1, con: 0 },
  chi: { label: "1, 0, −1, 0, …", a: (n: number) => [0, 1, 0, -1][n % 4], abs: 1, con: 0 },
  div: { label: "d(n)", a: (n: number) => { let d = 0; for (let k = 1; k * k <= n; k++) if (n % k === 0) d += k * k === n ? 1 : 2; return d; }, abs: 1, con: 1 },
};
type Coef = keyof typeof COEF;

/** Partial sums of a Dirichlet series and its half-planes of convergence. */
export function DirichletSums() {
  const [k, setK] = useState<Coef>("alt");
  const [p, setP] = useState<C>(c(0.6, 4));
  const N = 400;
  const T = COEF[k];
  const sums = [c(0)];
  for (let n = 1; n <= N; n++) sums.push(plus(sums[n - 1], by(npow(n, p), T.a(n))));
  const end = sums[N];
  const R = Math.max(1.2, ...sums.map((z) => Math.max(Math.abs(z.x), Math.abs(z.y)))) * 1.1;
  const spread = Math.max(...sums.slice(N / 2).map((z) => abs(minus(z, end))));
  const state = p.x > T.abs ? "absolutely" : p.x > T.con ? "yes" : "no";
  return (
    <Viz label="partial sums of a Dirichlet series">
      <Controls>
        <Choice label="aₙ" options={(Object.keys(COEF) as Coef[]).map((m) => ({ value: m, label: COEF[m].label }))} value={k} onChange={setK} />
      </Controls>
      <Pair names={["the exponent s", "the first 400 partial sums"]}
        left={
          <Stage xmin={-1} xmax={3} ymin={-2} ymax={8} width={220} label="Half planes of convergence" axes>
            {(s) => (
              <>
                <rect x={s.x(T.con)} y={s.y(8)} width={s.k * (3 - T.con)} height={10 * s.k} fill="var(--success)" opacity={0.14} />
                <rect x={s.x(T.abs)} y={s.y(8)} width={s.k * (3 - T.abs)} height={10 * s.k} fill="var(--success)" opacity={0.18} />
                <Handle p={p} s={s} name="s" onMove={setP} />
              </>
            )}
          </Stage>
        }
        right={
          <Stage xmin={-R} xmax={R} ymin={-R} ymax={R} width={330} label="Path of the partial sums" grid={false} axes>
            {(s) => (
              <>
                <Curve pts={sums} s={s} cls="tone-a" width={1.3} />
                <Dot p={end} s={s} cls="tone-c" />
              </>
            )}
          </Stage>
        }
      />
      <Readout>
        s = {show(p)}. {state === "absolutely" ? "The series converges absolutely." : state === "yes" ? "The series converges, but not absolutely: it needs the cancelling of the signs." : "The series diverges."} The sum of 400 terms is {show(end, 3)}; from the 200th on the partial sums still wander by {fmt(spread, 3)}. Light green: convergence. Darker: absolute convergence.
      </Readout>
    </Viz>
  );
}
