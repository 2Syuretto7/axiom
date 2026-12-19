"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

type Game = { prize: number; pick: number; opened: number; switchTo: number };

function play(n: number): Game {
  const prize = Math.floor(Math.random() * n);
  const pick = Math.floor(Math.random() * n);
  const canOpen = Array.from({ length: n }, (_, i) => i).filter((i) => i !== pick && i !== prize);
  const opened = canOpen[Math.floor(Math.random() * canOpen.length)];
  const rest = Array.from({ length: n }, (_, i) => i).filter((i) => i !== pick && i !== opened);
  const switchTo = rest[Math.floor(Math.random() * rest.length)];
  return { prize, pick, opened, switchTo };
}

/** Rosen 7.1, Example 10 and exercise 44: the Monty Hall puzzle with n doors, played many times. */
export function MontyHall() {
  const [n, setN] = useState(3);
  const [games, setGames] = useState(0);
  const [stayWins, setStayWins] = useState(0);
  const [switchWins, setSwitchWins] = useState(0);
  const [last, setLast] = useState<Game | null>(null);
  const run = (times: number) => {
    let st = 0;
    let sw = 0;
    let g: Game | null = null;
    for (let t = 0; t < times; t++) {
      g = play(n);
      if (g.pick === g.prize) st++;
      if (g.switchTo === g.prize) sw++;
    }
    setGames(games + times);
    setStayWins(stayWins + st);
    setSwitchWins(switchWins + sw);
    setLast(g);
  };
  const reset = (v: number) => {
    setN(v);
    setGames(0);
    setStayWins(0);
    setSwitchWins(0);
    setLast(null);
  };
  const pStay = 1 / n;
  const pSwitch = (n - 1) / n / (n - 2);
  return (
    <Viz label="Monty Hall">
      <Controls>
        <Stepper label="doors" value={n} min={3} max={8} onChange={reset} />
        <button type="button" className="viz-button" onClick={() => run(1)}>
          play once
        </button>
        <button type="button" className="viz-button" onClick={() => run(1000)}>
          play 1000 times
        </button>
        <button type="button" className="viz-button" onClick={() => reset(n)}>
          reset
        </button>
      </Controls>
      <div style={{ display: "flex", gap: 6, justifyContent: "center" }}>
        {Array.from({ length: n }, (_, i) => {
          const label = !last ? "?" : i === last.prize ? "prize" : "goat";
          return (
            <div
              key={i}
              className={last && i === last.pick ? "viz-cell mark" : "viz-cell on"}
              style={{
                width: 54,
                height: 64,
                textAlign: "center",
                fontSize: 12,
                paddingTop: 6,
                opacity: last && i === last.opened ? 0.4 : 1,
                color: last && i === last.pick ? "var(--canvas)" : undefined,
                outline: last && i === last.switchTo ? "2px dashed var(--error)" : undefined,
              }}
            >
              <div>door {i + 1}</div>
              <div style={{ marginTop: 8 }}>{label}</div>
            </div>
          );
        })}
      </div>
      <Readout>
        {last
          ? `Last game: you picked door ${last.pick + 1} (filled), the host opened door ${last.opened + 1} (faded), and switching would take you to door ${last.switchTo + 1} (dashed). `
          : "Press play. "}
        {`After ${games} games, staying won ${stayWins} times (${games ? ((100 * stayWins) / games).toFixed(1) : "0"}%) and switching won ${switchWins} times (${games ? ((100 * switchWins) / games).toFixed(1) : "0"}%). In theory, staying wins with probability 1/${n} ≈ ${(100 * pStay).toFixed(1)}%, and switching to one of the other ${n - 2} closed doors wins with probability ${n - 1}/${n} · 1/${n - 2} ≈ ${(100 * pSwitch).toFixed(1)}%.`}
      </Readout>
    </Viz>
  );
}
