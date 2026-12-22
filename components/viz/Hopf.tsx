"use client";

import { useState } from "react";
import { c, Curve, Pair, polar, sample } from "./complex";
import { Circ, Dot, Label, Seg, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** A loop round 0 is tightened to the standard loop of the same winding number. */
export function Hopf() {
  const [n, setN] = useState(2);
  const [s1, setS] = useState(0);
  const pull = Math.min(1, s1 * 2);
  const slack = Math.max(0, s1 * 2 - 1);
  const R = (t: number) => (1 - pull) * (1.35 + 0.35 * Math.sin(3 * t + 1) + 0.25 * Math.cos(t)) + pull * 1.3;
  const F = (t: number) => n * t + (1 - slack) * (1.5 * Math.sin(2 * t) + 0.9 * (1 - Math.cos(t)));
  return (
    <Viz label="tightening a loop round a pole">
      <Controls>
        <Stepper label="winding number" value={n} min={-3} max={3} onChange={setN} format={(v) => String(v).replace("-", "−")} />
        <Stepper label="stage" value={s1} min={0} max={1} step={0.1} onChange={setS} format={(v) => v.toFixed(1)} />
      </Controls>
      <Pair names={["the loop", "its angle Φ against θ"]}
        left={
          <Stage xmin={-2.2} xmax={2.2} ymin={-2.2} ymax={2.2} width={360} label="A loop round the origin">
            {(s) => (
              <>
                <Circ c={c(0)} r={1.3} s={s} width={0.8} dash="3 4" />
                <Curve pts={sample((t) => polar(R(t), F(t)), 0, 2 * Math.PI, 500)} s={s} cls="tone-a" width={2.6} />
                <Dot p={c(0)} s={s} name="0" cls="tone-c" />
              </>
            )}
          </Stage>
        }
        right={
          <Stage xmin={-0.4} xmax={6.9} ymin={-3.65} ymax={3.65} width={360} label="The graph of the angle, measured in turns">
            {(s) => (
              <>
                {[-3, -2, -1, 0, 1, 2, 3].map((j) => <Seg key={j} a={c(0, j)} b={c(6.9, j)} s={s} width={j === 0 ? 1.4 : 0.4} />)}
                <Seg a={c(0, -4)} b={c(0, 4)} s={s} width={1.4} />
                {[-3, -2, -1, 1, 2, 3].map((j) => <Label key={j} p={c(-0.2, j)} s={s} dy={5}>{String(j).replace("-", "−")}</Label>)}
                <Label p={c(2 * Math.PI)} s={s} dy={17}>2π</Label>
                <Curve pts={sample((t) => c(t, F(t) / (2 * Math.PI)), 0, 2 * Math.PI)} s={s} cls="tone-a" width={2.6} />
                <Dot p={c(2 * Math.PI, n)} s={s} cls="tone-c" />
              </>
            )}
          </Stage>
        }
      />
      <Readout>
        {s1 === 0 ? "A crumpled loop. Its angle goes up and down." : s1 <= 0.5 ? "First all points are pulled to one circle. The angle does not change." : s1 < 1 ? "Now the slack is taken up: the graph of the angle becomes straight." : `The tidy loop: ${n === 0 ? "it has shrunk to a point of the circle" : `${Math.abs(n)} even ${Math.abs(n) === 1 ? "turn" : "turns"}`}.`} At θ = 2π the angle is {String(n).replace("-", "−")} full turns the whole time.
      </Readout>
    </Viz>
  );
}
