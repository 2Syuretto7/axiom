"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "sq" | "cube" | "abs" | "quart";
const FN: Record<Key, { name: string; f: (x: number) => number; convex: string }> = {
  sq: { name: "x²", f: (x) => x * x, convex: "convex everywhere: f″ = 2 > 0" },
  cube: { name: "x³", f: (x) => x ** 3, convex: "concave on x < 0, convex on x > 0, with an inflection point at 0" },
  abs: { name: "|x|", f: Math.abs, convex: "only weakly convex: no derivative at 0, and its graph contains line segments" },
  quart: { name: "x⁴", f: (x) => x ** 4, convex: "convex everywhere, although f″(0) = 0: a positive second derivative is sufficient, not necessary" },
};

/** The chord between two points of a convex graph lies above it, and slopes of chords increase from left to right. */
export function ConvexChord() {
  const [key, setKey] = useState<Key>("sq");
  const [ai, setAi] = useState(-8);
  const [bi, setBi] = useState(6);
  const F = FN[key];
  const a = Math.min(ai, bi) / 6;
  const b = Math.max(ai, bi) / 6;
  const x = (a + b) / 2;
  const chord = (u: number) => F.f(a) + ((F.f(b) - F.f(a)) / (b - a)) * (u - a);
  const xs = Array.from({ length: 199 }, (_, j) => a + ((b - a) * (j + 1)) / 200);
  const above = xs.every((u) => F.f(u) < chord(u) - 1e-12);
  const weak = xs.every((u) => F.f(u) <= chord(u) + 1e-12);
  const s1 = (F.f(x) - F.f(a)) / (x - a);
  const s2 = (F.f(b) - F.f(a)) / (b - a);
  const s3 = (F.f(b) - F.f(x)) / (b - x);
  const same = ai === bi;
  return (
    <Viz label="chords above a convex graph">
      <Controls>
        <Choice label="Function" value={key} onChange={setKey} options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: FN[k].name }))} />
      </Controls>
      <Controls>
        <Stepper label="a" value={ai} min={-9} max={9} onChange={setAi} format={(k) => fmt(k / 6, 2)} />
        <Stepper label="b" value={bi} min={-9} max={9} onChange={setBi} format={(k) => fmt(k / 6, 2)} />
      </Controls>
      <Plot xmin={-1.6} xmax={1.6} ymin={-1.5} ymax={2} width={460} height={300} label={`Graph of ${F.name} with the chord from ${fmt(a, 2)} to ${fmt(b, 2)}.`}>
        {(s) => (
          <>
            <path d={curve(F.f, -1.6, 1.6, s, 400)} fill="none" stroke="currentColor" strokeWidth={2} />
            {same ? null : (
              <>
                <line x1={s.x(a)} y1={s.y(F.f(a))} x2={s.x(b)} y2={s.y(F.f(b))} stroke={weak ? "var(--success)" : "var(--link)"} strokeWidth={2} />
                <line x1={s.x(a)} y1={s.y(F.f(a))} x2={s.x(x)} y2={s.y(F.f(x))} stroke="currentColor" strokeWidth={1} strokeDasharray="4 3" />
                <line x1={s.x(x)} y1={s.y(F.f(x))} x2={s.x(b)} y2={s.y(F.f(b))} stroke="currentColor" strokeWidth={1} strokeDasharray="4 3" />
              </>
            )}
          </>
        )}
      </Plot>
      {same ? null : (
        <p className="mono-line">
          slopes with x = midpoint: [a, x] {fmt(s1, 3)} · [a, b] {fmt(s2, 3)} · [x, b] {fmt(s3, 3)}
        </p>
      )}
      <Readout>
        {same
          ? "Choose two different points a and b."
          : `${F.name} is ${F.convex}. On [${fmt(a, 2)}, ${fmt(b, 2)}] the graph lies ${above ? "strictly below the chord" : weak ? "on or below the chord, touching it" : "partly above the chord, so f is not convex there"}. ${s1 <= s2 && s2 <= s3 ? "The three slopes increase from left to right, as convexity demands." : "The three slopes do not increase, which convexity would forbid."}`}
      </Readout>
    </Viz>
  );
}
