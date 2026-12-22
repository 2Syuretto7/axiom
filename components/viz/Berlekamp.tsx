"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { type P, deg, gcdP, inv, mod, powmod, show, sub, trim } from "./gfp";

const EX: { p: number; f: P }[] = [
  { p: 2, f: [1, 0, 0, 0, 1, 1] },
  { p: 3, f: [1, 0, 0, 0, 1] },
  { p: 2, f: [1, 1, 0, 0, 1] },
  { p: 7, f: [6, 4, 1, 0, 0, 1] },
  { p: 2, f: [1, 1, 0, 0, 1, 0, 1] },
  { p: 5, f: [4, 0, 0, 0, 0, 0, 1] },
];

/** A basis of the null space of Q − I over F_p, with the constant 1 first. */
function nullspace(Q: number[][], p: number): P[] {
  const n = Q.length;
  const m = Q.map((r, i) => r.map((a, j) => mod(a - (i === j ? 1 : 0), p)));
  const piv: number[] = [];
  let r = 0;
  for (let c = 0; c < n; c++) {
    const k = m.findIndex((row, i) => i >= r && row[c] !== 0);
    if (k < 0) continue;
    [m[r], m[k]] = [m[k], m[r]];
    const t = inv(m[r][c], p);
    m[r] = m[r].map((a) => (a * t) % p);
    for (let i = 0; i < n; i++) if (i !== r && m[i][c]) m[i] = m[i].map((a, j) => mod(a - m[i][c] * m[r][j], p));
    piv.push(c);
    r++;
  }
  const out: P[] = [];
  for (let c = 0; c < n; c++) {
    if (piv.includes(c)) continue;
    const v = Array(n).fill(0);
    v[c] = 1;
    piv.forEach((q, i) => (v[q] = mod(-m[i][c], p)));
    out.push(trim(v));
  }
  return out;
}

/** Dummit and Foote 14.3, exercises 12 to 17: Berlekamp's factorisation, step by step. */
export function Berlekamp() {
  const [e, setE] = useState("0");
  const [i, setI] = useState(1);
  const [s, setS] = useState(0);
  const { p, f } = EX[Number(e)];
  const n = deg(f);
  const cols = Array.from({ length: n }, (_, j) => powmod([0, 1], p * j, f, p));
  const Q = Array.from({ length: n }, (_, r) => cols.map((c) => c[r] ?? 0));
  const V = nullspace(Q, p);
  const k = V.length;
  const g = V[Math.min(i, k - 1)];
  const h = k > 1 ? gcdP(f, sub(g, [s], p), p) : f;
  const parts = k > 1 ? Array.from({ length: p }, (_, t) => gcdP(f, sub(g, [t], p), p)).filter((w) => deg(w) > 0) : [f];
  return (
    <Viz label="Berlekamp's algorithm">
      <Controls>
        <Choice
          label="Polynomial"
          value={e}
          onChange={(v) => {
            setE(v);
            setI(1);
            setS(0);
          }}
          options={EX.map((x, j) => ({ value: String(j), label: `${show(x.f)} mod ${x.p}` }))}
        />
      </Controls>
      <div style={{ overflowX: "auto", display: "flex", justifyContent: "center" }}>
        <table style={{ borderCollapse: "collapse", fontVariantNumeric: "tabular-nums", width: "auto" }}>
          <caption style={{ fontSize: 13, paddingBottom: 6 }}>Q: the column of xʲ holds the remainder of x^({p}j)</caption>
          <thead>
            <tr>
              <th />
              {cols.map((_, j) => (
                <th key={j} style={{ padding: "2px 10px", fontWeight: 400, opacity: 0.7 }}>
                  {show([...Array(j).fill(0), 1])}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Q.map((r, a) => (
              <tr key={a}>
                <th style={{ padding: "2px 10px", fontWeight: 400, opacity: 0.7 }}>{show([...Array(a).fill(0), 1])}</th>
                {r.map((c, j) => (
                  <td key={j} style={{ padding: "2px 10px", textAlign: "center", border: "1px solid var(--line, currentColor)", color: c ? "var(--link)" : undefined }}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {k > 1 ? (
        <Controls>
          {k > 2 ? <Stepper label="basis element" value={i} min={1} max={k - 1} onChange={setI} /> : null}
          <Stepper label="s" value={s} min={0} max={p - 1} onChange={setS} />
        </Controls>
      ) : null}
      <Readout>
        The solutions of (Q − I)b = 0 are spanned by {V.map((v) => show(v)).join(", ")}. The dimension is {k}, so there {k === 1 ? "is one factor: the polynomial is irreducible." : `are ${k} irreducible factors.`}
        {k > 1 ? (
          <>
            {" "}
            With g = {show(g)}: gcd(f, g − {s}) = {show(h)}. Over all s this g gives f = {parts.map((w) => `(${show(w)})`).join("")}
            {parts.length < k ? ", which is not yet finished: use another basis element on the pieces." : ", all the factors."}
          </>
        ) : null}
      </Readout>
    </Viz>
  );
}
