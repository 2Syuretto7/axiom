"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

const NODES = [-2, -1, 0, 1, 2];
const COLOURS = ["var(--link)", "var(--success)", "var(--error)", "currentColor", "var(--link)"];

/** Coefficients (constant term first) of the Lagrange polynomial p_i for the given nodes. */
function lagrangeCoeffs(nodes: number[], i: number): number[] {
  let c = [1];
  for (let j = 0; j < nodes.length; j++) {
    if (j === i) continue;
    const d = nodes[i] - nodes[j];
    const next = new Array(c.length + 1).fill(0);
    c.forEach((a, k) => {
      next[k + 1] += a / d;
      next[k] -= (a * nodes[j]) / d;
    });
    c = next;
  }
  return c;
}

function evalPoly(c: number[], t: number): number {
  return c.reduceRight((acc, a) => acc * t + a, 0);
}

function polyString(c: number[]): string {
  const terms: string[] = [];
  for (let k = c.length - 1; k >= 0; k--) {
    const a = Math.abs(c[k]) < 1e-9 ? 0 : c[k];
    if (a === 0) continue;
    const mag = Math.abs(a);
    const coef = k > 0 && Math.abs(mag - 1) < 1e-9 ? "" : fmt(mag);
    const mono = k === 0 ? "" : k === 1 ? "x" : `x^${k}`;
    terms.push(`${a < 0 ? "−" : "+"} ${coef}${mono}`);
  }
  if (terms.length === 0) return "0";
  const s = terms.join(" ");
  return s.startsWith("+ ") ? s.slice(2) : "−" + s.slice(2);
}

/** Axler chapter 4 exercise 7, Hoffman and Kunze 4.3: the interpolating polynomial is the combination Σ yᵢ pᵢ of the Lagrange polynomials, the basis of P_m dual to evaluation at the nodes. */
export function LagrangeBasis() {
  const [n, setN] = useState(4);
  const [ys, setYs] = useState([3, -1, 2, -2, 1]);
  const [show, setShow] = useState(1);
  const nodes = NODES.slice(0, n);
  const vals = ys.slice(0, n);
  const basis = nodes.map((_, i) => lagrangeCoeffs(nodes, i));
  const total = new Array(n).fill(0);
  basis.forEach((c, i) => c.forEach((a, k) => (total[k] += vals[i] * a)));
  const setY = (i: number) => (v: number) => setYs((old) => old.map((y, k) => (k === i ? v : y)));

  return (
    <Viz label="Interpolation as a combination of Lagrange polynomials">
      <Controls>
        <Stepper label="points" value={n} min={2} max={5} onChange={setN} />
        <Stepper label="show yᵢpᵢ" value={show} min={0} max={1} onChange={setShow} format={(v) => (v ? "on" : "off")} />
      </Controls>
      <Controls>
        {nodes.map((t, i) => (
          <Stepper key={t} label={`f(${t})`} value={vals[i]} min={-4} max={4} onChange={setY(i)} />
        ))}
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot xmin={-3} xmax={3} ymin={-6} ymax={6} width={420} height={360} label="the interpolating polynomial through the chosen points, with its Lagrange pieces">
          {(sc) => (
            <>
              {show === 1 &&
                basis.map((c, i) => (
                  <path key={`b${i}`} d={curve((t) => vals[i] * evalPoly(c, t), -3, 3, sc)} fill="none" stroke={COLOURS[i]} strokeWidth={1.2} strokeDasharray="5 4" opacity={0.7} />
                ))}
              <path d={curve((t) => evalPoly(total, t), -3, 3, sc)} fill="none" stroke="currentColor" strokeWidth={2.6} />
              {nodes.map((t, i) => (
                <circle key={`p${t}`} cx={sc.x(t)} cy={sc.y(vals[i])} r={5} fill={COLOURS[i]} />
              ))}
            </>
          )}
        </Plot>
      </div>
      <Readout>
        The solid curve is the unique polynomial of degree at most {n - 1} through the {n} points: f(x) = {polyString(total)}. Each dashed curve is yᵢpᵢ, where the Lagrange polynomial pᵢ is 1 at the node tᵢ and 0 at every other node. At a node only one dashed curve is non-zero, which is why their sum passes through every point. Changing one value f(tᵢ) rescales only its own dashed curve: the coefficients of f in the basis p₁, …, pₙ are exactly the values f(tᵢ).
      </Readout>
    </Viz>
  );
}
