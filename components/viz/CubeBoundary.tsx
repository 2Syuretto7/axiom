"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { Plot, fmt, type Scale } from "./plot";

type Key = "square" | "annulus" | "disc";
type Cube = (s: number, t: number) => [number, number];
const CUBES: Record<Key, { name: string; c: Cube; box: number }> = {
  square: { name: "the standard square I², c(s, t) = (s, t)", c: (s, t) => [s, t], box: 1.4 },
  annulus: { name: "a piece of annulus, c(s, t) = (1 + s)(cos πt/2, sin πt/2)", c: (s, t) => [(1 + s) * Math.cos((Math.PI * t) / 2), (1 + s) * Math.sin((Math.PI * t) / 2)], box: 2.3 },
  disc: { name: "the disc, c(s, t) = s(cos 2πt, sin 2πt)", c: (s, t) => [s * Math.cos(2 * Math.PI * t), s * Math.sin(2 * Math.PI * t)], box: 1.3 },
};

const FACES: { i: number; a: number; name: string; at: (c: Cube, u: number) => [number, number] }[] = [
  { i: 1, a: 0, name: "c(0, u)", at: (c, u) => c(0, u) },
  { i: 1, a: 1, name: "c(1, u)", at: (c, u) => c(1, u) },
  { i: 2, a: 0, name: "c(u, 0)", at: (c, u) => c(u, 0) },
  { i: 2, a: 1, name: "c(u, 1)", at: (c, u) => c(u, 1) },
];

const pt = (p: [number, number]) => `(${fmt(p[0], 2)}, ${fmt(p[1], 2)})`;

/** Spivak chapter 4 (singular cubes, chains and the boundary, Theorem 4-12): the boundary of a singular 2-cube c is the 1-chain Σ (−1)^(i+a) c_(i,a) of its four faces. Each face is drawn with an arrow along its own parameter and coloured by its sign; with the signs included the faces run anticlockwise round the image. The boundary of the boundary is a 0-chain in which every corner occurs once with + and once with −, so ∂∂c = 0. */
export function CubeBoundary() {
  const [key, setKey] = useState<Key>("square");
  const C = CUBES[key];
  const curve = (f: (u: number) => [number, number], s: Scale) =>
    Array.from({ length: 61 }, (_, k) => f(k / 60)).map((p, k) => `${k ? "L" : "M"}${s.x(p[0]).toFixed(1)},${s.y(p[1]).toFixed(1)}`).join("");
  const terms: { coef: number; p: [number, number] }[] = [];
  for (const F of FACES) {
    const sign = (-1) ** (F.i + F.a);
    terms.push({ coef: sign, p: F.at(C.c, 1) }, { coef: -sign, p: F.at(C.c, 0) });
  }
  // group equal points
  const groups: { p: [number, number]; total: number; parts: number[] }[] = [];
  for (const t of terms) {
    const g = groups.find((q) => Math.hypot(q.p[0] - t.p[0], q.p[1] - t.p[1]) < 1e-9);
    if (g) { g.total += t.coef; g.parts.push(t.coef); } else groups.push({ p: t.p, total: t.coef, parts: [t.coef] });
  }
  const degenerate = FACES.filter((F) => {
    const a = F.at(C.c, 0), b = F.at(C.c, 0.5);
    return Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-9;
  });
  return (
    <Viz label="The boundary of a singular 2-cube">
      <Controls>
        <Choice<Key> label="Cube" value={key} onChange={setKey} options={(Object.keys(CUBES) as Key[]).map((k) => ({ value: k, label: CUBES[k].name }))} />
      </Controls>
      <Plot xmin={-C.box} xmax={C.box} ymin={-C.box} ymax={C.box} width={420} height={420} label={`The image of ${C.name}, with its four faces; faces with coefficient +1 are green and those with −1 red, each with an arrow in the direction of increasing parameter.`}>
        {(s) => (
          <>
            {Array.from({ length: 9 }, (_, k) => (
              <path key={`g${k}`} d={curve((u) => C.c(k / 8, u), s)} fill="none" stroke="currentColor" opacity={0.15} />
            ))}
            {Array.from({ length: 9 }, (_, k) => (
              <path key={`h${k}`} d={curve((u) => C.c(u, k / 8), s)} fill="none" stroke="currentColor" opacity={0.15} />
            ))}
            {FACES.map((F) => {
              const sign = (-1) ** (F.i + F.a);
              const col = sign > 0 ? "var(--success)" : "var(--error)";
              const m = F.at(C.c, 0.55);
              const b = F.at(C.c, 0.45);
              const dx = s.x(m[0]) - s.x(b[0]);
              const dy = s.y(m[1]) - s.y(b[1]);
              const L = Math.hypot(dx, dy);
              const ux = L > 0 ? dx / L : 0;
              const uy = L > 0 ? dy / L : 0;
              const X = s.x(m[0]);
              const Y = s.y(m[1]);
              return (
                <g key={`${F.i}${F.a}`}>
                  <path d={curve((u) => F.at(C.c, u), s)} fill="none" stroke={col} strokeWidth={3} />
                  {L > 0 ? <path d={`M${X - 9 * ux + 5 * uy},${Y - 9 * uy - 5 * ux}L${X},${Y}L${X - 9 * ux - 5 * uy},${Y - 9 * uy + 5 * ux}`} fill="none" stroke={col} strokeWidth={2.5} /> : <circle cx={X} cy={Y} r={5} fill={col} />}
                </g>
              );
            })}
          </>
        )}
      </Plot>
      <Readout>
        {`∂c = −c(0, ·) + c(1, ·) + c(·, 0) − c(·, 1), that is, −c₍₁,₀₎ + c₍₁,₁₎ + c₍₂,₀₎ − c₍₂,₁₎. ${degenerate.length ? `Here the face${degenerate.length > 1 ? "s" : ""} ${degenerate.map((F) => F.name).join(" and ")} ${degenerate.length > 1 ? "are" : "is"} constant (degenerate), so ${degenerate.length > 1 ? "they contribute" : "it contributes"} nothing to any integral. ` : ""}${key === "disc" ? "The faces c(·, 0) and c(·, 1) are the same segment with opposite signs, so they cancel in every integral, and ∂c behaves like the circle c(1, ·) traversed once anticlockwise. " : ""}Each face contributes its end point with its own sign and its starting point with the opposite sign. Collecting the corner terms of ∂(∂c): ${groups.map((g) => `${pt(g.p)}: ${g.parts.map((x) => (x > 0 ? "+1" : "−1")).join(" ")} = ${g.total}`).join("; ")}. Every corner cancels, so ∂(∂c) = 0.`}
      </Readout>
    </Viz>
  );
}
