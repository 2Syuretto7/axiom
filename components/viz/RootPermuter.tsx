"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";

type Key = "cubic" | "quartic" | "biquadratic";
const T: Record<Key, { label: string; names: string[]; pts: [number, number][]; a: string; b: string; na: number; nb: number; imgA: string[]; imgB: string[] }> = {
  cubic: {
    label: "x³ − 2",
    names: ["α", "αω", "αω²"],
    pts: [0, 1, 2].map((k) => [1.26 * Math.cos((2 * Math.PI * k) / 3), 1.26 * Math.sin((2 * Math.PI * k) / 3)]),
    a: "image of α = ∛2",
    b: "image of ω",
    na: 3,
    nb: 2,
    imgA: ["α", "αω", "αω²"],
    imgB: ["ω", "ω²"],
  },
  quartic: {
    label: "x⁴ − 2",
    names: ["α", "iα", "−α", "−iα"],
    pts: [0, 1, 2, 3].map((k) => [1.19 * Math.cos((Math.PI * k) / 2), 1.19 * Math.sin((Math.PI * k) / 2)]),
    a: "image of α = ∜2",
    b: "image of i",
    na: 4,
    nb: 2,
    imgA: ["α", "iα", "−α", "−iα"],
    imgB: ["i", "−i"],
  },
  biquadratic: {
    label: "(x² − 2)(x² − 3)",
    names: ["√2", "−√2", "√3", "−√3"],
    pts: [
      [1.414, 0],
      [-1.414, 0],
      [1.732, 0],
      [-1.732, 0],
    ],
    a: "image of √2",
    b: "image of √3",
    na: 2,
    nb: 2,
    imgA: ["√2", "−√2"],
    imgB: ["√3", "−√3"],
  },
};

const perm = (k: Key, a: number, b: number): number[] => {
  if (k === "biquadratic") return [a, 1 - a, 2 + b, 3 - b];
  const n = T[k].na;
  // root j is α times a root of unity to the j; the automorphism sends it to index a ± j.
  return Array.from({ length: n }, (_, j) => (((b ? -j : j) + a) % n + n) % n);
};
const cycles = (p: number[], names: string[]) => {
  const seen = new Set<number>();
  const out: string[] = [];
  p.forEach((_, i) => {
    if (seen.has(i)) return;
    const c: string[] = [];
    for (let j = i; !seen.has(j); j = p[j]) {
      seen.add(j);
      c.push(names[j]);
    }
    if (c.length > 1) out.push(`(${c.join("  ")})`);
  });
  return out.join(" ") || "the identity";
};

/** Dummit and Foote 13.4 and 14.1: an automorphism of a splitting field is fixed by the images of the generators, and permutes the roots. */
export function RootPermuter({ start = "cubic" }: Record<string, string>) {
  const [k, setK] = useState<Key>((start in T ? start : "cubic") as Key);
  const [a, setA] = useState(1);
  const [b, setB] = useState(0);
  const t = T[k];
  const p = perm(k, a % t.na, b % t.nb);
  const id = p.every((x, i) => x === i);
  let order = 1;
  for (let q = [...p]; !q.every((x, i) => x === i) && order < 20; order++) q = q.map((x) => p[x]);
  return (
    <Viz label="automorphisms move the roots">
      <Controls>
        <Choice<Key>
          label="Polynomial"
          value={k}
          onChange={(v) => {
            setK(v);
            setA(1);
            setB(0);
          }}
          options={(Object.keys(T) as Key[]).map((value) => ({ value, label: T[value].label }))}
        />
      </Controls>
      <Controls>
        <Stepper label={t.a} value={a} min={0} max={t.na - 1} onChange={setA} format={(v) => t.imgA[v]} />
        <Stepper label={t.b} value={b} min={0} max={t.nb - 1} onChange={setB} format={(v) => t.imgB[v]} />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot xmin={-2.2} xmax={2.2} ymin={-1.8} ymax={1.8} width={440} height={360} label="the roots and where the automorphism sends them">
          {(s) => (
            <>
              <defs>
                <marker id="rp-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M0 0 L10 5 L0 10 z" fill="var(--link)" />
                </marker>
              </defs>
              {p.map((q, i) => {
                if (q === i) return null;
                const [x0, y0] = [s.x(t.pts[i][0]), s.y(t.pts[i][1])];
                const [x1, y1] = [s.x(t.pts[q][0]), s.y(t.pts[q][1])];
                const L = Math.hypot(x1 - x0, y1 - y0);
                const bend = k === "biquadratic" ? (i < 2 ? 0.28 : 0.5) : 0.18;
                const [mx, my] = [(x0 + x1) / 2 - bend * (y1 - y0), (y0 + y1) / 2 + bend * (x1 - x0)];
                const e = Math.hypot(x1 - mx, y1 - my);
                const cut = Math.min(9, L / 3) / e;
                return <path key={i} d={`M${x0} ${y0} Q${mx} ${my} ${x1 - cut * (x1 - mx)} ${y1 - cut * (y1 - my)}`} fill="none" stroke="var(--link)" strokeWidth={2} markerEnd="url(#rp-head)" />;
              })}
              {t.pts.map(([x, y], i) => (
                <g key={i}>
                  <circle cx={s.x(x)} cy={s.y(y)} r={6} fill={p[i] === i ? "var(--error)" : "currentColor"} />
                  <text x={s.x(x) + (k === "biquadratic" ? (Math.abs(x) > 1.5 ? Math.sign(x) * 20 : -Math.sign(x) * 20) : 16)} y={s.y(y) - 12} fontSize={14} textAnchor="middle" fill="currentColor">
                    {t.names[i]}
                  </text>
                </g>
              ))}
            </>
          )}
        </Plot>
      </div>
      <Readout>
        On the roots this is {cycles(p, t.names)}
        {id ? "" : `, an element of order ${order}`}. Fixed roots are red. There are {t.na} × {t.nb} = {t.na * t.nb} choices of images, and each gives exactly one automorphism of the splitting field
        {k === "quartic" ? ". That is only 8 of the 24 permutations of four roots: an automorphism must send −α to the negative of the image of α." : k === "cubic" ? ", so all 6 permutations of the three roots occur." : ": √2 can never go to √3, which is a root of another polynomial."}
      </Readout>
    </Viz>
  );
}
