"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Kind = "dice" | "indep" | "pick" | "cards";
const T: Record<Kind, { xs: number[]; ys: number[]; n: (x: number, y: number) => number; X: string; Y: string }> = {
  dice: { xs: [1, 2, 3, 4, 5, 6], ys: [1, 2, 3, 4, 5, 6], n: (x, y) => (y > x ? 0 : x === y ? 1 : 2), X: "the larger of two dice", Y: "the smaller" },
  indep: { xs: [1, 2, 3, 4, 5, 6], ys: [0, 1, 2], n: (_x, y) => [1, 2, 1][y], X: "a die", Y: "heads in two tosses" },
  pick: { xs: [1, 2, 3, 4, 5], ys: [1, 2, 3, 4, 5], n: (x, y) => (y <= x ? 60 / x : 0), X: "a number from 1 to 5", Y: "a number from 1 to X" },
  cards: {
    xs: [0, 1, 2, 3],
    ys: [0, 1, 2, 3],
    n: (x, y) => (x + y > 3 ? 0 : [1, 3, 3, 1][x] * [1, 4, 6, 4][y] * [1, 2, 1, 0][3 - x - y]),
    X: "red balls among 3 drawn from 3 red, 4 white, 2 blue",
    Y: "white balls",
  },
};

/** Blitzstein and Hwang, section 7.1: a joint PMF as a table, its margins, and the conditional distribution in one column. */
export function JointTable() {
  const [kind, setKind] = useState<Kind>("dice");
  const [col, setCol] = useState(2);
  const t = T[kind];
  const c = Math.min(col, t.xs.length - 1);
  const total = t.xs.reduce((s, x) => s + t.ys.reduce((r, y) => r + t.n(x, y), 0), 0);
  const p = (x: number, y: number) => t.n(x, y) / total;
  const px = (x: number) => t.ys.reduce((s, y) => s + p(x, y), 0);
  const py = (y: number) => t.xs.reduce((s, x) => s + p(x, y), 0);
  const max = Math.max(...t.xs.flatMap((x) => t.ys.map((y) => p(x, y))));
  const given = t.xs[c];
  const cell = { padding: "3px 7px", textAlign: "center" as const, fontSize: 13, fontVariantNumeric: "tabular-nums" as const };
  return (
    <Viz label="joint, marginal and conditional">
      <Controls>
        <Choice
          label="experiment"
          value={kind}
          onChange={setKind}
          options={[
            { value: "dice", label: "larger and smaller die" },
            { value: "indep", label: "a die and two coins" },
            { value: "pick", label: "X, then a number up to X" },
            { value: "cards", label: "coloured balls" },
          ]}
        />
        <Stepper label="told that X is" value={c} min={0} max={t.xs.length - 1} onChange={setCol} format={(v) => String(t.xs[v])} />
      </Controls>
      <div style={{ overflowX: "auto" }}>
        <table style={{ margin: "0 auto", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={cell}>Y \ X</th>
              {t.xs.map((x, i) => (
                <th key={x} style={{ ...cell, color: i === c ? "var(--error)" : undefined }}>
                  {x}
                </th>
              ))}
              <th style={cell}>P(Y = y)</th>
              <th style={{ ...cell, color: "var(--error)" }}>given X = {given}</th>
            </tr>
          </thead>
          <tbody>
            {t.ys.map((y) => (
              <tr key={y}>
                <th style={cell}>{y}</th>
                {t.xs.map((x, i) => (
                  <td
                    key={x}
                    style={{
                      ...cell,
                      background: `color-mix(in srgb, var(--link) ${Math.round((45 * p(x, y)) / max)}%, transparent)`,
                      outline: i === c ? "1.5px solid var(--error)" : undefined,
                    }}
                  >
                    {p(x, y).toFixed(3)}
                  </td>
                ))}
                <td style={cell}>{py(y).toFixed(3)}</td>
                <td style={{ ...cell, color: "var(--error)" }}>{(p(given, y) / px(given)).toFixed(3)}</td>
              </tr>
            ))}
            <tr>
              <th style={cell}>P(X = x)</th>
              {t.xs.map((x) => (
                <td key={x} style={cell}>
                  {px(x).toFixed(3)}
                </td>
              ))}
              <td style={cell}>1</td>
              <td style={{ ...cell, color: "var(--error)" }}>1</td>
            </tr>
          </tbody>
        </table>
      </div>
      <Readout>
        X is {t.X}, Y is {t.Y}. The last column is the framed column divided by its total. {kind === "indep" ? "It is the same for every X, and equal to the margin: X and Y are independent." : "It changes with X, so X and Y are dependent."}
      </Readout>
    </Viz>
  );
}
