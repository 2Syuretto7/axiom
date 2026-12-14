"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

export function LongDivision({ p: p0 = "1", q: q0 = "7" }: Record<string, string>) {
  const [p, setP] = useState(Number(p0));
  const [q, setQ] = useState(Number(q0));
  const [steps, setSteps] = useState(0);
  const whole = Math.floor(p / q);
  let r = p % q;
  const digits: number[] = [];
  const remainders: number[] = [r];
  let repeatAt = -1;
  for (let i = 0; i < steps && r !== 0; i++) {
    const d = Math.floor((r * 10) / q);
    r = (r * 10) % q;
    digits.push(d);
    const seen = remainders.indexOf(r);
    remainders.push(r);
    if (seen >= 0 && r !== 0) {
      repeatAt = seen;
      break;
    }
  }
  const finished = r === 0 || repeatAt >= 0;
  const reset = (f: () => void) => { f(); setSteps(0); };

  return (
    <Viz>
      <Controls>
        <Stepper label="p" value={p} min={1} max={60} onChange={(v) => reset(() => setP(v))} />
        <Stepper label="q" value={q} min={2} max={30} onChange={(v) => reset(() => setQ(v))} />
      </Controls>
      <p className="mono-line" style={{ fontSize: 22, lineHeight: "32px" }}>
        {p}/{q} = {whole}.
        {digits.map((d, i) => (
          <span key={i} className={repeatAt >= 0 && i >= repeatAt ? "hot" : ""}>
            {d}
          </span>
        ))}
        {repeatAt >= 0 ? " …" : ""}
      </p>
      <p className="mono-line">
        remainders: {remainders.map((x, i) => (
          <span key={i} className={repeatAt >= 0 && x === remainders[remainders.length - 1] ? "hot" : ""}>
            {x}{i < remainders.length - 1 ? ", " : ""}
          </span>
        ))}
      </p>
      <Controls>
        <button type="button" className="button button-primary button-small" disabled={finished} onClick={() => setSteps(steps + 1)}>
          Next digit
        </button>
        <button type="button" className="button button-tertiary button-small" onClick={() => setSteps(0)}>
          Start again
        </button>
      </Controls>
      <Readout>
        {r === 0 && steps > 0
          ? `The remainder reached 0, so the decimal stops: ${p}/${q} is a terminating decimal.`
          : repeatAt >= 0
            ? `Remainder ${remainders[remainders.length - 1]} has come back. From here the division repeats itself exactly, so the coloured block of digits repeats for ever.`
            : `Each step: multiply the remainder by 10, divide by ${q}, write the quotient as the next digit. A remainder is always one of 0 to ${q - 1}, so within ${q} steps either it hits 0 or one comes back.`}
      </Readout>
    </Viz>
  );
}
