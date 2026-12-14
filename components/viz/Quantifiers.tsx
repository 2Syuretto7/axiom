"use client";

import { useState } from "react";
import { Controls, Readout, Viz } from "./parts";

const PEOPLE = ["Asha", "Bilal", "Chitra", "Dev"];
const N = PEOPLE.length;
type Grid = boolean[][];

const make = (f: (x: number, y: number) => boolean): Grid =>
  PEOPLE.map((_, x) => PEOPLE.map((_, y) => f(x, y)));

const PRESETS: { name: string; grid: Grid }[] = [
  { name: "A circle", grid: make((x, y) => y === (x + 1) % N) },
  { name: "All like Chitra", grid: make((_, y) => y === 2) },
  { name: "Asha likes all", grid: make((x) => x === 0) },
  { name: "Nobody", grid: make(() => false) },
  { name: "Everybody", grid: make(() => true) },
];

const list = (xs: string[]) =>
  xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;

type Verdict = { formula: string; english: string; value: boolean; why: string };

function judge(g: Grid): Verdict[] {
  const L = (x: number, y: number) => g[x][y];
  const idx = [...Array(N).keys()];
  const name = (i: number) => PEOPLE[i];
  const out: Verdict[] = [];

  // ∀x∃y
  {
    const lonely = idx.find((x) => !idx.some((y) => L(x, y)));
    out.push({
      formula: "∀x∃y L(x, y)",
      english: "Everyone likes someone.",
      value: lonely === undefined,
      why:
        lonely === undefined
          ? `For each x there is a y: ${list(idx.map((x) => `${name(x)} likes ${name(idx.find((y) => L(x, y))!)}`))}.`
          : `${name(lonely)} likes nobody.`,
    });
  }
  // ∃y∀x
  {
    const star = idx.find((y) => idx.every((x) => L(x, y)));
    out.push({
      formula: "∃y∀x L(x, y)",
      english: "Someone is liked by everyone.",
      value: star !== undefined,
      why:
        star !== undefined
          ? `One y works for every x: everyone likes ${name(star)}.`
          : `No single y works: ${list(idx.map((y) => `${name(idx.find((x) => !L(x, y))!)} does not like ${name(y)}`))}.`,
    });
  }
  // ∃x∀y
  {
    const fan = idx.find((x) => idx.every((y) => L(x, y)));
    out.push({
      formula: "∃x∀y L(x, y)",
      english: "Someone likes everyone.",
      value: fan !== undefined,
      why:
        fan !== undefined
          ? `${name(fan)} likes everyone, ${name(fan)} included.`
          : `No single x works: ${list(idx.map((x) => `${name(x)} does not like ${name(idx.find((y) => !L(x, y))!)}`))}.`,
    });
  }
  // ∀y∃x
  {
    const unloved = idx.find((y) => !idx.some((x) => L(x, y)));
    out.push({
      formula: "∀y∃x L(x, y)",
      english: "Everyone is liked by someone.",
      value: unloved === undefined,
      why:
        unloved === undefined
          ? `For each y there is an x: ${list(idx.map((y) => `${name(idx.find((x) => L(x, y))!)} likes ${name(y)}`))}.`
          : `Nobody likes ${name(unloved)}.`,
    });
  }
  // ∃x∃y
  {
    const pair = idx.flatMap((x) => idx.map((y) => [x, y])).find(([x, y]) => L(x, y));
    out.push({
      formula: "∃x∃y L(x, y)",
      english: "Somebody likes somebody.",
      value: pair !== undefined,
      why: pair ? `${name(pair[0])} likes ${name(pair[1])}.` : "Nobody likes anybody.",
    });
  }
  // ∀x∀y
  {
    const gap = idx.flatMap((x) => idx.map((y) => [x, y])).find(([x, y]) => !L(x, y));
    out.push({
      formula: "∀x∀y L(x, y)",
      english: "Everybody likes everybody.",
      value: gap === undefined,
      why: gap
        ? `${name(gap[0])} does not like ${gap[0] === gap[1] ? "themselves" : name(gap[1])}.`
        : "Every square is filled.",
    });
  }
  return out;
}

/** A small world of four people. Fill in who likes whom and watch six quantified statements change. */
export function Quantifiers() {
  const [grid, setGrid] = useState<Grid>(PRESETS[0].grid);
  const toggle = (x: number, y: number) =>
    setGrid(grid.map((row, i) => row.map((v, j) => (i === x && j === y ? !v : v))));
  const verdicts = judge(grid);
  const differ = verdicts[0].value !== verdicts[1].value;
  return (
    <Viz>
      <Controls>
        <div className="choice" role="group" aria-label="Start from">
          {PRESETS.map((p) => (
            <button key={p.name} type="button" className="choice-option" onClick={() => setGrid(p.grid)}>
              {p.name}
            </button>
          ))}
        </div>
      </Controls>
      <div className="q-wrap">
        <table className="q-grid">
          <caption>L(x, y): x likes y. Tap a square to change it.</caption>
          <thead>
            <tr>
              <th scope="col" className="q-corner">
                x \ y
              </th>
              {PEOPLE.map((p) => (
                <th key={p} scope="col">
                  {p}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PEOPLE.map((p, x) => (
              <tr key={p}>
                <th scope="row">{p}</th>
                {PEOPLE.map((q, y) => (
                  <td key={q}>
                    <button
                      type="button"
                      className="q-cell"
                      aria-pressed={grid[x][y]}
                      aria-label={`${p} likes ${x === y ? "themselves" : q}`}
                      onClick={() => toggle(x, y)}
                    >
                      {grid[x][y] ? "likes" : ""}
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="q-list">
        {verdicts.map((v) => (
          <li key={v.formula}>
            <span className="q-formula">{v.formula}</span>
            <span className={`q-value${v.value ? "" : " q-false"}`}>{v.value ? "true" : "false"}</span>
            <span className="q-why">
              {v.english} {v.why}
            </span>
          </li>
        ))}
      </ul>
      <Readout>
        {differ
          ? "∀x∃y and ∃y∀x disagree here: each person has someone they like, but there is no one person whom all of them like."
          : verdicts[1].value
            ? "Here ∃y∀x is true, and so ∀x∃y is true too: the one y that works for everybody works for each x in turn."
            : "Here ∀x∃y and ∃y∀x are both false. Can you fill the squares so that the first is true and the second false?"}
      </Readout>
    </Viz>
  );
}
