"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Face, Plot3D, planePatch, useView, type Projector } from "./Plot3D";
import { cross, q, qmul, qadd, qstr, rref, toQ, type Q } from "./linalg";

const PRESETS = {
  planes: {
    label: "two planes",
    v: [
      [1, 0, 0],
      [0, 1, 0],
    ],
    w: [
      [0, 1, 1],
      [0, 0, 1],
    ],
  },
  lineIn: {
    label: "a plane and a line in it",
    v: [
      [1, 0, 0],
      [0, 1, 0],
    ],
    w: [
      [2, 1, 0],
      [0, 0, 0],
    ],
  },
  lineOut: {
    label: "a plane and a line across it",
    v: [
      [1, 0, 0],
      [0, 1, 0],
    ],
    w: [
      [1, 1, 1],
      [0, 0, 0],
    ],
  },
  lines: {
    label: "two lines",
    v: [
      [1, 0, 0],
      [0, 0, 0],
    ],
    w: [
      [1, 1, 0],
      [0, 0, 0],
    ],
  },
  same: {
    label: "the same plane twice",
    v: [
      [1, 0, 1],
      [0, 1, 1],
    ],
    w: [
      [1, 1, 2],
      [1, -1, 0],
    ],
  },
} as const;
type Key = keyof typeof PRESETS;

const R = 6;
const CV = "var(--link)";
const CW = "var(--success)";
const CI = "var(--error)";

function Sub({
  p,
  basis,
  color,
  width = 5,
}: {
  p: Projector;
  basis: number[][];
  color: string;
  width?: number;
}) {
  if (basis.length === 0) {
    const [x, y] = p(0, 0, 0);
    return <circle cx={x} cy={y} r={6} fill={color} />;
  }
  if (basis.length === 1) {
    const v = basis[0];
    const s = (R * 0.95) / Math.max(...v.map(Math.abs));
    const [x0, y0] = p(-s * v[0], -s * v[1], -s * v[2]);
    const [x1, y1] = p(s * v[0], s * v[1], s * v[2]);
    return (
      <line
        x1={x0}
        y1={y0}
        x2={x1}
        y2={y1}
        stroke={color}
        strokeWidth={width}
        strokeOpacity={0.7}
      />
    );
  }
  if (basis.length === 2)
    return (
      <Face
        p={p}
        pts={planePatch(cross(basis[0], basis[1]), 0, R * 0.8)}
        color={color}
        opacity={0.2}
      />
    );
  const c = R * 0.8;
  return (
    <Face
      p={p}
      pts={[
        [c, c, 0],
        [c, -c, 0],
        [-c, -c, 0],
        [-c, c, 0],
      ]}
      color={color}
      opacity={0.06}
    />
  );
}

/** Pivot columns of the matrix whose columns are vs: a basis for their span. */
function basisOf(vs: number[][]) {
  const live = vs.filter((v) => v.some((t) => t !== 0));
  if (live.length === 0) return [];
  const { pivotCols } = rref(toQ([0, 1, 2].map((i) => live.map((v) => v[i]))));
  return pivotCols.map((j) => live[j]);
}

const dimName = (d: number) => ["{0}", "a line", "a plane", "all of R³"][d];

/** Strang appendix A: V ∩ W and V + W, and dim(V + W) + dim(V ∩ W) = dim V + dim W. */
export function SubspaceSum() {
  const [key, setKey] = useState<Key | "own">("planes");
  const [v, setV] = useState<number[][]>(PRESETS.planes.v.map((x) => [...x]));
  const [w, setW] = useState<number[][]>(PRESETS.planes.w.map((x) => [...x]));
  const { az, el, controls } = useView(35, 20);
  const pick = (k: Key) => {
    setKey(k);
    setV(PRESETS[k].v.map((x) => [...x]));
    setW(PRESETS[k].w.map((x) => [...x]));
  };
  const setW1 = (i: number) => (n: number) => {
    setKey("own");
    setW([w[0].map((t, k) => (k === i ? n : t)), w[1]]);
  };
  const Vb = basisOf(v);
  const Wb = basisOf(w);
  const all = [...Vb, ...Wb];
  const M = [0, 1, 2].map((i) => all.map((x) => x[i]));
  const { R: RR, pivotCols } = all.length
    ? rref(toQ(M))
    : { R: [] as Q[][], pivotCols: [] as number[] };
  const dimSum = pivotCols.length;
  const free = all.map((_, j) => j).filter((j) => !pivotCols.includes(j));
  // Each special solution (x₁, x₂) of [V W]x = 0 gives y = V x₁ = −W x₂ in V ∩ W.
  const inter = free.map((f) => {
    const x: Q[] = all.map(() => q(0));
    x[f] = q(1);
    pivotCols.forEach((pc, i) => {
      x[pc] = q(-RR[i][f].n, RR[i][f].d);
    });
    return [0, 1, 2].map((i) =>
      Vb.reduce((s, vec, j) => qadd(s, qmul(q(vec[i]), x[j])), q(0)),
    );
  });
  const interNum = inter.map((y) => y.map((t) => t.n / t.d));
  const dV = Vb.length;
  const dW = Wb.length;
  const dI = inter.length;

  return (
    <Viz label="Intersection and sum of two subspaces">
      <Controls>
        <Choice
          label="V and W"
          value={key}
          onChange={(k: Key | "own") => (k === "own" ? setKey("own") : pick(k))}
          options={[
            ...(Object.keys(PRESETS) as Key[]).map((k) => ({
              value: k,
              label: PRESETS[k].label,
            })),
            { value: "own" as const, label: "your own w₁" },
          ]}
        />
      </Controls>
      <Controls>
        <Stepper
          label="w₁ x"
          value={w[0][0]}
          min={-3}
          max={3}
          onChange={setW1(0)}
        />
        <Stepper
          label="w₁ y"
          value={w[0][1]}
          min={-3}
          max={3}
          onChange={setW1(1)}
        />
        <Stepper
          label="w₁ z"
          value={w[0][2]}
          min={-3}
          max={3}
          onChange={setW1(2)}
        />
      </Controls>
      <Plot3D
        range={R}
        az={az}
        el={el}
        width={420}
        height={340}
        label={`V is ${dimName(dV)}, W is ${dimName(dW)}, and they meet in ${dimName(dI)}.`}
      >
        {(p) => (
          <>
            <Sub p={p} basis={Vb} color={CV} />
            <Sub p={p} basis={Wb} color={CW} />
            <Sub p={p} basis={interNum} color={CI} width={6} />
          </>
        )}
      </Plot3D>
      <Controls>{controls}</Controls>
      <p className="mono-line" style={{ textAlign: "center" }}>
        <span style={{ color: CV }}>V</span>: {dimName(dV)} ·{" "}
        <span style={{ color: CW }}>W</span>: {dimName(dW)} ·{" "}
        <span style={{ color: CI }}>V ∩ W</span>: {dimName(dI)}
        {dI > 0
          ? `, spanned by (${inter[0].map(qstr).join(", ")})${dI > 1 ? " and more" : ""}`
          : ""}{" "}
        · V + W: {dimName(dimSum)}
        <br />
        dim(V + W) + dim(V ∩ W) = {dimSum} + {dI} = {dimSum + dI} = {dV} + {dW}{" "}
        = dim V + dim W
      </p>
      <Readout>
        {dI === 0
          ? `V and W share only the zero vector, so nothing is counted twice: the sum has dimension ${dV} + ${dW} = ${dimSum}. This is a direct sum, and every vector of V + W splits as v + w in exactly one way.`
          : `V and W overlap in ${dimName(dI)}. Putting a basis of V next to a basis of W counts that overlap twice, so the sum has dimension only ${dV} + ${dW} − ${dI} = ${dimSum}. The overlap was found as the nullspace of the matrix [V W] whose columns are the two bases.`}
      </Readout>
    </Viz>
  );
}
