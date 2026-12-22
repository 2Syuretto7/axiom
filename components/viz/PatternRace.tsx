"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { rng } from "./prob";

const LIST = ["HHH", "HHT", "HTH", "HTT", "THH", "THT", "TTH", "TTT"];
/** The correlation number: 2^k for each k such that the last k letters of a are the first k letters of b. */
const corr = (a: string, b: string) => [1, 2, 3].reduce((s, k) => s + (a.slice(3 - k) === b.slice(0, k) ? 2 ** k : 0), 0);

/** Graham, Knuth and Patashnik, section 8.4: the waiting time for a pattern, and Penney's game between two patterns. */
export function PatternRace() {
  const [i, setI] = useState(1);
  const [j, setJ] = useState(4);
  const [seed, setSeed] = useState(1);
  const A = LIST[i];
  const B = LIST[j];
  const u = rng(seed * 97 + i * 8 + j);
  const toss = () => (u() < 0.5 ? "H" : "T");
  const play = () => {
    let s = "";
    while (s.length < 3 || (s.slice(-3) !== A && s.slice(-3) !== B)) s += toss();
    return s;
  };
  const first = play();
  let wins = 0;
  const games = 2000;
  for (let g = 0; g < games; g++) if (play().slice(-3) === A) wins++;
  const a = corr(B, B) - corr(B, A);
  const b = corr(A, A) - corr(A, B);
  return (
    <Viz label="which pattern comes first?">
      <Controls>
        <Stepper label="Asha's pattern" value={i} min={0} max={7} onChange={setI} format={(v) => LIST[v]} />
        <Stepper label="Bilal's pattern" value={j} min={0} max={7} onChange={setJ} format={(v) => LIST[v]} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          play again
        </button>
      </Controls>
      {A === B ? (
        <Readout>Choose two different patterns.</Readout>
      ) : (
        <>
          <p style={{ textAlign: "center", fontFamily: "monospace", fontSize: 18, letterSpacing: 3, wordBreak: "break-all" }}>
            <span style={{ opacity: 0.6 }}>{first.length > 60 ? "…" + first.slice(-60, -3) : first.slice(0, -3)}</span>
            <strong style={{ color: first.slice(-3) === A ? "var(--link)" : "var(--error)" }}>{first.slice(-3)}</strong>
          </p>
          <Readout>
            {first.slice(-3) === A ? "Asha" : "Bilal"} wins this game after {first.length} tosses. In {games} more games Asha won {((100 * wins) / games).toFixed(1)}%. In theory her odds are {a} to {b}, that is {((100 * a) / (a + b)).toFixed(1)}%. Alone, {A} takes {corr(A, A)} tosses on average, and {B} takes {corr(B, B)}.
          </Readout>
        </>
      )}
    </Viz>
  );
}
