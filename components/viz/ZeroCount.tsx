"use client";

import { useState } from "react";
import { abs, type C, c, Pair, polar } from "./complex";
import { Circ, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { curve, fmt, Plot } from "./plot";

const TYPES = {
  sin: { label: "sin πz", rho: 1, at: (n: number) => [c(n), c(-n)], first: [c(0)], logM: (r: number) => Math.log(Math.sinh(Math.PI * r)) },
  root: { label: "sin(π√z)/(π√z)", rho: 0.5, at: (n: number) => [c(n * n)], first: [] as C[], logM: (r: number) => Math.log(Math.sinh(Math.PI * Math.sqrt(r)) / (Math.PI * Math.sqrt(r))) },
  square: { label: "sin πz²", rho: 2, at: (n: number) => [0, 1, 2, 3].map((j) => polar(Math.sqrt(n), (j * Math.PI) / 2)), first: [c(0), c(0)], logM: (r: number) => Math.log(Math.sinh(Math.PI * r * r)) },
  exp: { label: "eᶻ", rho: 1, at: () => [] as C[], first: [] as C[], logM: (r: number) => r },
};
type Kind = keyof typeof TYPES;

/** The number of zeros in a disc against the growth of the function. */
export function ZeroCount() {
  const [k, setK] = useState<Kind>("sin");
  const [r, setR] = useState(5);
  const T = TYPES[k];
  const all = [...T.first];
  for (let n = 1; n <= 160; n++) all.push(...T.at(n));
  const count = (q: number) => all.filter((a) => abs(a) < q).length;
  const n = count(r);
  return (
    <Viz label="zeros and growth">
      <Controls>
        <Choice label="f" options={(Object.keys(TYPES) as Kind[]).map((m) => ({ value: m, label: TYPES[m].label }))} value={k} onChange={setK} />
        <Stepper label="radius r" value={r} min={1.5} max={12} step={0.5} onChange={setR} format={(x) => x.toFixed(1)} />
      </Controls>
      <Pair names={["zeros of f", "log M(r) and the number of zeros"]}
        left={
          <Stage xmin={-12.5} xmax={12.5} ymin={-12.5} ymax={12.5} width={320} label="Zeros of f and a circle of radius r" grid={false} axes>
            {(s) => (
              <>
                {all.filter((a) => abs(a) < 17).map((a, j) => <circle key={j} cx={s.x(a.x)} cy={s.y(a.y)} r={2.6} fill={abs(a) < r ? "var(--error)" : "currentColor"} />)}
                <Circ c={c(0)} r={r} s={s} cls="tone-a" width={2.4} />
              </>
            )}
          </Stage>
        }
        right={
          <Plot xmin={0} xmax={12.5} ymin={0} ymax={40} width={360} height={300} label="Growth of f and the zero counting function">
            {(s) => (
              <>
                <path d={curve(T.logM, 0.8, 12.5, s, 300)} fill="none" stroke="var(--link)" strokeWidth={2.4} />
                <path d={curve(count, 0.1, 12.5, s, 900)} fill="none" stroke="var(--error)" strokeWidth={2.2} />
                <line x1={s.x(r)} x2={s.x(r)} y1={s.y(0)} y2={s.y(40)} stroke="currentColor" opacity={0.4} strokeDasharray="4 4" />
              </>
            )}
          </Plot>
        }
      />
      <Readout>
        Order of f: {fmt(T.rho)}. For r = {fmt(r)}: {n} zeros in the disc (red steps), log M(r) = {fmt(T.logM(r), 1)} (blue). {k === "exp" ? "Growth without zeros is possible: eᶻ has none." : `Both grow like a constant times ${T.rho === 1 ? "r" : T.rho === 2 ? "r²" : "√r"}: zeros can only be as dense as the growth permits.`}
      </Readout>
    </Viz>
  );
}
