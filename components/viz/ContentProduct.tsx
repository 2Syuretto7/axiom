"use client";

import { useState } from "react";
import { gcd } from "./groups";
import { polyString } from "./poly";
import { signed } from "./quadratic";
import { tint, Pick } from "./gparts";
import { Controls, Readout, Stepper, Viz } from "./parts";

const content = (f: number[]) => f.reduce((s, x) => gcd(s, x), 0);

/** Artin 12.3.4: why a prime that divides no whole factor cannot divide the whole product. */
export function ContentProduct() {
  const [f, setF] = useState([4, 3, 2]);
  const [g, setG] = useState([2, 5, 6]);
  const [p, setP] = useState("2");
  const q = Number(p);
  const h = Array.from({ length: 5 }, (_, k) => f.reduce((s, x, i) => s + x * (g[k - i] ?? 0), 0));
  const [cf, cg, ch] = [content(f), content(g), content(h)];
  // The last coefficient of each factor that survives modulo p.
  const lead = (v: number[]) => v.reduce((s, x, i) => (x % q ? i : s), -1);
  const [i0, j0] = [lead(f), lead(g)];
  const edit = (v: number[], set: (v: number[]) => void, name: string) => (
    <div className="gp-row">
      <p className="gp-label">
        {name} = {polyString(v)}
      </p>
      <Controls>
        {[2, 1, 0].map((i) => (
          <Stepper key={i} label={["1", "x", "x²"][i]} value={v[i]} min={-9} max={9} onChange={(x) => set(v.map((y, j) => (j === i ? x : y)))} />
        ))}
      </Controls>
    </div>
  );
  return (
    <Viz label="content and Gauss's lemma">
      {edit(f, setF, "f")}
      {edit(g, setG, "g")}
      <Controls>
        <Pick label="Look modulo p" value={p} onChange={setP} options={["2", "3", "5", "7"].map((value) => ({ value, label: value }))} />
      </Controls>
      <table className="gp-table" style={{ margin: "8px auto" }}>
        <thead>
          <tr>
            <th></th>
            {[2, 1, 0].map((j) => (
              <th key={j}>{signed(g[j])}{["", "x", "x²"][j]}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[2, 1, 0].map((i) => (
            <tr key={i}>
              <th>{signed(f[i])}{["", "x", "x²"][i]}</th>
              {[2, 1, 0].map((j) => {
                const v = f[i] * g[j];
                return (
                  <td key={j} className={i === i0 && j === j0 ? "gp-hit" : undefined} style={{ background: v % q ? tint(i + j, 5, 0.35) : undefined, opacity: v % q ? 1 : 0.4, padding: "6px 14px" }}>
                    {signed(v)}
                    {["", "x", "x²", "x³", "x⁴"][i + j]}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        fg = {polyString(h)}. Contents: c(f) = {cf}, c(g) = {cg}, c(fg) = {ch}{cf && cg ? ` = ${cf} · ${cg}` : ""}. Faded cells are 0 modulo {q}. {i0 < 0 || j0 < 0 ? `${q} divides every coefficient of ${i0 < 0 ? "f" : "g"}, so it divides the whole product.` : `The outlined cell pairs the highest coefficients that ${q} does not divide, ${signed(f[i0])} and ${signed(g[j0])}. All others in the same power of x are 0 modulo ${q}, so the coefficient of ${["1", "x", "x²", "x³", "x⁴"][i0 + j0]} in fg, ${signed(h[i0 + j0])}, is not divisible by ${q}. So ${q} does not divide c(fg).`}
      </Readout>
    </Viz>
  );
}
