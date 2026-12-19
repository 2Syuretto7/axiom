"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

type Move = [number, number];

function solve(n: number, from: number, to: number, out: Move[]) {
  if (n === 0) return;
  const via = 3 - from - to;
  solve(n - 1, from, via, out);
  out.push([from, to]);
  solve(n - 1, via, to, out);
}

const start = (n: number): number[][] => [Array.from({ length: n }, (_, i) => n - i), [], []];
const PEG = ["A", "B", "C"];

/** The Tower of Hanoi: move disks by hand, or step through the optimal 2^n − 1 moves. */
export function Hanoi() {
  const [n, setN] = useState(3);
  const [pegs, setPegs] = useState<number[][]>(start(3));
  const [moves, setMoves] = useState(0);
  const [held, setHeld] = useState<number | null>(null);
  const [msg, setMsg] = useState("Pick a peg to lift its top disk, then a peg to put it on.");
  const [auto, setAuto] = useState<number | null>(null);

  const reset = (k: number) => {
    setN(k);
    setPegs(start(k));
    setMoves(0);
    setHeld(null);
    setAuto(null);
    setMsg("Pick a peg to lift its top disk, then a peg to put it on.");
  };

  const done = pegs[2].length === n;

  const apply = (from: number, to: number, ps: number[][]): number[][] | string => {
    const src = ps[from];
    if (src.length === 0) return `Peg ${PEG[from]} is empty.`;
    const d = src[src.length - 1];
    const dst = ps[to];
    if (dst.length && dst[dst.length - 1] < d) return `Disk ${d} cannot go on top of the smaller disk ${dst[dst.length - 1]}.`;
    const next = ps.map((p) => [...p]);
    next[from].pop();
    next[to].push(d);
    return next;
  };

  const click = (i: number) => {
    setAuto(null);
    if (held === null) {
      if (pegs[i].length === 0) {
        setMsg(`Peg ${PEG[i]} is empty.`);
        return;
      }
      setHeld(i);
      setMsg(`Lifted disk ${pegs[i][pegs[i].length - 1]} from peg ${PEG[i]}. Now pick where it goes.`);
      return;
    }
    if (held === i) {
      setHeld(null);
      setMsg("Put back.");
      return;
    }
    const r = apply(held, i, pegs);
    setHeld(null);
    if (typeof r === "string") {
      setMsg(`Not allowed: ${r}`);
      return;
    }
    setPegs(r);
    setMoves(moves + 1);
    const d = r[i][r[i].length - 1];
    setMsg(`Moved disk ${d} from ${PEG[held]} to ${PEG[i]}.`);
  };

  const stepAuto = () => {
    const plan: Move[] = [];
    solve(n, 0, 2, plan);
    const k = auto === null ? 0 : auto;
    if (k === 0 && (moves > 0 || pegs[0].length !== n)) {
      setPegs(start(n));
      setMoves(0);
      setHeld(null);
      setAuto(0);
      setMsg("Back to the start, ready to play the optimal solution.");
      return;
    }
    if (k >= plan.length) return;
    const [f, t] = plan[k];
    const base = k === 0 ? start(n) : pegs;
    const r = apply(f, t, base);
    if (typeof r === "string") return;
    setPegs(r);
    setMoves(k + 1);
    setAuto(k + 1);
    setHeld(null);
    const d = r[t][r[t].length - 1];
    setMsg(`Optimal move ${k + 1} of ${plan.length}: disk ${d} from ${PEG[f]} to ${PEG[t]}.`);
  };

  const W = 480;
  const H = 40 + n * 18 + 30;
  const pegX = (i: number) => 80 + i * 160;
  const best = 2 ** n - 1;

  return (
    <Viz label="Tower of Hanoi">
      <Controls>
        <Stepper label="disks n" value={n} min={1} max={8} onChange={reset} />
        <button type="button" className="viz-button" onClick={stepAuto} disabled={auto !== null && auto >= best}>
          Solve step by step
        </button>
        <button type="button" className="viz-button" onClick={() => reset(n)}>
          Reset
        </button>
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Tower of Hanoi with ${n} disks`} style={{ width: "100%", maxWidth: W }}>
        <line x1={10} x2={W - 10} y1={H - 20} y2={H - 20} stroke="currentColor" opacity={0.6} />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <line x1={pegX(i)} x2={pegX(i)} y1={20} y2={H - 20} stroke={held === i ? "var(--link)" : "currentColor"} strokeWidth={3} opacity={0.6} />
            <text x={pegX(i)} y={H - 4} fontSize={12} textAnchor="middle" fill="currentColor">
              {PEG[i]}
            </text>
            {pegs[i].map((d, j) => {
              const w = 20 + d * 16;
              const lifted = held === i && j === pegs[i].length - 1;
              return (
                <rect
                  key={d}
                  x={pegX(i) - w / 2}
                  y={H - 20 - (j + 1) * 18 - (lifted ? 12 : 0)}
                  width={w}
                  height={16}
                  fill={lifted ? "var(--link)" : "currentColor"}
                  fillOpacity={lifted ? 0.5 : 0.18 + (0.5 * d) / n}
                  stroke="currentColor"
                />
              );
            })}
          </g>
        ))}
      </svg>
      <Controls>
        {[0, 1, 2].map((i) => (
          <button key={i} type="button" className="viz-button" aria-pressed={held === i} onClick={() => click(i)}>
            Peg {PEG[i]}
          </button>
        ))}
      </Controls>
      <Readout>
        {`${msg} Moves so far: ${moves}. The fewest possible for ${n} disk${n === 1 ? "" : "s"} is 2^${n} − 1 = ${best}.${
          done ? (moves === best ? " Solved in the minimum number of moves." : ` Solved, ${moves - best} moves above the minimum.`) : ""
        }`}
      </Readout>
    </Viz>
  );
}
