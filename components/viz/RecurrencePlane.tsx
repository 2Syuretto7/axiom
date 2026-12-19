"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";

type Pair = [number, number];

const fmt = (n: number, d = 3) => {
  const r = Math.round(n * 10 ** d) / 10 ** d;
  return r < 0 ? `−${-r}` : String(r);
};

const charPoly = (a: number, b: number) => {
  const term = (c: number, x: string) =>
    c === 0
      ? ""
      : ` ${c > 0 ? "+" : "−"} ${Math.abs(c) === 1 && x ? "" : fmt(Math.abs(c))}${x}`;
  return `r²${term(-a, "r")}${term(-b, "")}`;
};

/** Strang 5.3 (Fibonacci as u_{k+1} = Au_k), Lay 4.8 (reduction to a first-order system), Treil 4.2 exercise 2.9: the state (y_{k+1}, y_k) moves under the companion matrix [a b; 1 0], and its direction settles on the eigenvector (λ, 1) of the larger root. */
export function RecurrencePlane() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(1);
  const [y0, setY0] = useState(0);
  const [y1, setY1] = useState(1);
  const [k, setK] = useState(8);

  // y_{j+2} = a y_{j+1} + b y_j, states u_j = (y_{j+1}, y_j).
  const ys: number[] = [y0, y1];
  for (let j = 0; j < k + 1; j++) ys.push(a * ys[j + 1] + b * ys[j]);
  const states: Pair[] = Array.from({ length: k + 1 }, (_, j) => [
    ys[j + 1],
    ys[j],
  ]);
  const M = Math.max(
    1e-9,
    ...states.flatMap(([p, q]) => [Math.abs(p), Math.abs(q)]),
  );
  const disc = a * a + 4 * b;
  const real = disc >= 0;
  const r1 = real ? (a + Math.sqrt(disc)) / 2 : a / 2;
  const r2 = real ? (a - Math.sqrt(disc)) / 2 : a / 2;
  const im = real ? 0 : Math.sqrt(-disc) / 2;
  const last = states[k];
  const ratio = Math.abs(last[1]) > 1e-12 ? last[0] / last[1] : NaN;

  const eigenLine = (
    r: number,
    s: { x: (n: number) => number; y: (n: number) => number },
    colour: string,
  ) => {
    const t = 3 / Math.hypot(r, 1);
    return (
      <line
        x1={s.x(-t * r)}
        y1={s.y(-t)}
        x2={s.x(t * r)}
        y2={s.y(t)}
        stroke={colour}
        strokeDasharray="6 4"
        opacity={0.7}
      />
    );
  };

  const stemMax = Math.max(1e-9, ...ys.slice(0, k + 2).map(Math.abs));

  return (
    <Viz label="A recurrence as one matrix step at a time">
      <Controls>
        <Stepper
          label="a"
          value={a}
          min={-2}
          max={2}
          step={0.25}
          onChange={setA}
          format={(n) => fmt(n)}
        />
        <Stepper
          label="b"
          value={b}
          min={-2}
          max={2}
          step={0.25}
          onChange={setB}
          format={(n) => fmt(n)}
        />
        <Stepper
          label="y0"
          value={y0}
          min={-3}
          max={3}
          onChange={setY0}
          format={(n) => fmt(n)}
        />
        <Stepper
          label="y1"
          value={y1}
          min={-3}
          max={3}
          onChange={setY1}
          format={(n) => fmt(n)}
        />
        <Stepper label="k" value={k} min={0} max={16} onChange={setK} />
      </Controls>
      <p className="mono-line">
        y(k+2) = {fmt(a)} y(k+1) {b < 0 ? "−" : "+"} {fmt(Math.abs(b))} y(k), so
        (y(k+1), y(k)) is multiplied by [{fmt(a)} {fmt(b)}; 1 0] at every step
      </p>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 12,
        }}
      >
        <Plot
          xmin={-1.15}
          xmax={1.15}
          ymin={-1.15}
          ymax={1.15}
          width={340}
          height={340}
          label="states (y(k+1), y(k)), scaled to fit"
        >
          {(s) => (
            <>
              {real ? eigenLine(r1, s, "var(--link)") : null}
              {real && Math.abs(r1 - r2) > 1e-9
                ? eigenLine(r2, s, "var(--error)")
                : null}
              <polyline
                points={states
                  .map(([p, q]) => `${s.x(p / M)},${s.y(q / M)}`)
                  .join(" ")}
                fill="none"
                stroke="currentColor"
                opacity={0.35}
              />
              {states.map(([p, q], j) => (
                <circle
                  key={j}
                  cx={s.x(p / M)}
                  cy={s.y(q / M)}
                  r={j === k ? 5.5 : 3}
                  fill={j === k ? "var(--success)" : "currentColor"}
                  opacity={j === k ? 1 : 0.55}
                />
              ))}
            </>
          )}
        </Plot>
        <Plot
          xmin={-0.5}
          xmax={k + 2}
          ymin={-1.15}
          ymax={1.15}
          width={340}
          height={340}
          label="the sequence y(0), y(1), …, scaled to fit"
        >
          {(s) =>
            ys.slice(0, k + 2).map((v, j) => (
              <g key={j}>
                <line
                  x1={s.x(j)}
                  x2={s.x(j)}
                  y1={s.y(0)}
                  y2={s.y(v / stemMax)}
                  stroke="currentColor"
                  opacity={0.6}
                />
                <circle
                  cx={s.x(j)}
                  cy={s.y(v / stemMax)}
                  r={3.5}
                  fill={j === k + 1 ? "var(--success)" : "currentColor"}
                />
              </g>
            ))
          }
        </Plot>
      </div>
      <Readout>
        {real ? (
          <>
            Roots of {charPoly(a, b)} = 0: λ = {fmt(r1)} and {fmt(r2)}.
            Eigenvectors (λ, 1) are the dashed lines
            {Math.abs(r1) === Math.abs(r2) && Math.abs(r1 - r2) > 1e-9
              ? "; the roots have equal size, so neither direction wins"
              : ""}
            .
          </>
        ) : (
          <>
            Complex roots {fmt(r1)} ± {fmt(im)}i with modulus{" "}
            {fmt(Math.hypot(r1, im))}: there are no real eigenvector lines, and
            the states turn round the origin.
          </>
        )}{" "}
        Scale: the largest entry shown is {fmt(M, 2)}. y({k + 1}) ={" "}
        {fmt(last[0], 2)}
        {Number.isFinite(ratio)
          ? `, and y(${k + 1})/y(${k}) = ${fmt(ratio, 4)}`
          : ""}
        .
      </Readout>
    </Viz>
  );
}
