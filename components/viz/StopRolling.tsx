"use client";

import { useState } from "react";
import { Bars } from "./Bars";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { rng } from "./prob";

/** Blitzstein and Hwang, chapter 9, exercise 5: pay for each roll, stop at m or more. Which m is best? */
export function StopRolling() {
  const [sides, setSides] = useState(20);
  const [cost, setCost] = useState(1);
  const [m0, setM] = useState(10);
  const [games, setGames] = useState(0);
  const m = Math.min(m0, sides);
  const gain = (t: number) => (t + sides) / 2 - (cost * sides) / (sides + 1 - t);
  const all = Array.from({ length: sides }, (_, i) => gain(i + 1));
  const best = all.indexOf(Math.max(...all)) + 1;
  const u = rng(17 + m + 31 * sides);
  let total = 0;
  for (let g = 0; g < games; g++) {
    let v = 0;
    while (v < m) {
      v = 1 + Math.floor(u() * sides);
      total -= cost;
    }
    total += v;
  }
  return (
    <Viz label="when to stop rolling">
      <Controls>
        <Stepper label="sides of the die" value={sides} min={6} max={30} step={2} onChange={setSides} />
        <Stepper label="price of a roll" value={cost} min={1} max={5} onChange={setCost} />
        <Stepper label="stop at this value or more" value={m} min={1} max={sides} onChange={setM} />
      </Controls>
      <Bars bars={all.map((v, i) => ({ x: i + 1, h: Math.max(0, v), hot: i === m - 1 }))} label="Mean net gain for each stopping value" />
      <Controls>
        <button type="button" className="viz-button" onClick={() => setGames(games + 100)}>
          play 100 games
        </button>
        <button type="button" className="viz-button" onClick={() => setGames(0)}>
          clear
        </button>
      </Controls>
      <Readout>
        Stop at {m} or more: the last roll is worth {((m + sides) / 2).toFixed(1)} on average, and it takes {(sides / (sides + 1 - m)).toFixed(2)} rolls, so the mean gain is {gain(m).toFixed(3)}. The best rule here is to stop at {best}, for {gain(best).toFixed(3)}. {games > 0 ? `Your average over ${games} games: ${(total / games).toFixed(3)}.` : ""}
      </Readout>
    </Viz>
  );
}
