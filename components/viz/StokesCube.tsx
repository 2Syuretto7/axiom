"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt, type Scale } from "./plot";
import { FieldArrows, type V2 } from "./field";

type CK = "square" | "annulus" | "disc";
type FK = "xdy" | "mix" | "angle";
type Cube = (s: number, t: number) => [number, number];
const CUBES: Record<CK, { name: string; c: (k: number) => Cube; box: number }> = {
  square: { name: "square [−1, 1]², c(s, t) = (2s − 1, 2t − 1)", c: (k) => (s, t) => [k * (2 * s - 1), k * (2 * t - 1)], box: 2.2 },
  annulus: { name: "half annulus, c(s, t) = (1 + s)(cos πt, sin πt)", c: (k) => (s, t) => [k * (1 + s) * Math.cos(Math.PI * t), k * (1 + s) * Math.sin(Math.PI * t)], box: 2.2 },
  disc: { name: "disc, c(s, t) = s(cos 2πt, sin 2πt)", c: (k) => (s, t) => [k * s * Math.cos(2 * Math.PI * t), k * s * Math.sin(2 * Math.PI * t)], box: 2.2 },
};
const FORMS: Record<FK, { name: string; PQ: V2; dw: (x: number, y: number) => number }> = {
  xdy: { name: "x dy", PQ: (x) => [0, x], dw: () => 1 },
  mix: { name: "−x²y dx + xy² dy", PQ: (x, y) => [-x * x * y, x * y * y], dw: (x, y) => y * y + x * x },
  angle: { name: "(−y dx + x dy)/(x² + y²)", PQ: (x, y) => { const r = x * x + y * y; return [-y / r, x / r]; }, dw: () => 0 },
};

/** Spivak Theorem 4-13: for a smooth 2-cube c and a 1-form ω defined on an open set containing its image, ∫_c dω = ∫_∂c ω. Both sides are computed numerically: the left as the integral of c*(dω) over the square, the right face by face with the signs (−1)^(i+a). For the angle form and the disc cube the image contains the origin, where ω is not defined, and the two sides differ. */
export function StokesCube() {
  const [ck, setCk] = useState<CK>("square");
  const [fk, setFk] = useState<FK>("mix");
  const [k10, setK10] = useState(10);
  const k = k10 / 10;
  const c = CUBES[ck].c(k);
  const F = FORMS[fk];
  const N = 240;
  const h = 1e-5;
  const faceInt = (f: (u: number) => [number, number]) => {
    let sum = 0;
    for (let j = 0; j < N; j++) {
      const u = (j + 0.5) / N;
      const [x, y] = f(u);
      const [x1, y1] = f(u + h);
      const [x0, y0] = f(u - h);
      const [P, Q] = F.PQ(x, y);
      sum += P * ((x1 - x0) / (2 * h)) + Q * ((y1 - y0) / (2 * h));
    }
    return sum / N;
  };
  const faces = [
    { sign: -1, name: "c(0, ·)", v: faceInt((u) => c(0, u)) },
    { sign: 1, name: "c(1, ·)", v: faceInt((u) => c(1, u)) },
    { sign: 1, name: "c(·, 0)", v: faceInt((u) => c(u, 0)) },
    { sign: -1, name: "c(·, 1)", v: faceInt((u) => c(u, 1)) },
  ].map((f) => ({ ...f, v: Number.isFinite(f.v) ? f.v : 0 }));
  const boundary = faces.reduce((a, f) => a + f.sign * f.v, 0);
  const M = 120;
  let inside = 0;
  for (let i = 0; i < M; i++)
    for (let j = 0; j < M; j++) {
      const s = (i + 0.5) / M;
      const t = (j + 0.5) / M;
      const [xs1, ys1] = c(s + h, t), [xs0, ys0] = c(s - h, t), [xt1, yt1] = c(s, t + h), [xt0, yt0] = c(s, t - h);
      const det = ((xs1 - xs0) * (yt1 - yt0) - (ys1 - ys0) * (xt1 - xt0)) / (4 * h * h);
      const [x, y] = c(s, t);
      inside += F.dw(x, y) * det;
    }
  inside /= M * M;
  const singular = fk === "angle" && ck !== "annulus";
  const curve = (f: (u: number) => [number, number], s: Scale) =>
    Array.from({ length: 81 }, (_, j) => f(j / 80)).map((p, j) => `${j ? "L" : "M"}${s.x(p[0]).toFixed(1)},${s.y(p[1]).toFixed(1)}`).join("");
  const B = CUBES[ck].box;
  return (
    <Viz label="Stokes' theorem on a singular 2-cube">
      <Controls>
        <Choice<CK> label="Cube" value={ck} onChange={setCk} options={(Object.keys(CUBES) as CK[]).map((x) => ({ value: x, label: CUBES[x].name }))} />
        <Choice<FK> label="Form ω" value={fk} onChange={setFk} options={(Object.keys(FORMS) as FK[]).map((x) => ({ value: x, label: FORMS[x].name }))} />
        <Stepper label="scale" value={k10} min={3} max={10} step={1} onChange={setK10} format={(v) => fmt(v / 10, 1)} />
      </Controls>
      <Plot xmin={-B} xmax={B} ymin={-B} ymax={B} width={420} height={420} label={`The coefficient field of ω = ${F.name} and the image of the cube, ${CUBES[ck].name}, scaled by ${fmt(k, 1)}, with its boundary drawn in blue.`}>
        {(s) => (
          <>
            <FieldArrows s={s} F={F.PQ} box={[-B, B, -B, B]} n={13} opacity={0.3} />
            {Array.from({ length: 7 }, (_, j) => (
              <path key={`a${j}`} d={curve((u) => c(j / 6, u), s)} fill="none" stroke="currentColor" opacity={0.15} />
            ))}
            {Array.from({ length: 7 }, (_, j) => (
              <path key={`b${j}`} d={curve((u) => c(u, j / 6), s)} fill="none" stroke="currentColor" opacity={0.15} />
            ))}
            <path d={curve((u) => c(0, u), s)} fill="none" stroke="var(--link)" strokeWidth={2.5} />
            <path d={curve((u) => c(1, u), s)} fill="none" stroke="var(--link)" strokeWidth={2.5} />
            <path d={curve((u) => c(u, 0), s)} fill="none" stroke="var(--link)" strokeWidth={2.5} />
            <path d={curve((u) => c(u, 1), s)} fill="none" stroke="var(--link)" strokeWidth={2.5} />
          </>
        )}
      </Plot>
      <Readout>
        {`Faces: ${faces.map((f) => `${f.sign > 0 ? "+" : "−"}∫ over ${f.name} = ${f.sign > 0 ? "" : "−"}(${fmt(f.v, 4)})`).join(", ")}; so ∫ over ∂c of ω = ${fmt(boundary, 4)}. And ∫ over c of dω = ∫ c*(dω) over the unit square = ${fmt(inside, 4)}. ${singular ? "These differ: the image of the cube contains the origin, where ω is not defined, so Stokes' theorem does not apply. Away from the origin dω = 0, yet ω has integral 2π round the boundary." : "The two agree (up to the error of the numerical integration), as Stokes' theorem says."}`}
      </Readout>
    </Viz>
  );
}
