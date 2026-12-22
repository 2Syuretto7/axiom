"use client";

import { useState } from "react";
import { abs, by, type C, c, Curve, ipow, Pair, plus, polar, sample, zeros } from "./complex";
import { Circ, Dot, Seg, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** The walker f(z) = z³ and the dog f(z) + g(z) on a lead of length |g|. */
export function Rouche() {
  const [t, setT] = useState(70);
  const [l, setL] = useState(0.5);
  const u = (t / 360) * 2 * Math.PI;
  const f = (z: C) => ipow(z, 3);
  const g = (z: C) => by(plus(z, c(0.55)), l);
  const h = (z: C) => plus(f(z), g(z));
  const z = zeros([c(0.55 * l), c(l), c(0), c(1)]);
  const inside = z.filter((q) => abs(q) < 1).length;
  const safe = 1.55 * l < 1;
  const reach = Math.min(...sample((v) => polar(1, v), 0, 2 * Math.PI, 360).map((q) => abs(h(q))));
  return (
    <Viz label="walking a dog round a tree">
      <Controls>
        <Stepper label="length of the lead" value={l} min={0} max={2.4} step={0.1} onChange={setL} format={(v) => v.toFixed(1)} />
        <Stepper label="angle of z" value={t} min={0} max={360} step={10} onChange={setT} format={(v) => `${v}°`} />
      </Controls>
      <Pair names={["zeros of z³ + g(z)", "walker f(z) and dog f(z) + g(z)"]}
        left={
          <Stage xmin={-2} xmax={2} ymin={-2} ymax={2} width={340} label="Zeros of the sum and the unit circle">
            {(s) => (
              <>
                <Circ c={c(0)} r={1} s={s} width={2} />
                <Curve pts={sample((v) => polar(1, v), 0, u)} s={s} width={3.4} cls="tone-a" />
                {z.map((q, j) => <circle key={j} cx={s.x(q.x)} cy={s.y(q.y)} r={6} fill={abs(q) < 1 ? "var(--success)" : "var(--error)"} />)}
                <Dot p={polar(1, u)} s={s} name="z" cls="tone-a" />
              </>
            )}
          </Stage>
        }
        right={
          <Stage xmin={-2.6} xmax={2.6} ymin={-2.6} ymax={2.6} width={380} label="The paths of the walker and the dog round the origin">
            {(s) => (
              <>
                <Curve pts={sample((v) => f(polar(1, v)), 0, 2 * Math.PI)} s={s} cls="tone-a" width={1.6} />
                <Curve pts={sample((v) => h(polar(1, v)), 0, 2 * Math.PI, 500)} s={s} cls="tone-c" width={1} opacity={0.5} />
                <Curve pts={sample((v) => h(polar(1, v)), 0, u, 500)} s={s} cls="tone-c" width={2.6} />
                <Seg a={f(polar(1, u))} b={h(polar(1, u))} s={s} dash="4 3" />
                <Dot p={c(0)} s={s} name="tree" cls="tone-b" offset={{ x: 0, y: 20 }} />
                <Dot p={f(polar(1, u))} s={s} name="walker" cls="tone-a" offset={{ x: 0, y: -12 }} />
                <Dot p={h(polar(1, u))} s={s} name="dog" cls="tone-c" offset={{ x: 0, y: 18 }} />
              </>
            )}
          </Stage>
        }
      />
      <Readout>
        g(z) = {l.toFixed(1)} · (z + 0.55), so the lead is at most {(1.55 * l).toFixed(2)} long. {safe ? "That is less than 1, so the dog cannot reach the tree, and it goes round as often as the walker: 3 times." : `The lead can reach the tree, and the theorem no longer says anything. The dog comes within ${reach.toFixed(2)} of the tree.`} Zeros inside the circle: {inside}.
      </Readout>
    </Viz>
  );
}
