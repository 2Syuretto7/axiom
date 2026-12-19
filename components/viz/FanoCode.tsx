"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Code = { name: string; labels: string[]; words: number[][] };

const FANO_LINES = [
  [1, 4, 2],
  [2, 5, 3],
  [3, 6, 1],
  [1, 7, 5],
  [2, 7, 6],
  [3, 7, 4],
  [4, 5, 6],
];

function fanoCode(): Code {
  const words: number[][] = [new Array(7).fill(0)];
  for (const l of FANO_LINES) {
    const w = Array.from({ length: 7 }, (_, i) => (l.includes(i + 1) ? 1 : 0));
    words.push(w, w.map((x) => 1 - x));
  }
  words.push(new Array(7).fill(1));
  return { name: "Fano code (7 bits)", labels: ["1", "2", "3", "4", "5", "6", "7"], words };
}

/** The Cube space: corners A to H with coordinates modulo 2; the planes are the solution sets of ax + by + cz = d. */
function cubeCode(): Code {
  const corners = [
    [0, 0, 0],
    [1, 0, 0],
    [1, 1, 0],
    [0, 1, 0],
    [0, 0, 1],
    [1, 0, 1],
    [1, 1, 1],
    [0, 1, 1],
  ];
  const words: number[][] = [new Array(8).fill(0)];
  for (let a = 0; a < 2; a++)
    for (let b = 0; b < 2; b++)
      for (let c = 0; c < 2; c++) {
        if (a + b + c === 0) continue;
        for (let d = 0; d < 2; d++) words.push(corners.map(([x, y, z]) => ((a * x + b * y + c * z) % 2 === d ? 1 : 0)));
      }
  words.push(new Array(8).fill(1));
  return { name: "Cube code (8 bits)", labels: ["A", "B", "C", "D", "E", "F", "G", "H"], words };
}

const CODES: Record<string, Code> = { fano: fanoCode(), cube: cubeCode() };

const dist = (u: number[], v: number[]) => u.reduce((s, x, i) => s + (x !== v[i] ? 1 : 0), 0);

/** Lovász 14.6: send a codeword, flip some bits, and decode to the nearest codeword. */
export function FanoCode() {
  const [key, setKey] = useState("fano");
  const [k, setK] = useState(1);
  const [flips, setFlips] = useState<number[]>([]);
  const code = CODES[key];
  const len = code.labels.length;
  const sent = code.words[Math.min(k, code.words.length - 1)];
  const got = sent.map((x, i) => (flips.includes(i) ? 1 - x : x));
  const ds = code.words.map((w) => dist(w, got));
  const best = Math.min(...ds);
  const nearest = code.words.filter((_, i) => ds[i] === best);
  const str = (w: number[]) => w.join("");
  let verdict: string;
  if (best === 0) verdict = flips.length === 0 ? "The received word is the codeword sent." : `The received word is a different codeword: ${flips.length} errors went undetected.`;
  else if (nearest.length > 1) verdict = `Not a codeword, so an error is detected, but ${nearest.length} codewords are at distance ${best}: it cannot be corrected.`;
  else verdict = `Not a codeword, so an error is detected. The nearest codeword, at distance ${best}, is ${str(nearest[0])}: ${str(nearest[0]) === str(sent) ? "decoding recovers the word sent." : "decoding picks the wrong word."}`;
  return (
    <Viz label="Error-correcting codes from geometry">
      <Controls>
        <Choice
          label="code"
          options={Object.entries(CODES).map(([value, c]) => ({ value, label: c.name }))}
          value={key}
          onChange={(v) => {
            setKey(v);
            setFlips([]);
          }}
        />
        <Stepper
          label="codeword sent"
          value={Math.min(k, code.words.length - 1) + 1}
          min={1}
          max={code.words.length}
          onChange={(v) => {
            setK(v - 1);
            setFlips([]);
          }}
        />
        <button type="button" className="viz-button" onClick={() => setFlips([])}>
          no errors
        </button>
      </Controls>
      <svg viewBox={`0 0 ${len * 36 + 70} 100`} style={{ width: "100%", maxWidth: 420, display: "block", margin: "0 auto" }} role="img" aria-label="the bits sent and received; click a received bit to flip it">
        <text x={4} y={30} fontSize={11} fill="currentColor">
          sent
        </text>
        <text x={4} y={72} fontSize={11} fill="currentColor">
          received
        </text>
        {code.labels.map((l, i) => (
          <g key={i}>
            <text x={70 + i * 36 + 14} y={10} fontSize={10} textAnchor="middle" fill="currentColor">
              {l}
            </text>
            <rect x={70 + i * 36} y={15} width={28} height={24} fill="var(--canvas)" stroke="currentColor" strokeOpacity={0.5} />
            <text x={70 + i * 36 + 14} y={32} fontSize={13} textAnchor="middle" fill="currentColor">
              {sent[i]}
            </text>
            <g onClick={() => setFlips(flips.includes(i) ? flips.filter((x) => x !== i) : [...flips, i])} style={{ cursor: "pointer" }}>
              <rect x={70 + i * 36} y={57} width={28} height={24} fill={flips.includes(i) ? "var(--error)" : "var(--canvas)"} fillOpacity={flips.includes(i) ? 0.3 : 1} stroke="currentColor" />
              <text x={70 + i * 36 + 14} y={74} fontSize={13} textAnchor="middle" fill="currentColor">
                {got[i]}
              </text>
            </g>
          </g>
        ))}
      </svg>
      <Readout>
        {code.words.length} codewords. Click received bits to flip them. Errors: {flips.length}. {verdict}
      </Readout>
    </Viz>
  );
}
