"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt, type Scale } from "./plot";
import { Arrow } from "./VectorSum";

type M2 = [number, number, number, number]; // [a b; c d]
const C30 = Math.round(Math.cos(Math.PI / 6) * 1000) / 1000;
const PRESETS = {
  stretch: {
    label: "stretch 2I",
    m: [2, 0, 0, 2] as M2,
    say: "Every vector is doubled. The grid stays square and the letter keeps its shape, only larger.",
  },
  rotate: {
    label: "rotate 90°",
    m: [0, -1, 1, 0] as M2,
    say: "(x, y) goes to (−y, x): a quarter turn. e₁ lands on e₂, and e₂ lands on −e₁; those are the two columns.",
  },
  rot30: {
    label: "rotate 30°",
    m: [C30, -0.5, 0.5, C30] as M2,
    say: "Rotation through 30°: the columns are (cos 30°, sin 30°) and (−sin 30°, cos 30°), the images of e₁ and e₂.",
  },
  reflect: {
    label: "reflect in y = x",
    m: [0, 1, 1, 0] as M2,
    say: "(x, y) goes to (y, x). Points on the mirror y = x stay put, and the letter is flipped, so it now reads backwards.",
  },
  project: {
    label: "project onto x-axis",
    m: [1, 0, 0, 0] as M2,
    say: "(x, y) goes to (x, 0). The whole plane is squashed onto a line: the range is the x-axis and the kernel is the y-axis.",
  },
  shear: {
    label: "shear",
    m: [1, 1, 0, 1] as M2,
    say: "(x, y) goes to (x + y, y). Horizontal lines slide sideways by their height; the x-axis is fixed.",
  },
} as const;
type Key = keyof typeof PRESETS;

const R = 4.5;
// A letter F, to show orientation: unit-sized strokes.
const F: [number, number, number, number][] = [
  [0.4, 0.2, 0.4, 2.2],
  [0.4, 2.2, 1.6, 2.2],
  [0.4, 1.2, 1.2, 1.2],
];

function Grid({
  s,
  map,
  color,
  opacity,
}: {
  s: Scale;
  map: (p: [number, number]) => [number, number];
  color: string;
  opacity: number;
}) {
  const lines = [];
  for (let k = -6; k <= 6; k++) {
    const a = map([k, -8]);
    const b = map([k, 8]);
    const c = map([-8, k]);
    const d = map([8, k]);
    lines.push(
      <line
        key={`v${k}`}
        x1={s.x(a[0])}
        y1={s.y(a[1])}
        x2={s.x(b[0])}
        y2={s.y(b[1])}
        stroke={color}
        opacity={k === 0 ? opacity * 2.5 : opacity}
      />,
    );
    lines.push(
      <line
        key={`h${k}`}
        x1={s.x(c[0])}
        y1={s.y(c[1])}
        x2={s.x(d[0])}
        y2={s.y(d[1])}
        stroke={color}
        opacity={k === 0 ? opacity * 2.5 : opacity}
      />,
    );
  }
  return <>{lines}</>;
}

function Letter({
  s,
  map,
  color,
  width,
}: {
  s: Scale;
  map: (p: [number, number]) => [number, number];
  color: string;
  width: number;
}) {
  return (
    <>
      {F.map(([x1, y1, x2, y2], i) => {
        const a = map([x1, y1]);
        const b = map([x2, y2]);
        return (
          <line
            key={i}
            x1={s.x(a[0])}
            y1={s.y(a[1])}
            x2={s.x(b[0])}
            y2={s.y(b[1])}
            stroke={color}
            strokeWidth={width}
            strokeLinecap="round"
          />
        );
      })}
    </>
  );
}

/** Strang 2.6, Lay 1.8 and 1.9, Treil 1.3: a linear map of the plane is fixed by where it sends e₁ and e₂. */
function term(k: number, v: string): string {
  if (k === 0) return "";
  const m = Math.abs(k) === 1 ? "" : fmt(Math.abs(k));
  return (k < 0 ? "−" : "") + m + v;
}

function lin(p: number, q: number): string {
  const x = term(p, "x");
  const y = term(q, "y");
  if (!x && !y) return "0";
  if (!x) return y;
  if (!y) return x;
  return q < 0 ? `${x} − ${y.slice(1)}` : `${x} + ${y}`;
}

export function LinearMapGrid() {
  const [key, setKey] = useState<Key | "own">("rotate");
  const [M, setM] = useState<M2>(PRESETS.rotate.m);
  const [a, b, c, d] = M;
  const T = ([x, y]: [number, number]): [number, number] => [
    a * x + b * y,
    c * x + d * y,
  ];
  const id = (p: [number, number]) => p;
  const det = a * d - b * c;
  const set = (i: number) => (n: number) => {
    setKey("own");
    setM(M.map((t, k) => (k === i ? n : t)) as M2);
  };
  const zero = a === 0 && b === 0 && c === 0 && d === 0;
  const rank = zero ? 0 : Math.abs(det) < 1e-9 ? 1 : 2;
  const said = key === "own" ? null : PRESETS[key].say;
  const general =
    rank === 2
      ? `The columns T(e₁) = (${fmt(a)}, ${fmt(c)}) and T(e₂) = (${fmt(b)}, ${fmt(d)}) are independent, so T is one-to-one and onto: the grid of squares becomes a grid of parallelograms covering the plane, each of area |ad − bc| = ${fmt(Math.abs(det))}.`
      : rank === 1
        ? "The two columns are parallel, so T squashes the plane onto a line (its range), and a whole line of vectors (its kernel) goes to 0. T is neither one-to-one nor onto."
        : "The zero map: everything goes to 0.";
  return (
    <Viz label="A linear map of the plane">
      <Controls>
        <Choice
          label="T"
          value={key}
          onChange={(k: Key | "own") => {
            setKey(k);
            if (k !== "own") setM(PRESETS[k].m);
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
          min={-3}
          max={3}
          step={0.5}
          onChange={set(0)}
          format={(n) => fmt(n)}
        />
        <Stepper
          label="b"
          value={b}
          min={-3}
          max={3}
          step={0.5}
          onChange={set(1)}
          format={(n) => fmt(n)}
        />
        <Stepper
          label="c"
          value={c}
          min={-3}
          max={3}
          step={0.5}
          onChange={set(2)}
          format={(n) => fmt(n)}
        />
        <Stepper
          label="d"
          value={d}
          min={-3}
          max={3}
          step={0.5}
          onChange={set(3)}
          format={(n) => fmt(n)}
        />
      </Controls>
      <p className="mono-line" style={{ textAlign: "center" }}>
        T(x, y) = ({lin(a, b)}, {lin(c, d)}) · matrix [T(e₁) T(e₂)] = [{fmt(a)}{" "}
        {fmt(b)}; {fmt(c)} {fmt(d)}]
      </p>
      <Plot
        xmin={-R}
        xmax={R}
        ymin={-R}
        ymax={R}
        width={400}
        height={400}
        label="The grid and the letter F before (faint) and after the map"
      >
        {(s) => (
          <>
            <Grid s={s} map={T} color="var(--link)" opacity={0.18} />
            <Letter s={s} map={id} color="currentColor" width={3} />
            <Letter s={s} map={T} color="var(--error)" width={4} />
            <Arrow
              s={s}
              x0={0}
              y0={0}
              x1={a}
              y1={c}
              color="var(--link)"
              width={2.6}
            />
            <Arrow
              s={s}
              x0={0}
              y0={0}
              x1={b}
              y1={d}
              color="var(--success)"
              width={2.6}
            />
            <text
              x={s.x(a) + 6}
              y={s.y(c) - 6}
              fontSize={13}
              fill="var(--link)"
            >
              T(e₁)
            </text>
            <text
              x={s.x(b) + 6}
              y={s.y(d) - 6}
              fontSize={13}
              fill="var(--success)"
            >
              T(e₂)
            </text>
          </>
        )}
      </Plot>
      <p className="mono-line" style={{ textAlign: "center" }}>
        black F: before · red F: after · blue lines: the image of the square
        grid
      </p>
      <Readout>
        {said ? `${said} ` : ""}
        {general}
      </Readout>
    </Viz>
  );
}
