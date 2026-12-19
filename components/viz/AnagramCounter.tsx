"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

const WORDS = ["COMBINATORICS", "COMBINATORICA", "MISSISSIPPI", "SUCCESS", "ABRACADABRA", "LETTER", "STATUS"];

function fact(m: number): bigint {
  let r = BigInt(1);
  for (let i = 2; i <= m; i++) r *= BigInt(i);
  return r;
}

const fmt = (x: bigint) => x.toLocaleString("en-IN");

/** A small deterministic shuffle, so that the same seed gives the same anagram. */
function shuffle(word: string, seed: number): string {
  const a = word.split("");
  let s = seed * 2654435761 + 12345;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) % 2147483648;
    const j = s % (i + 1);
    const t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
  return a.join("");
}

/** Lovász 3.3 and Rosen 6.5, Theorem 3: anagrams of a word with repeated letters. */
export function AnagramCounter() {
  const [word, setWord] = useState("COMBINATORICS");
  const [seed, setSeed] = useState(0);
  const counts = new Map<string, number>();
  for (const ch of word) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  const letters = [...counts.entries()].sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]));
  const n = word.length;
  let denom = BigInt(1);
  for (const [, c] of letters) denom *= fact(c);
  const total = fact(n) / denom;
  const repeated = letters.filter(([, c]) => c > 1);
  const anagram = seed === 0 ? word : shuffle(word, seed);
  return (
    <Viz label="anagrams of a word">
      <Controls>
        <Choice label="word" options={WORDS.map((w) => ({ value: w, label: w }))} value={word} onChange={(w) => { setWord(w); setSeed(0); }} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          another anagram
        </button>
      </Controls>
      <div className="mono-line" style={{ textAlign: "center", fontSize: 22, letterSpacing: 4 }}>
        {anagram}
      </div>
      <table className="viz-table viz-table-tight" style={{ margin: "0 auto" }}>
        <tbody>
          <tr>
            <th>letter</th>
            {letters.map(([ch]) => (
              <td key={ch}>{ch}</td>
            ))}
          </tr>
          <tr>
            <th>times</th>
            {letters.map(([ch, c]) => (
              <td key={ch} className={c > 1 ? "hot" : undefined}>
                {c}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <Readout>
        {`${word} has ${n} letters. If they were all different there would be ${n}! = ${fmt(fact(n))} arrangements. ${
          repeated.length === 0
            ? "No letter repeats, so every arrangement is a different anagram."
            : `Swapping equal letters changes nothing, and the repeated letters (${repeated
                .map(([ch, c]) => `${ch} ${c} times`)
                .join(", ")}) can be permuted among themselves in ${repeated.map(([, c]) => `${c}!`).join(" · ")} = ${fmt(denom)} ways. So there are ${fmt(fact(n))} / ${fmt(denom)} = ${fmt(total)} anagrams.`
        }`}
      </Readout>
    </Viz>
  );
}
