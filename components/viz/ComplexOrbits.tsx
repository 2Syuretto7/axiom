"use client";

import { useState } from "react";
import { abs, Arrow, by, c, Curve, minus, over, Pair, plus, polar, sample, times } from "./complex";
import { Circ, Dot, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** The orbit of a spring, an ellipse about its centre, and its square: an ellipse about a focus. */
export function ComplexOrbits() {
  const [b, setB] = useState(5);
  const [t, setT] = useState(2);
  const q = b / 10;
  const f = (u: number) => plus(polar(1, u), polar(q, -u));
  const g = (u: number) => times(f(u), f(u));
  const u = (t * Math.PI) / 18;
  const dots = Array.from({ length: 24 }, (_, k) => (k * Math.PI) / 12);
  return (
    <Viz label="a spring and a planet">
      <Controls>
        <Stepper label="time" value={t} min={0} max={72} onChange={setT} />
        <Stepper label="q" value={b} min={0} max={9} onChange={setB} format={(n) => (n / 10).toFixed(1)} />
      </Controls>
      <Pair
        names={["z = e^{it} + q e^{−it}: a spring", "w = z²: a planet"]}
        left={
          <Stage xmin={-2.2} xmax={2.2} ymin={-2.2} ymax={2.2} grid axes label="The orbit of the spring">
            {(s) => (
              <>
                <Curve pts={sample(f, 0, 2 * Math.PI)} s={s} cls="tone-a" />
                <Arrow a={f(u)} b={by(f(u), 0.55)} s={s} cls="tone-c" />
                <Dot p={c(0)} s={s} name="centre" offset={{ x: 0, y: 18 }} />
                <Dot p={f(u)} s={s} cls="tone-a" />
              </>
            )}
          </Stage>
        }
        right={
          <Stage xmin={-4} xmax={4} ymin={-4} ymax={4} grid axes label="The squared orbit with the sun at a focus">
            {(s) => (
              <>
                <Curve pts={sample(g, 0, Math.PI)} s={s} cls="tone-b" />
                {dots.map((v) => <circle key={v} cx={s.x(g(v).x)} cy={s.y(g(v).y)} r={2} fill="currentColor" opacity={0.5} />)}
                <Arrow a={g(u)} b={minus(g(u), by(over(g(u), c(abs(g(u)))), 2.2 / Math.max(0.6, abs(g(u)))))} s={s} cls="tone-c" />
                <circle cx={s.x(0)} cy={s.y(0)} r={7} fill="var(--error)" />
                <Circ c={c(4 * q)} r={3 / s.k} s={s} />
                <Dot p={g(u)} s={s} cls="tone-b" />
              </>
            )}
          </Stage>
        }
      />
      <Readout>
        The left ellipse has the half axes {(1 + q).toFixed(1)} and {(1 - q).toFixed(1)} and its centre at 0. The right one has the foci 0 (the sun) and {(4 * q).toFixed(1)}. While z goes round once, w goes round {t > 36 ? "its second time now" : "twice"}. The red arrows show the forces: proportional to the distance on the left, to 1/distance² on the right.
      </Readout>
    </Viz>
  );
}
