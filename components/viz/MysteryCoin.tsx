"use client";

import { useState } from "react";
import { Bars } from "./Bars";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { rng } from "./prob";

/** Blitzstein and Hwang, Examples 2.3.7 and 2.5.11: a coin is fair or biased, and the flips tell you which only a little at a time. */
export function MysteryCoin() {
  const [bias, setBias] = useState(75);
  const [prior, setPrior] = useState(50);
  const [flips, setFlips] = useState<number[]>([1, 1, 1]);
  const [seed, setSeed] = useState(1);
  const b = bias / 100;
  let post = prior / 100;
  const path = [post];
  for (const f of flips) {
    const other = f ? b : 1 - b;
    post = (post * 0.5) / (post * 0.5 + (1 - post) * other);
    path.push(post);
  }
  const next = post * 0.5 + (1 - post) * b;
  const add = (f: number[]) => setFlips([...flips, ...f].slice(0, 40));
  const toss = (p: number) => {
    const u = rng(1000 * seed + flips.length);
    setSeed(seed + 1);
    add(Array.from({ length: 5 }, () => (u() < p ? 1 : 0)));
  };
  const heads = flips.filter((f) => f).length;
  return (
    <Viz label="which coin is it?">
      <Controls>
        <Stepper label="biased coin's P(heads)" value={bias} min={55} max={95} step={5} onChange={setBias} format={(v) => (v / 100).toFixed(2)} />
        <Stepper label="prior P(fair)" value={prior} min={5} max={95} step={5} onChange={setPrior} format={(v) => (v / 100).toFixed(2)} />
      </Controls>
      <Controls>
        <button type="button" className="viz-button" onClick={() => add([1])}>
          see a head
        </button>
        <button type="button" className="viz-button" onClick={() => add([0])}>
          see a tail
        </button>
        <button type="button" className="viz-button" onClick={() => toss(0.5)}>
          5 tosses of the fair coin
        </button>
        <button type="button" className="viz-button" onClick={() => toss(b)}>
          5 tosses of the biased coin
        </button>
        <button type="button" className="viz-button" onClick={() => setFlips([])}>
          clear
        </button>
      </Controls>
      <Bars bars={path.map((h, i) => ({ x: i === 0 ? "start" : flips[i - 1] ? "H" : "T", h, hot: i === path.length - 1 }))} label="Probability that the coin is fair, after each toss" max={1} height={170} />
      <Readout>
        Each bar is the probability that the coin is fair, after the tosses so far (the scale runs from 0 to 1). After {heads} {heads === 1 ? "head" : "heads"} in {flips.length} {flips.length === 1 ? "toss" : "tosses"} it is {post.toFixed(4)}, so the next
        toss is a head with probability {next.toFixed(4)}. Given which coin it is, the tosses are independent. Not knowing which, each toss changes your mind about the next.
      </Readout>
    </Viz>
  );
}
