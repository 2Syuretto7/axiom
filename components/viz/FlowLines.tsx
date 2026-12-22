"use client";

import { useState } from "react";
import { abs, Arrow, by, type C, c, conj, Curve, I, inv, minus, over, plus, polar, show, times } from "./complex";
import { Handle, Stage } from "./geo";
import { Choice, Controls, Readout, Viz } from "./parts";
import { fmt } from "./plot";

const FLOWS = {
  uniform: { label: "z", o: "z", v: () => c(1), bad: [] as C[] },
  corner: { label: "z²/2", o: "z²/2", v: (z: C) => conj(z), bad: [] as C[] },
  source: { label: "log z", o: "log z", v: (z: C) => conj(inv(z)), bad: [c(0)] },
  vortex: { label: "−i log z", o: "−i log z", v: (z: C) => conj(over(c(0, -1), z)), bad: [c(0)] },
  pair: { label: "log (z + 1) − log (z − 1)", o: "log((z + 1)/(z − 1))", v: (z: C) => conj(minus(inv(plus(z, c(1))), inv(minus(z, c(1))))), bad: [c(-1), c(1)] },
  pillar: { label: "z + 1/z", o: "z + 1/z", v: (z: C) => conj(minus(c(1), inv(times(z, z)))), bad: [c(0)] },
};
type Flow = keyof typeof FLOWS;

/** Streamlines and equipotentials of a complex potential. */
export function FlowLines() {
  const [k, setK] = useState<Flow>("pillar");
  const [both, setBoth] = useState(true);
  const [q, setQ] = useState<C>(c(-1.5, 0.7));
  const { v, bad } = FLOWS[k];
  const trace = (z0: C, turn: C) => {
    const go = (h: number) => {
      const out: C[] = [];
      let z = z0;
      const dir = (p: C) => { const w = times(v(p), turn); const n = abs(w); return n > 1e-5 && Number.isFinite(n) ? by(w, h / n) : c(NaN, NaN); };
      for (let j = 0; j < 260; j++) {
        z = plus(z, dir(plus(z, by(dir(z), 0.5))));
        if (!Number.isFinite(z.x) || Math.abs(z.x) > 2.9 || Math.abs(z.y) > 2.4 || bad.some((b) => abs(minus(z, b)) < 0.05) || (k === "pillar" && abs(z) < 0.99)) break;
        out.push(z);
        if (j > 30 && abs(minus(z, z0)) < Math.abs(h)) break;
      }
      return out;
    };
    return [...go(-0.03).reverse(), z0, ...go(0.03)];
  };
  const seeds = { uniform: [0, 1], corner: [1, 1], source: [2, 3], vortex: [3, 2], pair: [4, 5], pillar: [0, 6] }[k];
  const start = (m: number): C[] =>
    m === 0 ? Array.from({ length: 11 }, (_, j) => c(-2.6, -2 + 0.4 * j + 0.001))
    : m === 1 ? (k === "corner" ? Array.from({ length: 7 }, (_, j) => polar(0.45 + 0.4 * j, Math.PI / 4)).flatMap((z) => [z, times(z, I), by(z, -1), times(z, c(0, -1))]) : Array.from({ length: 13 }, (_, j) => c(-2.4 + 0.4 * j, 0)))
    : m === 2 ? Array.from({ length: 16 }, (_, j) => polar(0.5, (j * Math.PI) / 8))
    : m === 3 ? [0.3, 0.45, 0.67, 1, 1.5, 2.2].map((r) => c(r))
    : m === 4 ? Array.from({ length: 14 }, (_, j) => plus(c(-1), polar(0.12, ((j + 0.5) * Math.PI) / 7)))
    : m === 5 ? [0.2, 0.36, 0.52, 0.68, 0.84].flatMap((x) => [c(-x), c(x)]).concat([c(0, 0.01)])
    : [-2.4, -2, -1.6, -1.2, -0.7, 0.001, 0.7, 1.2, 1.6, 2, 2.4].flatMap((x) => [c(x, 1.7), c(x, -1.7)]);
  const speed = v(q);
  return (
    <Viz label="a potential and its flow">
      <Controls>
        <Choice label="Ω(z)" options={(Object.keys(FLOWS) as Flow[]).map((m) => ({ value: m, label: FLOWS[m].label }))} value={k} onChange={setK} />
        <button type="button" className="viz-button" onClick={() => setBoth(!both)}>{both ? "Hide the equipotentials" : "Show the equipotentials"}</button>
      </Controls>
      <Stage xmin={-2.6} xmax={2.6} ymin={-2} ymax={2} label="Streamlines of the flow" grid={false} axes>
        {(s) => (
          <>
            {both ? start(seeds[1]).map((z, j) => <Curve key={`e${j}`} pts={trace(z, I)} s={s} cls="tone-b" width={1.1} dash="4 4" />) : null}
            {start(seeds[0]).map((z, j) => <Curve key={j} pts={trace(z, c(1))} s={s} cls="tone-a" width={1.7} />)}
            {k === "pillar" ? <circle cx={s.x(0)} cy={s.y(0)} r={s.k} fill="var(--line, #bbb)" stroke="currentColor" /> : null}
            <Arrow a={q} b={plus(q, by(speed, Math.min(1, 1.4 / Math.max(1e-9, abs(speed))) * 0.6))} s={s} cls="tone-c" width={3} />
            <Handle p={q} s={s} name="z" onMove={(z) => setQ(k === "pillar" && abs(z) < 1 ? by(z, 1 / Math.max(1e-6, abs(z))) : z)} />
          </>
        )}
      </Stage>
      <Readout>
        Ω(z) = {FLOWS[k].o}. At z = {show(q)} the velocity is the conjugate of Ω′(z): {show(speed)}, speed {fmt(abs(speed), 2)}. The blue streamlines are the level lines of Im Ω{both ? "; the dashed equipotentials, of Re Ω, cross them at right angles" : ""}.
      </Readout>
    </Viz>
  );
}
