"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { gcd } from "./groups";
import { tint } from "./gparts";

/** Artin 11.6.2: an idempotent e cuts ℤ/n into Re × Re′. */
export function IdempotentSplit() {
  const [n, setN] = useState("12");
  const m = Number(n);
  const E = Array.from({ length: m }, (_, e) => e).filter((e) => (e * e) % m === e);
  const [sel, setSel] = useState(4);
  const [r, setR] = useState(7);
  const e = E.includes(sel) ? sel : E[E.length > 2 ? 2 : 1];
  const f = (m + 1 - e) % m;
  const part = (x: number) => [...new Set(Array.from({ length: m }, (_, a) => (a * x) % m))].sort((a, b) => a - b);
  const [A, B] = [part(e), part(f)];
  const x = r % m;
  const [p, q] = [gcd(m, f), gcd(m, e)];
  return (
    <Viz label="cutting a ring with an idempotent">
      <Controls>
        <Choice label="Ring ℤ/n, n" value={n} onChange={setN} options={["6", "8", "12", "15", "30"].map((value) => ({ value, label: value }))} />
        <Choice label="Idempotent e" value={String(e)} onChange={(v) => setSel(Number(v))} options={E.map((v) => ({ value: String(v), label: String(v) }))} />
      </Controls>
      <div className="gp-scroll">
        <table className="gp-table">
          <thead>
            <tr>
              <th>+</th>
              {A.map((a) => (
                <th key={a} style={{ background: a === (x * e) % m ? tint(0, 3, 0.4) : undefined }}>
                  {a}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {B.map((b) => (
              <tr key={b}>
                <th style={{ background: b === (x * f) % m ? tint(1, 3, 0.4) : undefined }}>{b}</th>
                {A.map((a) => {
                  const v = (a + b) % m;
                  return (
                    <td key={a} className={v === x ? "gp-hit" : undefined} style={{ background: a === (x * e) % m ? tint(0, 3, 0.15) : b === (x * f) % m ? tint(1, 3, 0.15) : undefined }}>
                      <button type="button" aria-pressed={v === x} onClick={() => setR(v)}>
                        {v}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout>
        e = {e}: e² = {e * e} ≡ {e}, and e′ = 1 − e = {f}. The columns are Re = {`{${A.join(", ")}}`} and the rows Re′ = {`{${B.join(", ")}}`}. Every r is in exactly one cell: {x} = {x}e + {x}e′ = {(x * e) % m} + {(x * f) % m}. {e === 0 || e === 1 ? "This e is trivial, so one factor is 0 and nothing is cut." : `So ℤ/${m} ≅ ℤ/${p} × ℤ/${q}, and e plays the part of (1, 0).`} {E.length === 2 ? `ℤ/${m} has no idempotents but 0 and 1, so it cannot be cut: ${m} is a power of one prime.` : `There are ${E.length} idempotents, 2 for each of the ${Math.log2(E.length)} primes dividing ${m}, multiplied together.`}
      </Readout>
    </Viz>
  );
}
