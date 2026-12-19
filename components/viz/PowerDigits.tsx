"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

/** Lovász 1.4: how many decimal digits does b^n have, and how good are the quick estimates? */
export function PowerDigits() {
  const [base, setBase] = useState("2");
  const [n, setN] = useState(100);
  const b = Number(base);
  const exact = (BigInt(b) ** BigInt(n)).toString();
  const x = n * Math.log10(b);
  const formula = Math.floor(x) + 1;
  const bits = (BigInt(b) ** BigInt(n)).toString(2).length;
  const shown = exact.length > 60 ? `${exact.slice(0, 28)}...${exact.slice(-28)}` : exact;
  return (
    <Viz label="the number of digits of a power">
      <Controls>
        <Choice
          label="base b"
          options={[
            { value: "2", label: "2" },
            { value: "3", label: "3" },
            { value: "7", label: "7" },
            { value: "10", label: "10" },
          ]}
          value={base}
          onChange={setBase}
        />
        <Stepper label="exponent n" value={n} min={1} max={400} onChange={setN} />
      </Controls>
      <div className="mono-line" style={{ wordBreak: "break-all", textAlign: "center" }}>
        {`${b}^${n} = ${shown}`}
      </div>
      <Readout>
        {`n log10 b = ${x.toFixed(4)}, so the formula floor(n log10 b) + 1 predicts ${formula} decimal digits; counting them gives ${exact.length}. In base 2 the number has ${bits} bits.${
          b === 2
            ? ` The quick bounds of Lovász: 2^10 > 10^3 gives at least ${Math.floor(n / 10) * 3 + 1} digits, and 2^3 < 10 gives at most ${Math.ceil(n / 3)}.`
            : ""
        }`}
      </Readout>
    </Viz>
  );
}
