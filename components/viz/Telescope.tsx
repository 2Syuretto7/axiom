"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

/** The telescoping sum of 1/(k(k + 1)) = 1/k − 1/(k + 1): pieces of a bar of length 1, and the cancelling pairs. */
const strike = { textDecoration: "line-through" } as const;

export function Telescope() {
  const [n, setN] = useState(4);
  const W = 460;
  const pad = 20;
  const len = W - 2 * pad;
  const pieces = Array.from({ length: n }, (_, i) => {
    const k = i + 1;
    return { k, from: 1 - 1 / k, to: 1 - 1 / (k + 1) };
  });
  const shown = Math.min(n, 4);
  return (
    <Viz>
      <Controls>
        <Stepper label="n" value={n} min={1} max={30} step={1} onChange={setN} />
      </Controls>
      <svg viewBox={`0 0 ${W} 74`} role="img" aria-label={`A bar from 0 to 1. The first ${n} pieces, of lengths 1/(k(k+1)), cover it up to ${fmt(n / (n + 1), 4)}, leaving a gap of 1/${n + 1}.`} style={{ width: "100%", maxWidth: W }}>
        <rect x={pad} y={16} width={len} height={26} rx={3} fill="none" stroke="currentColor" opacity={0.4} />
        {pieces.map((p) => (
          <rect
            key={p.k}
            x={pad + p.from * len}
            y={16}
            width={Math.max(0.5, (p.to - p.from) * len - (p.k < 12 ? 1 : 0))}
            height={26}
            fill={p.k % 2 ? "var(--link)" : "var(--success)"}
            opacity={0.75}
          />
        ))}
        <text x={pad} y={60} className="geo-small" textAnchor="middle">
          0
        </text>
        <text x={pad + len} y={60} className="geo-small" textAnchor="middle">
          1
        </text>
        <text x={pad + (n / (n + 1)) * len} y={10} className="geo-small" textAnchor="end">
          {n}/{n + 1}
        </text>
      </svg>
      <p className="mono-line">
        {pieces.slice(0, shown).map((p, i) => (
          <span key={p.k}>
            {i ? " + " : ""}(
            <span className={p.k === 1 ? "tone-a" : "tone-e"} style={p.k === 1 ? undefined : strike}>1/{p.k}</span> − <span className={p.k === n ? "tone-b" : "tone-e"} style={p.k === n ? undefined : strike}>1/{p.k + 1}</span>)
          </span>
        ))}
        {n > shown ? (
          <>
            {" "}
            + … + (<span className="tone-e" style={strike}>1/{n}</span> − <span className="tone-b">1/{n + 1}</span>)
          </>
        ) : null}
      </p>
      <p className="mono-line">
        = <span className="tone-a">1</span> − <span className="tone-b">1/{n + 1}</span> = <span className="hot">{n}/{n + 1}</span> ≈ {fmt(n / (n + 1), 4)}
      </p>
      <Readout>
        The {n} pieces 1/(1·2), 1/(2·3), … fill the bar up to {n}/{n + 1}. In the sum, each −1/k is cancelled by the +1/k of the next bracket; only the first 1 and the last −1/{n + 1} survive. The gap left is 1/{n + 1}
        {n >= 10 ? ", and it shrinks towards 0 as n grows." : "."}
      </Readout>
    </Viz>
  );
}
