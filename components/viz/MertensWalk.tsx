"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

const LIMIT = 10000;

function mobiusTable(n: number) {
  const mu = new Array<number>(n + 1).fill(1);
  const composite = new Array<boolean>(n + 1).fill(false);
  for (let p = 2; p <= n; p++) {
    if (composite[p]) continue;
    for (let m = p; m <= n; m += p) {
      if (m > p) composite[m] = true;
      mu[m] = -mu[m];
    }
    for (let m = p * p; m <= n; m += p * p) mu[m] = 0;
  }
  mu[0] = 0;
  return mu;
}

const MU = mobiusTable(LIMIT);

/** The Mertens function M(N) = μ(1) + … + μ(N), a walk that moves up at squarefree n with an even number of primes and down at those with an odd number. */
export function MertensWalk() {
  const [N, setN] = useState("200");
  const n = Number(N);
  let m = 0;
  let maxRatio = 0;
  let at = 1;
  const M: number[] = [0];
  for (let k = 1; k <= n; k++) {
    m += MU[k];
    M.push(m);
    const r = Math.abs(m) / Math.sqrt(k);
    if (k > 1 && r > maxRatio) {
      maxRatio = r;
      at = k;
    }
  }
  const W = 520;
  const H = 260;
  const pad = 24;
  const top = Math.sqrt(n);
  const x = (k: number) => pad + (k / n) * (W - 2 * pad);
  const y = (v: number) => H / 2 - (v / top) * (H / 2 - pad);
  let path = "";
  for (let k = 1; k <= n; k++) path += `${k === 1 ? "M" : "L"}${x(k).toFixed(1)} ${y(M[k]).toFixed(1)} `;
  let root = "";
  for (let i = 0; i <= 120; i++) {
    const k = (n * i) / 120;
    root += `${i === 0 ? "M" : "L"}${x(k).toFixed(1)} ${y(Math.sqrt(k)).toFixed(1)} `;
  }
  let neg = "";
  for (let i = 0; i <= 120; i++) {
    const k = (n * i) / 120;
    neg += `${i === 0 ? "M" : "L"}${x(k).toFixed(1)} ${y(-Math.sqrt(k)).toFixed(1)} `;
  }
  const small = n <= 30;
  return (
    <Viz label="the Mertens function">
      <Controls>
        <Choice
          label="N"
          value={N}
          onChange={setN}
          options={["30", "200", "1000", "10000"].map((v) => ({ value: v, label: v }))}
        />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`M(n) for n up to ${n}, between the curves ±√n`} style={{ width: "100%", maxWidth: W }}>
        <line x1={pad} x2={W - pad} y1={H / 2} y2={H / 2} stroke="currentColor" opacity={0.4} />
        <path d={root} fill="none" stroke="var(--link)" strokeDasharray="4 3" />
        <path d={neg} fill="none" stroke="var(--link)" strokeDasharray="4 3" />
        <path d={path} fill="none" stroke="currentColor" strokeWidth={1.5} />
        <text x={W - pad} y={y(top) + 14} fontSize={11} textAnchor="end" fill="currentColor" opacity={0.7}>
          √n
        </text>
        <text x={W - pad} y={y(-top) - 6} fontSize={11} textAnchor="end" fill="currentColor" opacity={0.7}>
          −√n
        </text>
      </svg>
      {small ? (
        <div className="viz-table viz-table-tight" style={{ overflowX: "auto" }}>
          <table>
            <tbody>
              <tr>
                <th>n</th>
                {M.slice(1).map((_, i) => (
                  <td key={i}>{i + 1}</td>
                ))}
              </tr>
              <tr>
                <th>μ(n)</th>
                {M.slice(1).map((_, i) => (
                  <td key={i}>{MU[i + 1]}</td>
                ))}
              </tr>
              <tr>
                <th>M(n)</th>
                {M.slice(1).map((v, i) => (
                  <td key={i} className={i + 1 === n ? "hot" : undefined}>
                    {v}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      ) : null}
      <Readout>
        {`M(${n}) = ${M[n]}. For 2 ≤ n ≤ ${n} the largest value of |M(n)|/√n is ${maxRatio.toFixed(3)}, at n = ${at}: the walk stays well inside the dashed curves ±√n. Mertens conjectured in 1897 that it always does; Odlyzko and te Riele proved in 1985 that it does not, though no single n where it escapes is known.`}
      </Readout>
    </Viz>
  );
}
