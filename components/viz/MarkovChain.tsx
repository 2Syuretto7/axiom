"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";

type Case = "city" | "vote" | "lay" | "flip" | "cycle";
const CASES: Record<
  Case,
  {
    label: string;
    P: number[][];
    names: string[];
    q: number[] | null;
    eig: string;
  }
> = {
  city: {
    label: "city and suburbs",
    P: [
      [0.95, 0.03],
      [0.05, 0.97],
    ],
    names: ["city", "suburbs"],
    q: [0.375, 0.625],
    eig: "1 and 0.92",
  },
  vote: {
    label: "three parties",
    P: [
      [0.7, 0.1, 0.3],
      [0.2, 0.8, 0.3],
      [0.1, 0.1, 0.4],
    ],
    names: ["D", "R", "L"],
    q: [9 / 28, 15 / 28, 1 / 7],
    eig: "1, 0.6 and 0.3",
  },
  lay: {
    label: "[.5 .2 .3; .3 .8 .3; .2 0 .4]",
    P: [
      [0.5, 0.2, 0.3],
      [0.3, 0.8, 0.3],
      [0.2, 0, 0.4],
    ],
    names: ["1", "2", "3"],
    q: [0.3, 0.6, 0.1],
    eig: "1, 0.5 and 0.2",
  },
  flip: {
    label: "swap: [0 1; 1 0]",
    P: [
      [0, 1],
      [1, 0],
    ],
    names: ["1", "2"],
    q: [0.5, 0.5],
    eig: "1 and −1",
  },
  cycle: {
    label: "cycle of three",
    P: [
      [0, 0, 1],
      [1, 0, 0],
      [0, 1, 0],
    ],
    names: ["1", "2", "3"],
    q: [1 / 3, 1 / 3, 1 / 3],
    eig: "1 and the complex cube roots of 1, all of size 1",
  },
};

const COLOURS = ["var(--link)", "var(--error)", "var(--success)"];
const K = 30;
const f3 = (n: number) => String(Math.round(n * 1000) / 1000);

/** Lay 4.9 (Markov chains, steady-state vectors, regular stochastic matrices), Strang 5.3 (Markov matrices): the state vector x_k = P^k x_0 approaches the eigenvector for λ = 1 unless another eigenvalue also has size 1. */
export function MarkovChain() {
  const [c, setC] = useState<Case>("city");
  const [start, setStart] = useState(0);
  const [k, setK] = useState(5);
  const { P, names, q, eig } = CASES[c];
  const n = P.length;
  const s = Math.min(start, n);
  const x0 = Array.from({ length: n }, (_, i) =>
    s === n ? 1 / n : i === s ? 1 : 0,
  );
  const xs: number[][] = [x0];
  for (let j = 0; j < K; j++) {
    const x = xs[j];
    xs.push(P.map((row) => row.reduce((acc, v, i) => acc + v * x[i], 0)));
  }
  const xk = xs[k];
  const regular = c !== "flip" && c !== "cycle";

  return (
    <Viz label="A Markov chain settling to its steady state">
      <Controls>
        <Choice
          label="chain"
          value={c}
          onChange={(v) => {
            setC(v);
            setStart(0);
          }}
          options={(Object.keys(CASES) as Case[]).map((key) => ({
            value: key,
            label: CASES[key].label,
          }))}
        />
      </Controls>
      <Controls>
        <Stepper
          label="start"
          value={s}
          min={0}
          max={n}
          onChange={setStart}
          format={(v) => (v === n ? "spread evenly" : `all in ${names[v]}`)}
        />
        <Stepper label="k" value={k} min={0} max={K} onChange={setK} />
      </Controls>
      <svg
        viewBox="0 0 520 44"
        role="img"
        aria-label={`the state vector x_${k} as a bar`}
        style={{ width: "100%", maxWidth: 520 }}
      >
        {xk.map((v, i) => {
          const x = 10 + 500 * xk.slice(0, i).reduce((a, b) => a + b, 0);
          return (
            <g key={i}>
              <rect
                x={x}
                y={6}
                width={Math.max(0, 500 * v)}
                height={30}
                fill={COLOURS[i]}
                opacity={0.75}
              />
              {v > 0.08 ? (
                <text
                  x={x + 250 * v}
                  y={26}
                  fontSize={12}
                  textAnchor="middle"
                  fill="white"
                >
                  {names[i]} {f3(v)}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-1}
          xmax={K + 1}
          ymin={-0.05}
          ymax={1.05}
          width={520}
          height={260}
          label="each entry of x_k against k"
        >
          {(sc) => (
            <>
              {q
                ? q.map((v, i) => (
                    <line
                      key={`q${i}`}
                      x1={sc.x(0)}
                      x2={sc.x(K)}
                      y1={sc.y(v)}
                      y2={sc.y(v)}
                      stroke={COLOURS[i]}
                      strokeDasharray="5 4"
                      opacity={0.6}
                    />
                  ))
                : null}
              <line
                x1={sc.x(k)}
                x2={sc.x(k)}
                y1={sc.y(0)}
                y2={sc.y(1)}
                stroke="currentColor"
                opacity={0.25}
              />
              {names.map((_, i) => (
                <g key={i}>
                  <polyline
                    points={xs
                      .map((x, j) => `${sc.x(j)},${sc.y(x[i])}`)
                      .join(" ")}
                    fill="none"
                    stroke={COLOURS[i]}
                    opacity={0.8}
                  />
                  <circle
                    cx={sc.x(k)}
                    cy={sc.y(xk[i])}
                    r={4.5}
                    fill={COLOURS[i]}
                  />
                </g>
              ))}
            </>
          )}
        </Plot>
      </div>
      <Readout>
        x{k} = ({xk.map(f3).join(", ")}). Eigenvalues {eig}. Steady state q = (
        {q ? q.map(f3).join(", ") : ""}), dashed.{" "}
        {regular
          ? "Every other eigenvalue is smaller than 1 in size, so x_k approaches q from any start."
          : "Another eigenvalue also has size 1, so its piece never dies: from a pure start the chain keeps cycling, and only the even spread stays put."}
      </Readout>
    </Viz>
  );
}
