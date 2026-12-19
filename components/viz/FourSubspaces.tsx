"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, type Scale } from "./plot";
import { Arrow } from "./VectorSum";

type M2 = [number, number, number, number]; // a b / c d
const PRESETS = {
  rank1: { label: "Strang's rank one [1 2; 3 6]", m: [1, 2, 3, 6] as M2 },
  other: { label: "rank one [2 −2; 1 −1]", m: [2, -2, 1, -1] as M2 },
  full: { label: "invertible [1 2; 3 7]", m: [1, 2, 3, 7] as M2 },
  zero: { label: "zero matrix", m: [0, 0, 0, 0] as M2 },
} as const;
type Key = keyof typeof PRESETS;

const R = 8;
const CROW = "var(--link)";
const CNULL = "var(--error)";
const CCOL = "var(--success)";
const CLEFT = "var(--warning, #b7791f)";
const m = (n: number) => (n < 0 ? `−${-n}` : String(n));
const vs = (v: number[]) => `(${v.map(m).join(", ")})`;

/** A whole line through 0 in direction v, drawn across the frame. */
function Line({
  s,
  v,
  color,
  label,
  R,
}: {
  s: Scale;
  v: number[];
  color: string;
  label: string;
  R: number;
}) {
  const k = (R * 1.6) / Math.max(Math.abs(v[0]), Math.abs(v[1]));
  const t = (R * 0.8) / Math.max(Math.abs(v[0]), Math.abs(v[1]));
  return (
    <>
      <line
        x1={s.x(-k * v[0])}
        y1={s.y(-k * v[1])}
        x2={s.x(k * v[0])}
        y2={s.y(k * v[1])}
        stroke={color}
        strokeWidth={4}
        strokeOpacity={0.55}
      />
      <text
        x={s.x(t * v[0]) + 6}
        y={s.y(t * v[1]) - 6}
        fontSize={12}
        fill={color}
      >
        {label}
      </text>
    </>
  );
}

/** A subspace of R² with the given dimension and (for a line) direction. */
function Space({
  s,
  dim,
  dir,
  color,
  label,
  R,
}: {
  s: Scale;
  dim: number;
  dir?: number[];
  color: string;
  label: string;
  R: number;
}) {
  if (dim === 0) return <circle cx={s.x(0)} cy={s.y(0)} r={6} fill={color} />;
  if (dim === 1 && dir)
    return <Line s={s} v={dir} color={color} label={label} R={R} />;
  return (
    <rect
      x={s.x(-R)}
      y={s.y(R)}
      width={s.x(R) - s.x(-R)}
      height={s.y(-R) - s.y(R)}
      fill={color}
      opacity={0.08}
    />
  );
}

/** Strang 2.4 and Treil 2.7: the four fundamental subspaces of a 2 × 2 matrix, two in the input plane and two in the output plane. */
export function FourSubspaces() {
  const [key, setKey] = useState<Key | "own">("rank1");
  const [A, setA] = useState<M2>(PRESETS.rank1.m);
  const [x, setX] = useState<[number, number]>([2, 1]);
  const [a, b, c, d] = A;
  const det = a * d - b * c;
  const zero = a === 0 && b === 0 && c === 0 && d === 0;
  const r = zero ? 0 : det !== 0 ? 2 : 1;
  // For rank one: a nonzero row and a nonzero column give the row space and column space.
  const row = a !== 0 || b !== 0 ? [a, b] : [c, d];
  const col = a !== 0 || c !== 0 ? [a, c] : [b, d];
  const nullDir = [-row[1], row[0]]; // A x = 0 when x is perpendicular to every row
  const leftDir = [-col[1], col[0]]; // yᵀA = 0 when y is perpendicular to every column
  const Ax = [a * x[0] + b * x[1], c * x[0] + d * x[1]];
  const RO = Math.max(
    R,
    Math.ceil(Math.max(Math.abs(Ax[0]), Math.abs(Ax[1]))) + 2,
  );
  const set = (i: number) => (n: number) => {
    setKey("own");
    setA(A.map((t, k) => (k === i ? n : t)) as M2);
  };
  const dims = `dim C(Aᵀ) = ${r} · dim N(A) = ${2 - r} · dim C(A) = ${r} · dim N(Aᵀ) = ${2 - r}`;
  let text: string;
  if (r === 2)
    text = `Rank 2. The row space and the column space are the whole plane, and both nullspaces are only the zero vector. Every b is Ax for exactly one x.`;
  else if (r === 0)
    text =
      "The zero matrix: the row space and column space shrink to the origin, and both nullspaces fill their planes. Every x goes to 0.";
  else
    text = `Rank 1: all four subspaces are lines. On the left, the row space through ${vs(row)} and the nullspace through ${vs(nullDir)} meet at a right angle. On the right, the column space through ${vs(col)} and the left nullspace through ${vs(leftDir)} meet at a right angle too. Move x: Ax always lands on the column space, and moving x along the nullspace does not change Ax.`;

  return (
    <Viz label="The four fundamental subspaces of a 2 × 2 matrix">
      <Controls>
        <Choice
          label="A"
          value={key}
          onChange={(k: Key | "own") => {
            setKey(k);
            if (k !== "own") setA(PRESETS[k].m);
          }}
          options={[
            ...(Object.keys(PRESETS) as Key[]).map((k) => ({
              value: k,
              label: PRESETS[k].label,
            })),
            { value: "own" as const, label: "your own" },
          ]}
        />
      </Controls>
      <Controls>
        <Stepper
          label="a"
          value={a}
          min={-6}
          max={6}
          onChange={set(0)}
          format={m}
        />
        <Stepper
          label="b"
          value={b}
          min={-6}
          max={6}
          onChange={set(1)}
          format={m}
        />
        <Stepper
          label="c"
          value={c}
          min={-6}
          max={6}
          onChange={set(2)}
          format={m}
        />
        <Stepper
          label="d"
          value={d}
          min={-6}
          max={6}
          onChange={set(3)}
          format={m}
        />
        <Stepper
          label="x₁"
          value={x[0]}
          min={-4}
          max={4}
          onChange={(n) => setX([n, x[1]])}
          format={m}
        />
        <Stepper
          label="x₂"
          value={x[1]}
          min={-4}
          max={4}
          onChange={(n) => setX([x[0], n])}
          format={m}
        />
      </Controls>
      <p className="mono-line" style={{ textAlign: "center" }}>
        A = [{m(a)} {m(b)}; {m(c)} {m(d)}] · rank {r}
      </p>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 12,
          justifyContent: "center",
        }}
      >
        <div style={{ flex: "1 1 260px", maxWidth: 330 }}>
          <Plot
            xmin={-R}
            xmax={R}
            ymin={-R}
            ymax={R}
            width={330}
            height={330}
            label="Inputs: the row space and the nullspace in R²"
          >
            {(s) => (
              <>
                <Space
                  s={s}
                  dim={r}
                  dir={row}
                  color={CROW}
                  label="row space"
                  R={R}
                />
                <Space
                  s={s}
                  dim={2 - r}
                  dir={nullDir}
                  color={CNULL}
                  label="nullspace"
                  R={R}
                />
                <Arrow
                  s={s}
                  x0={0}
                  y0={0}
                  x1={x[0]}
                  y1={x[1]}
                  color="currentColor"
                  width={2.4}
                />
                <text
                  x={s.x(x[0]) + 6}
                  y={s.y(x[1]) + 14}
                  fontSize={13}
                  fill="currentColor"
                >
                  x
                </text>
              </>
            )}
          </Plot>
          <p className="mono-line" style={{ textAlign: "center" }}>
            inputs x in Rⁿ = R²
          </p>
        </div>
        <div style={{ flex: "1 1 260px", maxWidth: 330 }}>
          <Plot
            xmin={-RO}
            xmax={RO}
            ymin={-RO}
            ymax={RO}
            width={330}
            height={330}
            label="Outputs: the column space and the left nullspace in R²"
          >
            {(s) => (
              <>
                <Space
                  s={s}
                  dim={r}
                  dir={col}
                  color={CCOL}
                  label="column space"
                  R={RO}
                />
                <Space
                  s={s}
                  dim={2 - r}
                  dir={leftDir}
                  color={CLEFT}
                  label="left nullspace"
                  R={RO}
                />
                {Ax[0] !== 0 || Ax[1] !== 0 ? (
                  <Arrow
                    s={s}
                    x0={0}
                    y0={0}
                    x1={Ax[0]}
                    y1={Ax[1]}
                    color="currentColor"
                    width={2.4}
                  />
                ) : (
                  <circle cx={s.x(0)} cy={s.y(0)} r={4} fill="currentColor" />
                )}
                <text
                  x={s.x(Ax[0]) + 6}
                  y={s.y(Ax[1]) + 14}
                  fontSize={13}
                  fill="currentColor"
                >
                  Ax
                </text>
              </>
            )}
          </Plot>
          <p className="mono-line" style={{ textAlign: "center" }}>
            outputs Ax in Rᵐ = R² · Ax = {vs(Ax)}
          </p>
        </div>
      </div>
      <p className="mono-line" style={{ textAlign: "center" }}>
        {dims}
      </p>
      <Readout>{text}</Readout>
    </Viz>
  );
}
