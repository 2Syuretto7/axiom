"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, type Scale } from "./plot";
import { Arrow } from "./VectorSum";
import { q, qstr, qval, type Q } from "./linalg";

type V = [number, number];
const PRESETS = {
  lay1: {
    label: "Lay, example 1",
    b1: [1, 0] as V,
    b2: [1, 2] as V,
    x: [1, 6] as V,
  },
  lay4: {
    label: "Lay, example 4",
    b1: [2, 1] as V,
    b2: [-1, 1] as V,
    x: [4, 5] as V,
  },
  skew: {
    label: "a long thin cell",
    b1: [3, 1] as V,
    b2: [2, 1] as V,
    x: [1, 2] as V,
  },
  flat: {
    label: "b₂ parallel to b₁",
    b1: [1, 2] as V,
    b2: [-2, -4] as V,
    x: [2, 1] as V,
  },
} as const;
type Key = keyof typeof PRESETS;

const R = 7;
const C1 = "var(--link)";
const C2 = "var(--success)";
const CX = "var(--error)";

function Lattice({ s, b1, b2 }: { s: Scale; b1: V; b2: V }) {
  const lines = [];
  const L = 40;
  for (let k = -14; k <= 14; k++) {
    lines.push(
      <line
        key={`a${k}`}
        x1={s.x(k * b1[0] - L * b2[0])}
        y1={s.y(k * b1[1] - L * b2[1])}
        x2={s.x(k * b1[0] + L * b2[0])}
        y2={s.y(k * b1[1] + L * b2[1])}
        stroke={C2}
        opacity={0.22}
      />,
      <line
        key={`b${k}`}
        x1={s.x(k * b2[0] - L * b1[0])}
        y1={s.y(k * b2[1] - L * b1[1])}
        x2={s.x(k * b2[0] + L * b1[0])}
        y2={s.y(k * b2[1] + L * b1[1])}
        stroke={C1}
        opacity={0.22}
      />,
    );
  }
  return <>{lines}</>;
}

function Label({
  s,
  at,
  color,
  text,
}: {
  s: Scale;
  at: V;
  color: string;
  text: string;
}) {
  return (
    <text x={s.x(at[0]) + 6} y={s.y(at[1]) - 6} fontSize={13} fill={color}>
      {text}
    </text>
  );
}

/** Lay 4.4 and Strang 2.3: a basis lays B-graph paper over the plane, and [x]_B reads x off that paper. */
export function CoordinateGrid() {
  const [key, setKey] = useState<Key | "own">("lay1");
  const [b1, setB1] = useState<V>(PRESETS.lay1.b1);
  const [b2, setB2] = useState<V>(PRESETS.lay1.b2);
  const [x, setX] = useState<V>(PRESETS.lay1.x);
  const pick = (k: Key) => {
    setKey(k);
    setB1(PRESETS[k].b1);
    setB2(PRESETS[k].b2);
    setX(PRESETS[k].x);
  };
  const own = () => setKey("own");
  const det = b1[0] * b2[1] - b2[0] * b1[1];
  const basis = det !== 0;
  const c: [Q, Q] | null = basis
    ? [q(x[0] * b2[1] - b2[0] * x[1], det), q(b1[0] * x[1] - x[0] * b1[1], det)]
    : null;
  const cv = c ? ([qval(c[0]), qval(c[1])] as V) : null;
  const corner: V | null = cv ? [cv[0] * b1[0], cv[0] * b1[1]] : null;

  const text = !basis
    ? "b₁ and b₂ lie on one line, so they span only that line and are not a basis. There is no B-graph paper: most points x cannot be reached at all, and the ones on the line can be reached in many ways."
    : `x = ${qstr(c![0])} b₁ + ${qstr(c![1])} b₂, so [x]_B = (${qstr(c![0])}, ${qstr(c![1])}). Walk ${qstr(c![0])} steps along b₁ and then ${qstr(c![1])} along b₂. The same point has standard coordinates (${x[0]}, ${x[1]}). On the right, the coordinate map sends b₁ to e₁, b₂ to e₂, and the slanted grid to the square one.`;

  return (
    <Viz label="Coordinates in a basis: B-graph paper">
      <Controls>
        <Choice
          label="basis"
          value={key}
          onChange={(k: Key | "own") => (k === "own" ? own() : pick(k))}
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
          label="b₁ x"
          value={b1[0]}
          min={-4}
          max={4}
          onChange={(n) => {
            own();
            setB1([n, b1[1]]);
          }}
        />
        <Stepper
          label="b₁ y"
          value={b1[1]}
          min={-4}
          max={4}
          onChange={(n) => {
            own();
            setB1([b1[0], n]);
          }}
        />
        <Stepper
          label="b₂ x"
          value={b2[0]}
          min={-4}
          max={4}
          onChange={(n) => {
            own();
            setB2([n, b2[1]]);
          }}
        />
        <Stepper
          label="b₂ y"
          value={b2[1]}
          min={-4}
          max={4}
          onChange={(n) => {
            own();
            setB2([b2[0], n]);
          }}
        />
      </Controls>
      <Controls>
        <Stepper
          label="x₁"
          value={x[0]}
          min={-6}
          max={6}
          onChange={(n) => {
            own();
            setX([n, x[1]]);
          }}
        />
        <Stepper
          label="x₂"
          value={x[1]}
          min={-6}
          max={6}
          onChange={(n) => {
            own();
            setX([x[0], n]);
          }}
        />
      </Controls>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 12,
          justifyContent: "center",
        }}
      >
        <div style={{ flex: "1 1 260px", maxWidth: 340 }}>
          <Plot
            xmin={-R}
            xmax={R}
            ymin={-R}
            ymax={R}
            width={340}
            height={340}
            label="The plane with the B-grid"
          >
            {(s) => (
              <>
                {basis ? <Lattice s={s} b1={b1} b2={b2} /> : null}
                {corner ? (
                  <>
                    <line
                      x1={s.x(0)}
                      y1={s.y(0)}
                      x2={s.x(corner[0])}
                      y2={s.y(corner[1])}
                      stroke={C1}
                      strokeDasharray="5 4"
                      strokeWidth={2}
                    />
                    <line
                      x1={s.x(corner[0])}
                      y1={s.y(corner[1])}
                      x2={s.x(x[0])}
                      y2={s.y(x[1])}
                      stroke={C2}
                      strokeDasharray="5 4"
                      strokeWidth={2}
                    />
                  </>
                ) : null}
                <Arrow
                  s={s}
                  x0={0}
                  y0={0}
                  x1={b1[0]}
                  y1={b1[1]}
                  color={C1}
                  width={2.5}
                />
                <Arrow
                  s={s}
                  x0={0}
                  y0={0}
                  x1={b2[0]}
                  y1={b2[1]}
                  color={C2}
                  width={2.5}
                />
                <Label s={s} at={b1} color={C1} text="b₁" />
                <Label s={s} at={b2} color={C2} text="b₂" />
                <circle cx={s.x(x[0])} cy={s.y(x[1])} r={5} fill={CX} />
                <Label s={s} at={x} color={CX} text="x" />
              </>
            )}
          </Plot>
          <p className="mono-line" style={{ textAlign: "center" }}>
            x = ({x[0]}, {x[1]}) in the standard basis
          </p>
        </div>
        <div style={{ flex: "1 1 260px", maxWidth: 340 }}>
          <Plot
            xmin={-R}
            xmax={R}
            ymin={-R}
            ymax={R}
            width={340}
            height={340}
            label="The coordinate vector in R²"
          >
            {(s) =>
              cv ? (
                <>
                  <line
                    x1={s.x(0)}
                    y1={s.y(0)}
                    x2={s.x(cv[0])}
                    y2={s.y(0)}
                    stroke={C1}
                    strokeDasharray="5 4"
                    strokeWidth={2}
                  />
                  <line
                    x1={s.x(cv[0])}
                    y1={s.y(0)}
                    x2={s.x(cv[0])}
                    y2={s.y(cv[1])}
                    stroke={C2}
                    strokeDasharray="5 4"
                    strokeWidth={2}
                  />
                  <Arrow
                    s={s}
                    x0={0}
                    y0={0}
                    x1={1}
                    y1={0}
                    color={C1}
                    width={2.5}
                  />
                  <Arrow
                    s={s}
                    x0={0}
                    y0={0}
                    x1={0}
                    y1={1}
                    color={C2}
                    width={2.5}
                  />
                  <Label s={s} at={[1, 0]} color={C1} text="[b₁]" />
                  <Label s={s} at={[0, 1]} color={C2} text="[b₂]" />
                  <circle cx={s.x(cv[0])} cy={s.y(cv[1])} r={5} fill={CX} />
                  <Label s={s} at={cv} color={CX} text="[x]_B" />
                </>
              ) : null
            }
          </Plot>
          <p className="mono-line" style={{ textAlign: "center" }}>
            {c
              ? `[x]_B = (${qstr(c[0])}, ${qstr(c[1])})`
              : "no coordinates: not a basis"}
          </p>
        </div>
      </div>
      <p className="mono-line" style={{ textAlign: "center" }}>
        P_B = [b₁ b₂] has determinant {det < 0 ? `−${-det}` : det}
        {basis ? " ≠ 0, so x = P_B [x]_B can be solved for [x]_B" : ""}
      </p>
      <Readout>{text}</Readout>
    </Viz>
  );
}
