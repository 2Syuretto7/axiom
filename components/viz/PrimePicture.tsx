"use client";

import { useState } from "react";
import { deg, factorSmall, red, show } from "./gfp";
import { up } from "./groups";
import { tap, Pick } from "./gparts";
import { Controls, Readout, Viz } from "./parts";

const F: Record<string, { c: number[]; ring: string }> = { "x² + 1": { c: [1, 0, 1], ring: "ℤ[i]" }, "x² − 2": { c: [-2, 0, 1], ring: "ℤ[√2]" }, "x² + 5": { c: [5, 0, 1], ring: "ℤ[√−5]" }, x: { c: [0, 1], ring: "ℤ" }, "x³ − 2": { c: [-2, 0, 0, 1], ring: "ℤ[∛2]" } };
const P = [2, 3, 5, 7, 11, 13];
type Sel = { kind: "curve" } | { kind: "line"; p: number } | { kind: "point"; p: number; i: number };

/** Dummit and Foote 7.4: prime and maximal ideals of ℤ[x], as lines, a curve and the points where they meet. */
export function PrimePicture() {
  const [key, setKey] = useState("x² + 1");
  const [sel, setSel] = useState<Sel>({ kind: "point", p: 5, i: 0 });
  const { c, ring } = F[key];
  const pts = P.map((p) => factorSmall(red(c, p), p));
  const X = (k: number) => 66 + k * 62;
  const Y = (k: number, i: number) => (pts[k].length === 1 ? 130 : pts[k].length === 2 ? 85 + 90 * i : 65 + 65 * i);
  const branch = (top: boolean) => P.map((_, k) => `${k ? "L" : "M"} ${X(k)} ${pts[k].length === 1 ? 130 : top ? Y(k, 0) : Y(k, pts[k].length - 1)}`).join(" ");
  const col = sel.kind === "curve" ? -1 : P.indexOf(sel.p);
  const point = sel.kind === "point" ? pts[col][Math.min(sel.i, pts[col].length - 1)] : null;
  return (
    <Viz label="prime ideals of ℤ[x] as a picture">
      <Controls>
        <Pick label="f" value={key} onChange={setKey} options={Object.keys(F).map((value) => ({ value, label: value }))} />
      </Controls>
      <svg viewBox="0 0 430 262" width={430} height={262} role="group" aria-label={`The curve ${key} = 0 over the primes`}>
        {P.map((p, k) => {
          const on = sel.kind === "line" && sel.p === p;
          return (
            <g key={p} {...tap(`The ideal (${p})`, () => setSel({ kind: "line", p }), on)}>
              <line x1={X(k)} x2={X(k)} y1={22} y2={222} stroke="transparent" strokeWidth={20} />
              <line x1={X(k)} x2={X(k)} y1={22} y2={222} stroke={on ? "var(--link)" : "currentColor"} strokeOpacity={on ? 1 : 0.4} strokeWidth={on ? 3.5 : 1.4} />
              <text x={X(k)} y={244} textAnchor="middle" fontSize={15} fill="currentColor">
                ({p})
              </text>
            </g>
          );
        })}
        <g {...tap(`The ideal (${key})`, () => setSel({ kind: "curve" }), sel.kind === "curve")}>
          {[true, false].map((t) => (
            <path key={String(t)} d={branch(t)} fill="none" stroke={sel.kind === "curve" ? "var(--link)" : "currentColor"} strokeOpacity={sel.kind === "curve" ? 1 : 0.55} strokeWidth={sel.kind === "curve" ? 3.5 : 1.8} />
          ))}
          <text x={8} y={134} fontSize={14} fill="currentColor">
            (f)
          </text>
        </g>
        {pts.map((fs, k) =>
          fs.map((h, i) => {
            const on = sel.kind === "point" && k === col && h === point;
            return (
              <g key={`${k}-${i}`} {...tap(`The ideal (${P[k]}, ${show(h.f)})`, () => setSel({ kind: "point", p: P[k], i }), on)}>
                <circle cx={X(k)} cy={Y(k, i)} r={5 + 3 * deg(h.f)} fill={on ? "var(--link)" : "var(--canvas)"} stroke={h.e > 1 ? "var(--error)" : "currentColor"} strokeWidth={h.e > 1 ? 3 : 1.8} />
              </g>
            );
          }),
        )}
      </svg>
      <Readout>
        {sel.kind === "line" && `(${sel.p}) is prime, because ℤ[x]/(${sel.p}) = 𝔽${"₀₁₂₃₄₅₆₇₈₉"[sel.p] ?? `₁${"₀₁₂₃"[sel.p - 10]}`}[x] is an integral domain. That ring is not a field, so (${sel.p}) is not maximal: the points on its line are larger ideals.`}
        {sel.kind === "curve" && `(${key}) is prime, because ℤ[x]/(${key}) ≅ ${ring} is an integral domain. It is not maximal: ${ring} is not a field.`}
        {point && sel.kind === "point" && `Modulo ${sel.p}, f = ${pts[col].length === 1 && point.e === 1 ? `${show(point.f)} is irreducible` : pts[col].map((h) => `(${show(h.f)})${h.e > 1 ? up(h.e) : ""}`).join("")}. The point is the ideal (${sel.p}, ${show(point.f)}). Its quotient is a field with ${sel.p}${deg(point.f) > 1 ? `${up(deg(point.f))} = ${sel.p ** deg(point.f)}` : ""} elements, so it is maximal. ${point.e > 1 ? "Here two branches of the curve touch: a repeated factor." : ""}`}{" "}
        Bigger dots are bigger residue fields. Tap a line, the curve or a dot.
      </Readout>
    </Viz>
  );
}
