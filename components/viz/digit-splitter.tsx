"use client";

import { useState } from "react";
import { digitSplit } from "@/lib/viz/numbers";
import { Choice, ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";

/**
 * A three-digit number split into a multiple of 9 and the sum of its digits:
 * 100a + 10b + c = 9 × (11a + b) + (a + b + c). The first part is a multiple
 * of 9, and so of 3, so the number passes the test exactly when its digit
 * sum does.
 */
export function DigitSplitter() {
  const [a, setA] = useState(7);
  const [b, setB] = useState(5);
  const [c, setC] = useState(6);
  const [d, setD] = useState<9 | 3>(9);
  const s = digitSplit(a, b, c);
  const ok = s.n % d === 0;

  return (
    <Figure
      kind="digit-splitter"
      title="Digit splitter"
      description={
        <>
          A three-digit number, built from its hundreds, tens and units digits, and rewritten in
          steps: as 100 times the hundreds digit plus 10 times the tens digit plus the units digit,
          then as 9 times something plus the sum of the digits. The first part is always a multiple
          of 9, and so of 3. So the number is divisible by 9, or by 3, exactly when its digit sum
          is.
        </>
      }
    >
      <ControlRow>
        <Stepper label="Hundreds" value={a} min={1} max={9} onChange={setA} />
        <Stepper label="Tens" value={b} min={0} max={9} onChange={setB} />
        <Stepper label="Units" value={c} min={0} max={9} onChange={setC} />
      </ControlRow>
      <div data-testid="split" className="mt-5 space-y-1 font-mono text-small text-fg tabular-nums">
        <p>{s.n}</p>
        <p>
          = 100 × {a} + 10 × {b} + {c}
        </p>
        <p>
          = 9 × (11 × {a} + {b}) + ({a} + {b} + {c})
        </p>
        <p>
          = 9 × {s.inner} + {s.digitSum}
        </p>
        <p>
          = {s.multiple} + {s.digitSum}
        </p>
      </div>
      <ControlRow>
        <Choice
          label="Test for"
          value={d}
          options={[
            { value: 9, label: "9" },
            { value: 3, label: "3" },
          ]}
          onChange={setD}
        />
      </ControlRow>
      <VizStatus verdict={ok ? "divisible" : "not-divisible"}>
        {s.multiple} is a multiple of 9{d === 3 ? ", so of 3 as well" : ""}. So {s.n} is divisible
        by {d} exactly when its digit sum, {s.digitSum}, is.{" "}
        {ok
          ? `${s.digitSum} is, so ${s.n} is: ${s.n} = ${d} × ${s.n / d}.`
          : `${s.digitSum} is not, so ${s.n} is not: it leaves a remainder of ${s.n % d}.`}
      </VizStatus>
    </Figure>
  );
}
