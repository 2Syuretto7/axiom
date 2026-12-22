"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { type GroupKey, cycleString, group, up } from "./groups";
import { Act, r1 } from "./gparts";

type L = "x" | "X" | "y" | "Y";
const DIR: Record<L, [number, number]> = { x: [1, 0], X: [-1, 0], y: [0, -1], Y: [0, 1] };
const OPP: Record<L, L> = { x: "X", X: "x", y: "Y", Y: "y" };
const LS: L[] = ["x", "X", "y", "Y"];
const DEPTH = 5;
const place = (w: L[]): [number, number] => {
  let [x, y, s] = [180, 180, 86];
  for (const l of w) {
    x += DIR[l][0] * s;
    y += DIR[l][1] * s;
    s *= 0.49;
  }
  return [r1(x), r1(y)];
};
const BRANCHES = (() => {
  const out: { d: number; line: number[] }[] = [];
  const go = (w: L[]) => {
    if (w.length === DEPTH) return;
    for (const l of LS) {
      if (w.length && OPP[l] === w[w.length - 1]) continue;
      out.push({ d: w.length, line: [...place(w), ...place([...w, l])] });
      go([...w, l]);
    }
  };
  go([]);
  return out;
})();
const reduce = (w: L[]) => w.reduce<L[]>((s, l) => (s.length && s[s.length - 1] === OPP[l] ? s.slice(0, -1) : [...s, l]), []);
/** A word with equal neighbours gathered into powers. */
const show = (w: L[]) => {
  let out = "";
  for (let i = 0; i < w.length; ) {
    let j = i;
    while (w[j] === w[i]) j++;
    const e = (w[i] === "X" || w[i] === "Y" ? -1 : 1) * (j - i);
    out += w[i].toLowerCase() + (e === 1 ? "" : up(e));
    i = j;
  }
  return out || "1";
};

/** Dummit and Foote 6.3: the free group on x and y as an endless tree, and its map to any group with two chosen elements. */
export function FreeTree() {
  const [w, setW] = useState<L[]>(["x", "y"]);
  const [to, setTo] = useState<"z2" | "s3">("s3");
  const r = reduce(w);
  const add = (l: L) => setW((v) => [...v, l]);
  const S = group("s3" as GroupKey) as ReturnType<typeof group> & { perms: number[][] };
  const [X, Y] = [S.perms.findIndex((p) => cycleString(p) === "(1 2 3)"), S.perms.findIndex((p) => cycleString(p) === "(1 2)")];
  const image = r.reduce((g, l) => S.mul[g][l === "x" ? X : l === "X" ? S.inv[X] : Y], 0);
  const sum = (l: L) => r.filter((v) => v === l).length - r.filter((v) => v === OPP[l]).length;
  const path = r.map((_, i) => [...place(r.slice(0, i)), ...place(r.slice(0, i + 1))]);
  const [px, py] = place(r);
  const stuck = r.length > 0 && (to === "z2" ? sum("x") === 0 && sum("y") === 0 : image === 0);
  return (
    <Viz label="walking in the free group">
      <Controls>
        {LS.map((l) => (
          <Act key={l} onClick={() => add(l)} disabled={(r.length === DEPTH && r[r.length - 1] !== OPP[l]) || w.length > 23}>
            {l === "X" ? "x⁻¹" : l === "Y" ? "y⁻¹" : l}
          </Act>
        ))}
        <Act onClick={() => setW((v) => v.slice(0, -1))} disabled={!w.length}>
          Remove last
        </Act>
        <Act onClick={() => setW([])} disabled={!w.length}>
          Clear
        </Act>
      </Controls>
      <Controls>
        <Choice label="Send x and y to" value={to} onChange={setTo} options={[{ value: "s3", label: "(1 2 3) and (1 2) in S₃" }, { value: "z2", label: "(1, 0) and (0, 1) in ℤ²" }]} />
      </Controls>
      <svg viewBox="0 0 360 360" width={360} height={360} role="img" aria-label={`The tree of reduced words, with the walker at ${show(r)}`}>
        {BRANCHES.map(({ d, line: [x1, y1, x2, y2] }, i) => (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeOpacity={0.55 - d * 0.07} strokeWidth={1.6 - d * 0.25} />
        ))}
        {path.map(([x1, y1, x2, y2], i) => (
          <line key={`p${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--link)" strokeWidth={4} strokeLinecap="round" />
        ))}
        <circle cx={180} cy={180} r={4} fill="currentColor" />
        <circle cx={px} cy={py} r={7} fill="var(--error)" />
      </svg>
      <Readout>
        You wrote {w.map((l) => (l === "X" ? "x⁻¹" : l === "Y" ? "y⁻¹" : l)).join(" ") || "nothing"}. {w.length > r.length ? `Stepping back undoes a step, so the word reduces to ${show(r)}.` : `It is reduced: ${show(r)}.`} In a tree there is one way without turning back to each place, so each element is one reduced word. Its image is {to === "z2" ? `(${sum("x")}, ${sum("y")})` : S.names[image]}. {stuck ? `You found an element of the kernel: ${show(r)} is not 1 in the free group, but it is in the image.` : "Can you walk away from the start and still have the identity as image?"}
      </Readout>
    </Viz>
  );
}
