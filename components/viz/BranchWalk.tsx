"use client";

import { useState } from "react";
import { abs, arg, type C, c, Curve, Pair, polar, show } from "./complex";
import { Circ, Dot, Handle, Seg, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** Follow one root of z continuously while z is dragged about: a loop round 0 leads to another root. */
export function BranchWalk() {
  const [n, setN] = useState(3);
  const [z, setZ] = useState<C>(c(1.5));
  const [th, setTh] = useState(0);
  const [trail, setTrail] = useState<C[]>([]);
  const move = (p: C) => {
    if (abs(p) < 0.15) return;
    let d = arg(p) - th;
    d -= 2 * Math.PI * Math.round(d / (2 * Math.PI));
    setTh(th + d);
    setZ(p);
    setTrail([...trail.slice(-400), p]);
  };
  const reset = (m: number) => {
    setN(m);
    setZ(c(1.5));
    setTh(0);
    setTrail([]);
  };
  const r = abs(z) ** (1 / n);
  const w = polar(r, th / n);
  const turns = Math.round((th - arg(z)) / (2 * Math.PI));
  return (
    <Viz label="follow the root">
      <Controls>
        <Stepper label="root" value={n} min={2} max={6} onChange={reset} format={(k) => (k === 2 ? "square root" : `${k}${k === 3 ? "rd" : "th"} root`)} />
        <button type="button" className="viz-button" onClick={() => reset(n)}>start again</button>
      </Controls>
      <Pair
        names={["drag z round 0", "its roots; the full dot is the one we follow"]}
        left={
          <Stage xmin={-2.5} xmax={2.5} ymin={-2.5} ymax={2.5} grid axes label="The path of z">
            {(s) => (
              <>
                <Curve pts={trail} s={s} cls="tone-b" width={1.5} />
                <Dot p={c(0)} s={s} cls="tone-c" />
                <Handle p={z} s={s} name="z" onMove={move} />
              </>
            )}
          </Stage>
        }
        right={
          <Stage xmin={-1.8} xmax={1.8} ymin={-1.8} ymax={1.8} grid axes label="The roots of z">
            {(s) => (
              <>
                {Array.from({ length: n }, (_, k) => <Circ key={k} c={polar(r, th / n + (2 * Math.PI * k) / n)} r={5 / s.k} s={s} />)}
                <Seg a={c(0)} b={w} s={s} cls="tone-a" />
                <Dot p={w} s={s} name="w" cls="tone-a" />
              </>
            )}
          </Stage>
        }
      />
      <Readout>
        Complete turns of z round 0: {String(turns).replace("-", "−")}. w = {show(w)}. {turns % n === 0 ? "We are on the branch where we began." : `We are on another branch. It takes ${n} turns in one direction to come home.`}
      </Readout>
    </Viz>
  );
}
