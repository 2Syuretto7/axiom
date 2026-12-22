"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";

const G: Record<string, number> = { "5": 2, "7": 3, "11": 2, "13": 2, "17": 3, "19": 2 };
const COLOURS = ["var(--link)", "var(--error)", "var(--success)", "currentColor"];
const EQ: Record<string, string> = {
  "5-2": "x² + x − 1",
  "7-2": "x² + x + 2",
  "7-3": "x³ + x² − 2x − 1",
  "11-2": "x² + x + 3",
  "11-5": "x⁵ + x⁴ − 4x³ − 3x² + 3x + 1",
  "13-2": "x² + x − 3",
  "13-3": "x³ + x² − 4x + 1",
  "13-4": "x⁴ + x³ + 2x² − 4x + 3",
  "13-6": "x⁶ + x⁵ − 5x⁴ − 4x³ + 6x² + 3x − 1",
  "17-2": "x² + x − 4",
  "17-4": "x⁴ + x³ − 6x² − x + 1",
  "17-8": "x⁸ + x⁷ − 7x⁶ − 6x⁵ + 15x⁴ + 10x³ − 10x² − 4x + 1",
  "19-2": "x² + x + 5",
  "19-3": "x³ + x² − 6x − 7",
  "19-6": "x⁶ + x⁵ + 2x⁴ − 8x³ − x² + 5x + 7",
  "19-9": "x⁹ + x⁸ − 8x⁷ − 7x⁶ + 21x⁵ + 15x⁴ − 20x³ − 10x² + 5x + 1",
};

/** Dummit and Foote 14.5: the powers of ζ_p coloured by the cosets of a subgroup, and the sum over each coset. */
export function GaussianPeriods({ start = "17" }: Record<string, string>) {
  const [p, setP] = useState(start in G ? start : "17");
  const [k, setK] = useState(1);
  const [i, setI] = useState(0);
  const n = Number(p);
  const divs = Array.from({ length: n - 1 }, (_, j) => j + 1).filter((d) => (n - 1) % d === 0);
  const e = divs[Math.min(k, divs.length - 1)];
  const f = (n - 1) / e;
  const powers = [1];
  while (powers.length < n - 1) powers.push((powers[powers.length - 1] * G[p]) % n);
  const pos = (a: number) => [Math.cos((2 * Math.PI * a) / n), Math.sin((2 * Math.PI * a) / n)];
  const cosets = Array.from({ length: e }, (_, c) => powers.filter((_, j) => j % e === c).sort((a, b) => a - b));
  const c = Math.min(i, e - 1);
  const eta = cosets[c].reduce(([x, y], a) => [x + pos(a)[0], y + pos(a)[1]], [0, 0]);
  const colour = (j: number) => (e <= 4 ? COLOURS[j] : j === c ? "var(--link)" : "currentColor");
  const num = (v: number) => (Math.abs(v) < 5e-7 ? "0" : v.toFixed(3).replace("-", "−"));
  const R = 1.35;
  return (
    <Viz label="Gaussian periods">
      <Controls>
        <Choice label="Prime" value={p} onChange={(v) => (setP(v), setK(1), setI(0))} options={Object.keys(G).map((v) => ({ value: v, label: `p = ${v}` }))} />
      </Controls>
      <Controls>
        <Stepper label="number of periods e" value={Math.min(k, divs.length - 1)} min={0} max={divs.length - 1} onChange={(v) => (setK(v), setI(0))} format={() => String(e)} />
        <Stepper label="period" value={c} min={0} max={e - 1} onChange={setI} format={(v) => `η${"₀₁₂₃₄₅₆₇₈₉"[v % 10] ?? ""}${v > 9 ? " +10" : ""}`} />
      </Controls>
      <div style={{ display: "grid", justifyItems: "center" }}>
        <Plot xmin={-R} xmax={R} ymin={-R} ymax={R} width={360} height={360} label="powers of zeta on the unit circle, coloured by coset">
          {(s) => (
            <>
              <circle cx={s.x(0)} cy={s.y(0)} r={Math.round(s.x(1) - s.x(0))} fill="none" stroke="currentColor" strokeOpacity={0.35} />
              {cosets.map((set, j) =>
                set.map((a) => {
                  const [x, y] = pos(a);
                  const on = j === c;
                  return (
                    <g key={a}>
                      {on ? <line x1={s.x(0)} y1={s.y(0)} x2={Number(s.x(x).toFixed(2))} y2={Number(s.y(y).toFixed(2))} stroke={colour(j)} strokeOpacity={0.5} /> : null}
                      <circle cx={Number(s.x(x).toFixed(2))} cy={Number(s.y(y).toFixed(2))} r={on ? 7 : 4.5} fill={colour(j)} fillOpacity={on || e <= 4 ? 1 : 0.4} />
                      <text x={Number(s.x(1.17 * x).toFixed(2))} y={Number(s.y(1.17 * y).toFixed(2)) + 4} fontSize={11} textAnchor="middle" fill="currentColor">
                        {a}
                      </text>
                    </g>
                  );
                }),
              )}
            </>
          )}
        </Plot>
      </div>
      <Readout>
        {e} {e === 1 ? "period" : "periods"} with {f} {f === 1 ? "term" : "terms"} each. The selected one is the sum of ζᵃ over a = {cosets[c].join(", ")}. Its value is {num(eta[0])}
        {Math.abs(eta[1]) < 5e-7 ? "" : ` ${eta[1] < 0 ? "−" : "+"} ${Math.abs(eta[1]).toFixed(3)}i`}. {e === 1 ? "It is the sum of all primitive roots of unity, −1." : f === 1 ? `The periods are the primitive ${p}th roots of unity themselves.` : `The ${e} periods are the roots of ${EQ[`${p}-${e}`]}.`}
      </Readout>
    </Viz>
  );
}
