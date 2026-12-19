"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Arrow3, Face, Plot3D, useView } from "./Plot3D";
import { qstr, rref, toQ, type Q } from "./linalg";

const PRESETS = {
  free: { vs: [[1, 0, 0], [1, 1, 0], [1, 1, 1]], label: "independent" },
  sum: { vs: [[1, 2, 0], [0, 1, 2], [1, 3, 2]], label: "v₃ = v₁ + v₂" },
  line: { vs: [[1, 1, 2], [-2, -2, -4], [0, 1, 0]], label: "v₂ parallel to v₁" },
  zero: { vs: [[2, 1, 0], [0, 0, 0], [1, 0, 1]], label: "contains 0" },
} as const;
type Key = keyof typeof PRESETS;

const COLORS = ["var(--link)", "var(--success)", "var(--error)"];

/** Strang 2.3 (2E, 2F) and Lay 1.7: v₁, v₂, v₃ are independent exactly when Ac = 0 forces c = 0. */
export function IndependenceTest() {
  const [vs, setVs] = useState<number[][]>(PRESETS.free.vs.map((v) => [...v]));
  const [key, setKey] = useState<Key | "own">("free");
  const { az, el, controls } = useView(30, 20);
  const A = [0, 1, 2].map((i) => vs.map((v) => v[i]));
  const { R, pivotCols } = rref(toQ(A));
  const free = [0, 1, 2].filter((j) => !pivotCols.includes(j));
  let relation: Q[] | null = null;
  if (free.length > 0) {
    const f = free[0];
    const c: Q[] = [0, 1, 2].map(() => ({ n: 0, d: 1 }));
    c[f] = { n: 1, d: 1 };
    pivotCols.forEach((pc, i) => {
      c[pc] = { n: -R[i][f].n, d: R[i][f].d };
    });
    relation = c;
  }
  const set = (i: number, k: number) => (n: number) => {
    setKey("own");
    setVs(vs.map((v, a) => (a === i ? v.map((t, b) => (b === k ? n : t)) : v)));
  };
  const range = Math.max(3, ...vs.flat().map(Math.abs)) * 1.2;
  const rank = pivotCols.length;
  const term = (c: Q, i: number) => {
    const s = qstr(c);
    return s === "1" ? `v${"₁₂₃"[i]}` : s === "−1" ? `−v${"₁₂₃"[i]}` : `${s}v${"₁₂₃"[i]}`;
  };
  return (
    <Viz label="Independent or dependent?">
      <Controls>
        <Choice
          label="preset"
          value={key === "own" ? ("" as Key) : key}
          onChange={(k: Key) => {
            setKey(k);
            setVs(PRESETS[k].vs.map((v) => [...v]));
          }}
          options={(Object.keys(PRESETS) as Key[]).map((k) => ({ value: k, label: PRESETS[k].label }))}
        />
      </Controls>
      {vs.map((v, i) => (
        <Controls key={i}>
          <span className="stepper-label" style={{ color: COLORS[i] }}>
            v{"₁₂₃"[i]}
          </span>
          {v.map((t, k) => (
            <Stepper key={k} label={"xyz"[k]} value={t} min={-4} max={4} onChange={set(i, k)} />
          ))}
        </Controls>
      ))}
      <Plot3D range={range} az={az} el={el} label="The three vectors, with the parallelepiped they span when they are independent.">
        {(p) => {
          const [a, b, c] = vs;
          const add = (...ws: number[][]) => [0, 1, 2].map((k) => ws.reduce((s, w) => s + w[k], 0));
          const o = [0, 0, 0];
          return (
            <>
              {rank === 3 ? (
                <>
                  <Face p={p} pts={[o, a, add(a, b), b]} color="var(--link)" opacity={0.08} />
                  <Face p={p} pts={[o, b, add(b, c), c]} color="var(--link)" opacity={0.08} />
                  <Face p={p} pts={[o, a, add(a, c), c]} color="var(--link)" opacity={0.08} />
                  <Face p={p} pts={[c, add(a, c), add(a, b, c), add(b, c)]} color="var(--link)" opacity={0.08} />
                </>
              ) : rank === 2 ? (
                <Face
                  p={p}
                  pts={(() => {
                    const basis = pivotCols.map((j) => vs[j]);
                    const s = 1.5;
                    const [u, w] = basis;
                    return [
                      [-s * u[0] - s * w[0], -s * u[1] - s * w[1], -s * u[2] - s * w[2]],
                      [s * u[0] - s * w[0], s * u[1] - s * w[1], s * u[2] - s * w[2]],
                      [s * u[0] + s * w[0], s * u[1] + s * w[1], s * u[2] + s * w[2]],
                      [-s * u[0] + s * w[0], -s * u[1] + s * w[1], -s * u[2] + s * w[2]],
                    ];
                  })()}
                  color="var(--error)"
                  opacity={0.12}
                />
              ) : null}
              {vs.map((v, i) => (
                <Arrow3 key={i} p={p} a={o} b={v} color={COLORS[i]} />
              ))}
            </>
          );
        }}
      </Plot3D>
      <Controls>{controls}</Controls>
      <p className="mono-line">
        rank of [v₁ v₂ v₃] = {rank}
        {relation ? ` · ${relation.map((c, i) => (c.n === 0 ? "" : term(c, i))).filter(Boolean).join(" + ").replace(/\+ −/g, "− ")} = 0` : ""}
      </p>
      <Readout>
        {rank === 3
          ? "Independent: the only combination c₁v₁ + c₂v₂ + c₃v₃ that gives 0 is the one with every c = 0. The three arrows do not lie in a plane, and they span a solid box (a parallelepiped). Each of them adds a new direction."
          : `Dependent: the combination shown gives 0 with weights not all zero, so one vector is a combination of the others and adds no new direction. The three arrows lie ${rank === 2 ? "in one plane (shaded)" : rank === 1 ? "on one line" : "at the origin"}.`}
      </Readout>
    </Viz>
  );
}
