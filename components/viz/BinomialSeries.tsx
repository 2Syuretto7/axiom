"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

const RS = [-2, -1, -0.5, 1 / 3, 0.5, 1.5, 2, 3];
const RNAME = ["−2", "−1", "−1/2", "1/3", "1/2", "3/2", "2", "3"];
const binom = (r: number, k: number) => { let c = 1; for (let i = 0; i < k; i++) c *= (r - i) / (i + 1); return c; };

/** The binomial series for (1 + x)^r: partial sums against the function, and the first coefficients. */
export function BinomialSeries() {
  const [ri, setRi] = useState(4);
  const [N, setN] = useState(4);
  const [view, setView] = useState("graph");
  const r = RS[ri];
  const integer = Number.isInteger(r) && r >= 0;
  const f = (x: number) => (x <= -1 ? (r > 0 ? 0 : NaN) : Math.pow(1 + x, r));
  const S = (x: number) => { let s = 0; for (let k = 0; k <= N; k++) s += binom(r, k) * Math.pow(x, k); return s; };
  const coefs = Array.from({ length: 7 }, (_, k) => binom(r, k));
  const x0 = 0.5;
  return (
    <Viz label="binomial series">
      <Controls>
        <Stepper label="exponent r" value={ri} min={0} max={RS.length - 1} onChange={setRi} format={(i) => RNAME[i]} />
        <Stepper label="terms up to xᴺ, N" value={N} min={1} max={30} onChange={setN} />
        <Choice label="Show" value={view} onChange={setView} options={[{ value: "graph", label: "graph" }, { value: "coef", label: "coefficients" }]} />
      </Controls>
      <p className="mono-line">
        (1 + x)^{RNAME[ri]} at x = {x0}: {fmt(f(x0), 6)} · <span className="hot">sum to x^{N}: {fmt(S(x0), 6)}</span>
      </p>
      {view === "graph" ? (
        <Plot xmin={-1.5} xmax={1.5} ymin={-1} ymax={5} width={520} height={260} label={`The binomial series for (1 + x) to the power ${RNAME[ri]}, summed to degree ${N} (blue), and the function (red).`}>
          {(p) => (
            <>
              {!integer ? <rect x={p.x(-1)} y={p.y(5)} width={p.x(1) - p.x(-1)} height={p.y(-1) - p.y(5)} fill="var(--success)" fillOpacity={0.08} /> : null}
              <path d={curve(f, -1.5, 1.5, p, 400, 1e3, 4)} fill="none" stroke="var(--error)" strokeWidth={2} />
              <path d={curve(S, -1.5, 1.5, p, 400, 1e3)} fill="none" stroke="var(--link)" strokeWidth={2} />
            </>
          )}
        </Plot>
      ) : (
        <table>
          <thead><tr><th>k</th>{coefs.map((_, k) => <th key={k}>{k}</th>)}</tr></thead>
          <tbody><tr><td>C(r, k)</td>{coefs.map((c, k) => <td key={k}>{fmt(c, 4)}</td>)}</tr></tbody>
        </table>
      )}
      <Readout>{integer ? `For a whole-number exponent the coefficients C(r, k) are zero from k = ${r + 1} on: the series stops, and it is the binomial theorem, valid for every x.` : `For any other exponent the coefficients C(r, k) = r(r − 1)⋯(r − k + 1)/k! never vanish, the ratio of terms tends to |x|, and the series converges to (1 + x)^r on (−1, 1) (shaded), and diverges for |x| > 1.`}</Readout>
    </Viz>
  );
}
