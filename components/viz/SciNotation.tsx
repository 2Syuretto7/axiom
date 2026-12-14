"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

/** Each number is its significant digits d₁d₂… and the exponent e with value d₁.d₂… × 10^e. */
const NUMBERS = {
  sun: { label: "Sun", about: "Distance from the Earth to the Sun, in km", digits: "1496", e: 8 },
  crore: { label: "Crore", about: "One crore", digits: "1", e: 7 },
  hair: { label: "Hair", about: "Width of a human hair, in metres", digits: "8", e: -5 },
  people: { label: "India", about: "People in India", digits: "1428", e: 9 },
} as const;
type Key = keyof typeof NUMBERS;

function place(digits: string, pos: number) {
  if (pos <= 0) return `0.${"0".repeat(-pos)}${digits}`;
  if (pos >= digits.length) return digits + "0".repeat(pos - digits.length);
  return `${digits.slice(0, pos)}.${digits.slice(pos)}`;
}
const group = (s: string) => {
  const [w, f] = s.split(".");
  const g = w.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return f ? `${g}.${f}` : g;
};

export function SciNotation({ start = "sun" }: Record<string, string>) {
  const [key, setKey] = useState<Key>(start as Key);
  const { digits, e, about } = NUMBERS[key];
  const [k, setK] = useState(0);
  const plain = place(digits, e + 1);
  const mantissa = place(digits, e + 1 - k);
  const standard = k === e;

  return (
    <Viz>
      <Controls>
        <Choice<Key>
          label="Number"
          value={key}
          onChange={(v) => { setKey(v); setK(0); }}
          options={(Object.keys(NUMBERS) as Key[]).map((v) => ({ value: v, label: NUMBERS[v].label }))}
        />
      </Controls>
      <Controls>
        <Stepper label="Power of ten" value={k} min={-9} max={10} onChange={setK} />
      </Controls>
      <p className="viz-readout">{about}</p>
      <p className="mono-line">{group(plain)}</p>
      <p className="mono-line" style={{ fontSize: 22, lineHeight: "32px" }}>
        = <span className={standard ? "hot" : ""}>{mantissa}</span> × 10<sup>{k}</sup>
      </p>
      <Readout>
        {standard
          ? `This is scientific notation: one non-zero digit before the point, times a power of ten. The exponent ${e} tells you the size at a glance.`
          : k < e
            ? "Each step up in the power of ten moves the point one place left, so the number keeps its value. Keep going until one digit is left before the point."
            : "You have gone past it: now the front number is less than 1. Step the power back down."}
      </Readout>
    </Viz>
  );
}
