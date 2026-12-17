"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

type F = { name: string; A: string[]; B: string[]; f: number[]; note: string };

const FNS: Record<string, F> = {
  vel: {
    name: "Velleman's f",
    A: ["1", "2", "3"],
    B: ["4", "5", "6"],
    f: [0, 1, 1],
    note: "f = {(1, 4), (2, 5), (3, 5)}: 2 and 3 collide, and 6 is missed.",
  },
  ham: {
    name: "Hammack's f",
    A: ["s", "t", "u", "v", "w", "x", "y", "z"],
    B: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"],
    f: [4, 8, 8, 1, 2, 4, 6, 4],
    note: "Hammack's Example 12.13: neither one-to-one nor onto.",
  },
  sq: {
    name: "squaring",
    A: ["−2", "−1", "0", "1", "2"],
    B: ["0", "1", "2", "3", "4"],
    f: [4, 1, 0, 1, 4],
    note: "f(x) = x², on a few integers: x and −x collide, and 2 and 3 are missed.",
  },
  bij: {
    name: "a bijection",
    A: ["1", "2", "3", "4"],
    B: ["a", "b", "c", "d"],
    f: [2, 0, 3, 1],
    note: "One-to-one and onto: both round trips always come back exactly.",
  },
};

const setStr = (xs: string[]) => (xs.length ? `{${xs.join(", ")}}` : "∅");

/** Images and inverse images on an arrow diagram: pick X ⊆ A to see f(X), or Y ⊆ B to see f⁻¹(Y), and the round trip back. */
export function ImagePre() {
  const [key, setKey] = useState("ham");
  const [mode, setMode] = useState<"image" | "pre">("image");
  const [X, setX] = useState<Set<number>>(new Set([0, 1]));
  const [Y, setY] = useState<Set<number>>(new Set([4, 9]));
  const e = FNS[key];
  const choose = (k: string) => {
    setKey(k);
    setX(new Set());
    setY(new Set());
  };
  const toggle = (s: Set<number>, i: number) => {
    const t = new Set(s);
    if (t.has(i)) t.delete(i);
    else t.add(i);
    return t;
  };
  const nA = e.A.length;
  const nB = e.B.length;
  const idxA = e.A.map((_, i) => i);
  const idxB = e.B.map((_, j) => j);
  // Image mode: X, f(X), f⁻¹(f(X)). Preimage mode: Y, f⁻¹(Y), f(f⁻¹(Y)).
  const fX = idxB.filter((j) => idxA.some((i) => X.has(i) && e.f[i] === j));
  const back = idxA.filter((i) => fX.includes(e.f[i]));
  const preY = idxA.filter((i) => Y.has(e.f[i]));
  const fpre = idxB.filter((j) => preY.some((i) => e.f[i] === j));
  const selA = mode === "image" ? (i: number) => X.has(i) : (i: number) => preY.includes(i);
  const selB = mode === "image" ? (j: number) => fX.includes(j) : (j: number) => Y.has(j);
  const ringA = (i: number) => mode === "image" && back.includes(i) && !X.has(i);
  const ringB = (j: number) => mode === "pre" && Y.has(j) && !fpre.includes(j);
  const W = 300;
  const H = 340;
  const gap = (n: number) => Math.min(44, 280 / Math.max(n - 1, 1));
  const ay = (i: number) => H / 2 + (i - (nA - 1) / 2) * gap(nA);
  const by = (j: number) => H / 2 + (j - (nB - 1) / 2) * gap(nB);
  const r = Math.min(13, gap(Math.max(nA, nB)) / 2 - 1);
  const names = (is: number[], L: string[]) => setStr(is.map((i) => L[i]));
  const Xn = idxA.filter((i) => X.has(i));
  const Yn = idxB.filter((j) => Y.has(j));
  let msg: string;
  if (mode === "image") {
    const extra = back.filter((i) => !X.has(i));
    msg = `X = ${names(Xn, e.A)}, so f(X) = ${names(fX, e.B)}. Going back, f⁻¹(f(X)) = ${names(back, e.A)}. ${
      extra.length
        ? `That is bigger than X: ${names(extra, e.A)} (dashed ring) ${extra.length === 1 ? "is" : "are"} not in X but ${extra.length === 1 ? "shares an output" : "share outputs"} with X, because f is not one-to-one.`
        : "That is exactly X."
    }`;
  } else {
    const lost = Yn.filter((j) => !fpre.includes(j));
    msg = `Y = ${names(Yn, e.B)}, so f⁻¹(Y) = ${names(preY, e.A)}. Going forward again, f(f⁻¹(Y)) = ${names(fpre, e.B)}. ${
      lost.length
        ? `That is smaller than Y: ${names(lost, e.B)} (dashed ring) ${lost.length === 1 ? "is" : "are"} in Y but never reached by f, because f is not onto.`
        : "That is exactly Y."
    }`;
  }
  return (
    <Viz>
      <Controls>
        <Choice label="Function" value={key} onChange={choose} options={Object.entries(FNS).map(([v, q]) => ({ value: v, label: q.name }))} />
        <Choice
          label="Mode"
          value={mode}
          onChange={setMode}
          options={[
            { value: "image", label: "tap A: image" },
            { value: "pre", label: "tap B: inverse image" },
          ]}
        />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H + 20}`} role="img" aria-label="Arrow diagram of f from A to B with the chosen sets shaded" style={{ width: "100%", maxWidth: W, display: "block", margin: "0 auto" }}>
        <defs>
          <marker id="ip-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="currentColor" opacity={0.5} />
          </marker>
          <marker id="ip-head-on" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="var(--link)" />
          </marker>
        </defs>
        <text x={60} y={14} textAnchor="middle" className="geo-small">
          A
        </text>
        <text x={240} y={14} textAnchor="middle" className="geo-small">
          B
        </text>
        {idxA.map((i) => {
          const on = selA(i);
          return (
            <line
              key={`l${i}`}
              x1={60 + r}
              y1={ay(i) + 10}
              x2={240 - r - 2}
              y2={by(e.f[i]) + 10}
              stroke={on ? "var(--link)" : "currentColor"}
              opacity={on ? 1 : 0.35}
              strokeWidth={on ? 2.2 : 1.3}
              markerEnd={`url(#${on ? "ip-head-on" : "ip-head"})`}
            />
          );
        })}
        {idxA.map((i) => (
          <g
            key={`a${i}`}
            role="button"
            tabIndex={mode === "image" ? 0 : -1}
            aria-label={`${e.A[i]}${X.has(i) ? ", in X" : ""}`}
            style={{ cursor: mode === "image" ? "pointer" : "default" }}
            onClick={() => mode === "image" && setX(toggle(X, i))}
            onKeyDown={(ev) => {
              if (mode === "image" && (ev.key === "Enter" || ev.key === " ")) {
                ev.preventDefault();
                setX(toggle(X, i));
              }
            }}
          >
            <circle
              cx={60}
              cy={ay(i) + 10}
              r={r}
              fill={selA(i) ? (mode === "image" ? "var(--link)" : "var(--success)") : "var(--canvas)"}
              stroke={ringA(i) ? "var(--error)" : "currentColor"}
              strokeWidth={ringA(i) ? 2.5 : 1.3}
              strokeDasharray={ringA(i) ? "4 3" : undefined}
            />
            <text x={60} y={ay(i) + 14} textAnchor="middle" className="geo-small" style={{ fill: selA(i) ? "var(--canvas)" : "currentColor" }}>
              {e.A[i]}
            </text>
          </g>
        ))}
        {idxB.map((j) => (
          <g
            key={`b${j}`}
            role="button"
            tabIndex={mode === "pre" ? 0 : -1}
            aria-label={`${e.B[j]}${Y.has(j) ? ", in Y" : ""}`}
            style={{ cursor: mode === "pre" ? "pointer" : "default" }}
            onClick={() => mode === "pre" && setY(toggle(Y, j))}
            onKeyDown={(ev) => {
              if (mode === "pre" && (ev.key === "Enter" || ev.key === " ")) {
                ev.preventDefault();
                setY(toggle(Y, j));
              }
            }}
          >
            <circle
              cx={240}
              cy={by(j) + 10}
              r={r}
              fill={selB(j) ? (mode === "image" ? "var(--success)" : "var(--link)") : "var(--canvas)"}
              stroke={ringB(j) ? "var(--error)" : "currentColor"}
              strokeWidth={ringB(j) ? 2.5 : 1.3}
              strokeDasharray={ringB(j) ? "4 3" : undefined}
            />
            <text x={240} y={by(j) + 14} textAnchor="middle" className="geo-small" style={{ fill: selB(j) ? "var(--canvas)" : "currentColor" }}>
              {e.B[j]}
            </text>
          </g>
        ))}
      </svg>
      <p style={{ textAlign: "left", fontSize: 14, margin: "8px 0" }}>
        {mode === "image" ? "Tap elements of A to build X (blue). Green: the image f(X)." : "Tap elements of B to build Y (blue). Green: the inverse image f⁻¹(Y)."} {e.note}
      </p>
      <Readout>{msg}</Readout>
    </Viz>
  );
}
