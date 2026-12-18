"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { Plot, curve } from "./plot";

type Key = "exp" | "cubic" | "shift" | "step";
const FN: Record<Key, { name: string; f: (x: number) => number }> = {
  exp: { name: "f(x) = 2^x", f: (x) => 2 ** x },
  cubic: { name: "f(x) = x³ + x² − 1", f: (x) => x ** 3 + x * x - 1 },
  shift: { name: "f(x) = (x − 1)²", f: (x) => (x - 1) ** 2 },
  step: { name: "f(x) = 1 for x ≥ 0, 0 for x < 0", f: (x) => (x >= 0 ? 1 : 0) },
};
type Show = "all" | "E" | "O";

/** Spivak's Problem 3-13: every function is an even part plus an odd part, in exactly one way. */
export function EvenOddSplit() {
  const [key, setKey] = useState<Key>("exp");
  const [show, setShow] = useState<Show>("all");
  const f = FN[key].f;
  const E = (x: number) => (f(x) + f(-x)) / 2;
  const O = (x: number) => (f(x) - f(-x)) / 2;
  const jump = key === "step" ? 0.4 : Infinity;
  return (
    <Viz label="even and odd parts">
      <Controls>
        <Choice label="Function" value={key} onChange={setKey} options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: FN[k].name }))} />
      </Controls>
      <Controls>
        <Choice
          label="Show"
          value={show}
          onChange={setShow}
          options={[
            { value: "all", label: "f, E and O" },
            { value: "E", label: "E only" },
            { value: "O", label: "O only" },
          ]}
        />
      </Controls>
      <Plot xmin={-3} xmax={3} ymin={-4} ymax={5} width={460} height={320} label={`Graph of ${FN[key].name} with its even part E(x) = (f(x) + f(−x))/2 and odd part O(x) = (f(x) − f(−x))/2.`}>
        {(s) => (
          <>
            {show === "all" ? <path d={curve(f, -3, 3, s, 400, 1e4, jump)} fill="none" stroke="currentColor" strokeWidth={2.2} /> : null}
            {show !== "O" ? <path d={curve(E, -3, 3, s, 400, 1e4, jump)} fill="none" stroke="var(--link)" strokeWidth={2} strokeDasharray={show === "all" ? "6 4" : undefined} /> : null}
            {show !== "E" ? <path d={curve(O, -3, 3, s, 400, 1e4, jump)} fill="none" stroke="var(--success)" strokeWidth={2} strokeDasharray={show === "all" ? "2 4" : undefined} /> : null}
          </>
        )}
      </Plot>
      <p className="mono-line">E(x) = (f(x) + f(−x))/2 · O(x) = (f(x) − f(−x))/2 · E + O = f</p>
      <Readout>
        {show === "E"
          ? "The even part alone: mirror-symmetric in the y-axis, since swapping x and −x changes nothing in (f(x) + f(−x))/2."
          : show === "O"
            ? "The odd part alone: symmetric under a half turn about the origin, and always 0 at x = 0."
            : key === "exp"
              ? "For 2^x the even part is a cosh-like U and the odd part a sinh-like S. Their sum is the plain exponential."
              : "Solid: f. Dashed: the even part E. Dotted: the odd part O. At every x, the dashed and dotted heights add up to the solid one."}
      </Readout>
    </Viz>
  );
}
