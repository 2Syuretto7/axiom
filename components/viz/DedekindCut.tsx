"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Kind = "sqrt" | "rational";

/** The cut {x in Q : x < 0 or x² < c} (or {x < r} for rational r), drawn through all fractions with denominator at most q. */
export function DedekindCut() {
  const [c, setC] = useState(2);
  const [q, setQ] = useState(6);
  const [kind, setKind] = useState<Kind>("sqrt");
  const inCut = (p: number, d: number) => (kind === "sqrt" ? p < 0 || p * p < c * d * d : p < c * d);
  const X = kind === "sqrt" ? 3 : c + 1;
  const pts: { x: number; d: number; inside: boolean }[] = [];
  const seen = new Set<string>();
  for (let d = 1; d <= q; d++) {
    for (let p = 0; p <= X * d; p++) {
      const g = gcd(p, d);
      const key = `${p / g}/${d / g}`;
      if (seen.has(key)) continue;
      seen.add(key);
      pts.push({ x: p / d, d, inside: inCut(p, d) });
    }
  }
  const ins = pts.filter((t) => t.inside).map((t) => t.x);
  const outs = pts.filter((t) => !t.inside).map((t) => t.x);
  const best = Math.max(...ins);
  const least = Math.min(...outs);
  const edge = kind === "sqrt" ? Math.sqrt(c) : c;
  const perfect = kind === "sqrt" && Number.isInteger(Math.sqrt(c));
  return (
    <Viz label="A real number as a cut in the rationals">
      <Controls>
        <Choice<Kind> label="Cut" value={kind} onChange={setKind} options={[{ value: "sqrt", label: "x² < c" }, { value: "rational", label: "x < c" }]} />
        <Stepper label="c" value={c} min={1} max={8} onChange={setC} />
        <Stepper label="largest denominator q" value={q} min={1} max={30} onChange={setQ} />
      </Controls>
      <Plot xmin={0} xmax={X} ymin={0} ymax={1} height={200} label={`Fractions between 0 and ${X} with denominator at most ${q}, coloured by whether they lie in the cut. Smaller denominators are drawn taller.`}>
        {(s) => (
          <>
            <line x1={s.x(0)} y1={s.y(0)} x2={s.x(X)} y2={s.y(0)} stroke="currentColor" opacity={0.5} />
            {pts.map((t, k) => (
              <line key={k} x1={s.x(t.x).toFixed(1)} y1={s.y(0)} x2={s.x(t.x).toFixed(1)} y2={s.y(0.9 / Math.sqrt(t.d)).toFixed(1)} stroke={t.inside ? "var(--link)" : "var(--error)"} strokeWidth={t.x === best || t.x === least ? 2.5 : 1} opacity={t.x === best || t.x === least ? 1 : 0.55} />
            ))}
            {edge <= X && <line x1={s.x(edge)} y1={s.y(0)} x2={s.x(edge)} y2={s.y(1)} stroke="var(--success)" strokeDasharray="4 3" />}
          </>
        )}
      </Plot>
      <p className="mono-line">
        largest fraction found in the cut: {fmt(best, 5)} · smallest found outside: {fmt(least, 5)} · gap {fmt(least - best, 5)}
      </p>
      <Readout>
        {kind === "sqrt" && !perfect
          ? `No rational squares to ${c}, so every fraction lands on one side or the other, and both sides creep towards √${c} ≈ ${fmt(edge, 5)} as q grows. Raise q and a new fraction always appears in the cut above the old best: the cut has no largest element, and the outside has no smallest. The cut itself is the real number √${c}.`
          : `Here the boundary ${fmt(edge, 3)} is itself rational and sits outside the cut, as the least element of Q − α. Raising q never beats it from inside, but the cut still has no largest element, which is exactly why condition (4) forbids including the boundary: {x < ${fmt(edge, 3)}} and {x ≤ ${fmt(edge, 3)}} would otherwise both name the same number.`}
      </Readout>
    </Viz>
  );
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}
