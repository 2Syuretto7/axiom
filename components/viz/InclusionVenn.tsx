"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Region = "a" | "b" | "c" | "ab" | "ac" | "bc" | "abc";
type Data = { names: [string, string, string]; regions: Record<Region, number>; total: number | null; unit: string };

const DATA: Record<string, Data> = {
  pictures: {
    names: ["Beatles", "Stones", "Elvis"],
    regions: { a: 8, b: 8, c: 6, ab: 5, ac: 3, bc: 1, abc: 2 },
    total: 40,
    unit: "students",
  },
  languages: {
    names: ["Spanish", "French", "Russian"],
    regions: { a: 1113, b: 769, c: 84, ab: 96, ac: 16, bc: 7, abc: 7 },
    total: null,
    unit: "students",
  },
};

const POS: Record<Region, [number, number]> = {
  a: [92, 88],
  b: [188, 88],
  c: [140, 192],
  ab: [140, 80],
  ac: [106, 142],
  bc: [174, 142],
  abc: [140, 120],
};

const DEPTH: Record<Region, number> = { a: 1, b: 1, c: 1, ab: 2, ac: 2, bc: 2, abc: 3 };

/** Times an element in r of the sets is counted after the first `stage` sums of the formula. */
function times(r: number, stage: number): number {
  const C = (n: number, k: number) => (k > n ? 0 : k === 0 ? 1 : k === 1 ? n : k === 2 ? (n * (n - 1)) / 2 : 1);
  let t = 0;
  for (let j = 1; j <= stage; j++) t += (j % 2 === 1 ? 1 : -1) * C(r, j);
  return t;
}

/** Rosen 8.5 and Lovász 2.3: inclusion and exclusion for three sets, stage by stage. */
export function InclusionVenn() {
  const [key, setKey] = useState("pictures");
  const [stage, setStage] = useState(1);
  const d = DATA[key];
  const R = d.regions;
  const sizeA = R.a + R.ab + R.ac + R.abc;
  const sizeB = R.b + R.ab + R.bc + R.abc;
  const sizeC = R.c + R.ac + R.bc + R.abc;
  const AB = R.ab + R.abc;
  const AC = R.ac + R.abc;
  const BC = R.bc + R.abc;
  const union = (Object.keys(R) as Region[]).reduce((s, r) => s + R[r], 0);
  const sums = [sizeA + sizeB + sizeC, -(AB + AC + BC), R.abc];
  const value = sums.slice(0, stage).reduce((s, x) => s + x, 0);
  const [nA, nB, nC] = d.names;
  const parts = [`|${nA}| + |${nB}| + |${nC}| = ${sizeA} + ${sizeB} + ${sizeC}`, `− (${AB} + ${AC} + ${BC})`, `+ ${R.abc}`];
  return (
    <Viz label="Inclusion and exclusion">
      <Controls>
        <Choice
          label="data"
          options={[
            { value: "pictures", label: "Lovász: pictures" },
            { value: "languages", label: "Rosen: languages" },
          ]}
          value={key}
          onChange={setKey}
        />
        <Stepper label="terms" value={stage} min={1} max={3} onChange={setStage} />
      </Controls>
      <svg viewBox="0 0 280 240" style={{ width: "100%", maxWidth: 420, display: "block", margin: "0 auto" }} aria-label="three overlapping sets">
        {[
          [112, 100],
          [168, 100],
          [140, 150],
        ].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r={62} fill="var(--link)" fillOpacity={0.08} stroke="var(--link)" />
        ))}
        <text x={40} y={34} fontSize={12} fill="currentColor">
          {nA}
        </text>
        <text x={240} y={34} fontSize={12} fill="currentColor" textAnchor="end">
          {nB}
        </text>
        <text x={140} y={232} fontSize={12} fill="currentColor" textAnchor="middle">
          {nC}
        </text>
        {(Object.keys(POS) as Region[]).map((r) => {
          const t = times(DEPTH[r], stage);
          return (
            <g key={r}>
              <text x={POS[r][0]} y={POS[r][1]} fontSize={12} textAnchor="middle" fill="currentColor">
                {R[r]}
              </text>
              <text x={POS[r][0]} y={POS[r][1] + 13} fontSize={10} textAnchor="middle" fill={t === 1 ? "var(--link)" : "var(--error)"}>
                {`×${t}`}
              </text>
            </g>
          );
        })}
      </svg>
      <Readout>
        {`${parts.slice(0, stage).join(" ")} = ${value}. Each region shows how many ${d.unit} are in it and how many times the terms so far count each of them. ${
          stage === 3
            ? `Every region is now counted exactly once, so the union has ${union} ${d.unit}.${d.total !== null ? ` Of the ${d.total} in the class, ${d.total - union} are in none of the sets.` : ""}`
            : stage === 1
              ? "Elements in two sets are counted twice and those in all three three times."
              : "Elements in two sets are now counted once, but those in all three have been added three times and taken away three times."
        }`}
      </Readout>
    </Viz>
  );
}
