"use client";

import { useState } from "react";
import { gcd, up } from "./groups";
import { deg, factorSmall, isPrime, red, show } from "./gfp";
import { evalPoly, polyString } from "./poly";
import { Act } from "./gparts";
import { Controls, Readout, Stepper, Viz } from "./parts";

const TRY: [string, number[]][] = [
  ["x³ − 3x − 1", [-1, -3, 0, 1, 0]],
  ["x⁴ − 4x² + 8x + 2", [2, 8, -4, 0, 1]],
  ["x⁴ + x³ + x² + x + 1", [1, 1, 1, 1, 1]],
  ["x⁴ + 1", [1, 0, 0, 0, 1]],
  ["x⁴ + 4", [4, 0, 0, 0, 1]],
  ["2x³ − x² + 2x − 1", [-1, 2, -1, 2, 0]],
];
const divisors = (n: number) => Array.from({ length: Math.abs(n) }, (_, i) => i + 1).filter((d) => n % d === 0);
const eisenstein = (f: number[]) => divisors(f[0]).find((p) => isPrime(p) && f[f.length - 1] % p !== 0 && f.slice(0, -1).every((a) => a % p === 0) && f[0] % (p * p) !== 0);
/** f(x + c) */
const shift = (f: number[], c: number) => f.reduceRight<number[]>((s, a) => {
  const t = [0, ...s];
  s.forEach((v, i) => (t[i] += c * v));
  t[0] += a;
  return t;
}, []);
/** An integer factorisation of a primitive quartic into quadratics, by trying divisors. */
function quadratics(f: number[]): [number[], number[]] | null {
  const signs = (n: number) => divisors(n).flatMap((d) => [d, -d]);
  for (const a of divisors(f[4])) for (const c of signs(f[0])) for (let b = -60; b <= 60; b++) {
    const [A, C] = [f[4] / a, f[0] / c];
    // (ax² + bx + c)(Ax² + Bx + C): the x³ coefficient gives B.
    const B = (f[3] - b * A) / a;
    if (Number.isInteger(B) && a * C + b * B + c * A === f[2] && b * C + c * B === f[1]) return [[c, b, a], [C, B, A]];
  }
  return null;
}

/** Dummit and Foote 9.4: the irreducibility tests, run side by side on one polynomial. */
export function IrreducibilityLab() {
  const [c, setC] = useState([1, 1, 1, 1, 1]);
  const g = c.reduce((s, x) => gcd(s, x), 0) || 1;
  const f = c.map((x) => x / g);
  while (f.length && !f[f.length - 1]) f.pop();
  const n = f.length - 1;
  const fine = n >= 2 && f[0] !== 0;
  const cand = fine ? divisors(f[0]).flatMap((r) => divisors(f[n]).filter((s) => gcd(r, s) === 1).flatMap((s) => [[r, s], [-r, s]])) : [];
  const roots = cand.filter(([r, s]) => f.reduce((t, a, i) => t + a * r ** i * s ** (n - i), 0) === 0);
  const frac = ([r, s]: number[]) => `${r < 0 ? "−" : ""}${Math.abs(r)}${s > 1 ? `/${s}` : ""}`;
  const shifts = fine ? [0, 1, -1, 2, -2].map((k) => ({ k, h: shift(f, k) })).filter(({ h }) => h[0] !== 0) : [];
  const eis = shifts.map((s) => ({ ...s, p: eisenstein(s.h) })).find((s) => s.p);
  const mods = fine ? [2, 3, 5, 7].map((p) => ({ p, bad: f[n] % p === 0, fs: factorSmall(red(f, p), p) })) : [];
  const single = mods.find((m) => !m.bad && m.fs.length === 1 && m.fs[0].e === 1 && deg(m.fs[0].f) === n);
  const pair = fine && n === 4 && !roots.length ? quadratics(f) : null;
  const small = n <= 3 && fine;
  const verdict = !fine ? "Choose degree at least 2 and a non-zero constant term." : roots.length ? `Reducible: x = ${frac(roots[0])} is a root.` : small ? "Irreducible over ℚ: degree 2 or 3 and no rational root." : eis ? `Irreducible over ℚ, by Eisenstein at ${eis.p}${eis.k ? ` after x ↦ x ${eis.k < 0 ? "−" : "+"} ${Math.abs(eis.k)}` : ""}.` : single ? `Irreducible over ℚ: it is irreducible modulo ${single.p}.` : pair ? `Reducible with no rational root: f = (${polyString(pair[0])})(${polyString(pair[1])}). Only comparing coefficients finds this.` : "Irreducible over ℚ, but none of the quick tests shows it: comparing coefficients rules out two quadratics.";
  const row = (t: string, good: boolean, text: React.ReactNode) => (
    <tr>
      <th style={{ textAlign: "left" }}>{t}</th>
      <td className={good ? "gp-hit gp-wide" : "gp-wide"}>{text}</td>
    </tr>
  );
  return (
    <Viz label="an irreducibility laboratory">
      <div className="gp-chips">
        {TRY.map(([t, v]) => (
          <Act key={t} pressed={v.join() === c.join()} onClick={() => setC(v)}>
            {t}
          </Act>
        ))}
      </div>
      <Controls>
        {[4, 3, 2, 1, 0].map((i) => (
          <Stepper key={i} label={["1", "x", "x²", "x³", "x⁴"][i]} value={c[i]} min={-20} max={20} onChange={(v) => setC(c.map((x, j) => (j === i ? v : x)))} />
        ))}
      </Controls>
      {fine && (
        <div className="gp-scroll">
          <table className="gp-table">
            <tbody>
              {row("rational roots", roots.length > 0 || small, `${cand.length} candidates: ${cand.slice(0, 8).map(frac).join(", ")}${cand.length > 8 ? ", …" : ""}. ${roots.length ? `Root: ${roots.map(frac).join(", ")}` : "None is a root"}`)}
              {row("Eisenstein", !!eis, eis ? `prime ${eis.p}, for ${eis.k ? `f(x ${eis.k < 0 ? "−" : "+"} ${Math.abs(eis.k)}) = ` : ""}${polyString(eis.h)}` : "no prime works, even after shifts by ±1, ±2")}
              {mods.map((m) => (
                <tr key={m.p}>
                  <th style={{ textAlign: "left" }}>modulo {m.p}</th>
                  <td className={m === single ? "gp-hit gp-wide" : "gp-wide"}>{m.bad ? "the leading coefficient dies" : m.fs.map((h) => `(${show(h.f)})${h.e > 1 ? up(h.e) : ""}`).join("")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Readout>
        f = {polyString(f)}{g > 1 ? ` (content ${g} removed)` : ""}. {verdict} {fine && !roots.length && !pair && mods.every((m) => m.bad || m !== single) && !single ? "Every reduction shown factors, but that proves nothing: reduction can prove irreducibility, never the opposite." : ""}
        {fine && f.length > 0 && evalPoly(f, 0) === 0 ? " x divides f." : ""}
      </Readout>
    </Viz>
  );
}
