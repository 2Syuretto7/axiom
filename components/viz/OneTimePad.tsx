"use client";

import { useState } from "react";
import { Controls, Readout, Viz } from "./parts";

/** Lovász, Pelikán and Vesztergombi, section 15.2: the one-time pad of the book, 65 bits. */
export const PAD = "11000111000010000110010100100100101100110010101100001110110000010";
const LEN = PAD.length / 5;

/** Space is 00000, A is 00001, ..., Z is 11010; other characters are dropped. */
export function toBits(text: string): string {
  return [...text.toUpperCase()]
    .filter((c) => c === " " || (c >= "A" && c <= "Z"))
    .slice(0, LEN)
    .map((c) => (c === " " ? 0 : c.charCodeAt(0) - 64).toString(2).padStart(5, "0"))
    .join("");
}

export function fromBits(bits: string): string {
  let out = "";
  for (let i = 0; i + 5 <= bits.length; i += 5) {
    const n = parseInt(bits.slice(i, i + 5), 2);
    out += n === 0 ? " " : n <= 26 ? String.fromCharCode(64 + n) : "?";
  }
  return out;
}

export const xor = (a: string, b: string) =>
  [...a.slice(0, Math.min(a.length, b.length))].map((x, i) => (x === b[i] ? "0" : "1")).join("");

const group = (bits: string) => bits.replace(/(.{5})/g, "$1 ").trim();

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="formula-label">
      <span className="stepper-label">{label}</span>
      <input className="formula-field" value={value} spellCheck={false} maxLength={LEN} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

/** Lovász 15.2: encrypt with a one-time pad, and see why using the pad twice gives the game away. */
export function OneTimePad() {
  const [m1, setM1] = useState("ATTACK MONDAY");
  const [m2, setM2] = useState("WAIT FOR ME");
  const [guess, setGuess] = useState("ATTACK");
  const b1 = toBits(m1);
  const b2 = toBits(m2);
  const c1 = xor(b1, PAD);
  const c2 = xor(b2, PAD);
  const both = xor(c1, c2);
  const g = toBits(guess);
  const revealed = fromBits(xor(both, g));
  return (
    <Viz label="The one-time pad, used once and used twice">
      <Controls>
        <Field label="Arthur's message" value={m1} onChange={setM1} />
        <Field label="Bela's reply" value={m2} onChange={setM2} />
      </Controls>
      <p className="mono-line">
        message 1: {group(b1)}
        <br />
        pad: {group(PAD.slice(0, b1.length))}
        <br />
        sent 1: {group(c1)}
        <br />
        sent 2: {group(c2)}
        <br />
        sent 1 plus sent 2: {group(both)}
      </p>
      <Controls>
        <Field label="Caligula guesses message 1 begins" value={guess} onChange={setGuess} />
      </Controls>
      <Readout>
        Each sent message alone is a random-looking string. But the pad cancels in the sum of the two, which
        equals message 1 plus message 2. Adding Caligula&apos;s guess for the start of message 1 gives the start of
        message 2: &quot;{revealed}&quot;. A right guess reveals readable text, and that is how he checks it.
      </Readout>
    </Viz>
  );
}
