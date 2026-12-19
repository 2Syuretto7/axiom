"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz, gcd } from "./parts";

const STRINGS = Array.from({ length: 16 }, (_, i) => i.toString(2).padStart(4, "0"));

const EVENTS = {
  "starts 0": (s: string) => s[0] === "0",
  "starts 1": (s: string) => s[0] === "1",
  "has 00": (s: string) => s.includes("00"),
  "even 1s": (s: string) => [...s].filter((c) => c === "1").length % 2 === 0,
  "ends 1": (s: string) => s[3] === "1",
  "at least three 1s": (s: string) => [...s].filter((c) => c === "1").length >= 3,
} as const;

type Name = keyof typeof EVENTS;
const NAMES = Object.keys(EVENTS) as Name[];

function frac(a: number, b: number) {
  if (b === 0) return "undefined";
  const g = gcd(a, b) || 1;
  return a === 0 ? "0" : `${a / g}/${b / g}`;
}

/** Rosen 7.2, Examples 3 and 5: conditional probability and independence among the 16 bit strings of length four. */
export function BitStringEvents() {
  const [e, setE] = useState<Name>("has 00");
  const [f, setF] = useState<Name>("starts 0");
  const inE = STRINGS.filter((s) => EVENTS[e](s));
  const inF = STRINGS.filter((s) => EVENTS[f](s));
  const both = inF.filter((s) => EVENTS[e](s));
  const indep = both.length * 16 === inE.length * inF.length;
  const opts = NAMES.map((n) => ({ value: n, label: n }));
  return (
    <Viz label="conditioning on an event">
      <Controls>
        <Choice label="event E" options={opts} value={e} onChange={setE} />
      </Controls>
      <Controls>
        <Choice label="given F" options={opts} value={f} onChange={setF} />
      </Controls>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(8, auto)", gap: 4, justifyContent: "center" }}>
        {STRINGS.map((s) => {
          const fIn = EVENTS[f](s);
          const eIn = EVENTS[e](s);
          return (
            <div
              key={s}
              className={fIn && eIn ? "viz-cell mark" : fIn ? "viz-cell on" : "viz-cell"}
              style={{
                padding: "4px 6px",
                fontFamily: "monospace",
                fontSize: 13,
                opacity: fIn ? 1 : 0.35,
                color: fIn && eIn ? "var(--canvas)" : undefined,
                textDecoration: !fIn && eIn ? "underline" : undefined,
              }}
            >
              {s}
            </div>
          );
        })}
      </div>
      <Readout>
        {`Strings outside F are faded; inside F, those also in E are filled. p(E) = ${frac(inE.length, 16)}, p(F) = ${frac(inF.length, 16)}, p(E ∩ F) = ${frac(both.length, 16)}. Knowing that F happened, F becomes the whole sample space, so p(E | F) = p(E ∩ F)/p(F) = ${frac(both.length, inF.length)}. ${
          indep
            ? "This equals p(E): learning F tells us nothing about E, and E and F are independent."
            : `This differs from p(E) = ${frac(inE.length, 16)}, so E and F are not independent.`
        }`}
      </Readout>
    </Viz>
  );
}
