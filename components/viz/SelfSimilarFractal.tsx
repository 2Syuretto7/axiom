"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

type K = "cantor" | "koch" | "sierpinski";

/** Strogatz sections 11.2 and 11.3: three self-similar fractals built by repeating one replacement rule. A fractal made of m copies of itself, each scaled down by a factor r, has similarity dimension d = log m / log r: log 2 / log 3 ≈ 0.631 for the Cantor set, log 4 / log 3 ≈ 1.262 for the von Koch curve, log 3 / log 2 ≈ 1.585 for the Sierpinski triangle. */
export function SelfSimilarFractal({ shape = "koch" }: Record<string, string>) {
  const [k, setK] = useState<K>(["cantor", "koch", "sierpinski"].includes(shape) ? (shape as K) : "koch");
  const [n, setN] = useState(3);
  const W = 460;
  const H = k === "cantor" ? 160 : 420;
  let body: React.ReactNode;
  let m = 2;
  let r = 3;
  let measure = "";
  if (k === "cantor") {
    let ivs: [number, number][] = [[0, 1]];
    const rows: [number, number][][] = [ivs];
    for (let i = 0; i < n; i++) {
      ivs = ivs.flatMap(([a, b]) => {
        const t = (b - a) / 3;
        return [
          [a, a + t],
          [b - t, b],
        ] as [number, number][];
      });
      rows.push(ivs);
    }
    body = rows.map((row, j) => row.map(([a, b], i) => <rect key={`${j}-${i}`} x={20 + a * (W - 40)} y={14 + j * 22} width={Math.max(0.5, (b - a) * (W - 40))} height={10} fill={j === n ? "var(--link)" : "currentColor"} opacity={j === n ? 1 : 0.4} />));
    measure = `Stage ${n} has ${2 ** n} intervals of length 3^−${n}, total length (2/3)^${n} = ${fmt((2 / 3) ** n, 4)}.`;
  } else if (k === "koch") {
    m = 4;
    let pts: [number, number][] = [
      [0, 0],
      [1, 0],
    ];
    for (let i = 0; i < n; i++) {
      const next: [number, number][] = [pts[0]];
      for (let j = 0; j < pts.length - 1; j++) {
        const [x1, y1] = pts[j];
        const [x2, y2] = pts[j + 1];
        const dx = (x2 - x1) / 3;
        const dy = (y2 - y1) / 3;
        const a: [number, number] = [x1 + dx, y1 + dy];
        const b: [number, number] = [x1 + 2 * dx, y1 + 2 * dy];
        const c: [number, number] = [a[0] + dx / 2 - (Math.sqrt(3) / 2) * dy, a[1] + dy / 2 + (Math.sqrt(3) / 2) * dx];
        next.push(a, c, b, [x2, y2]);
      }
      pts = next;
    }
    body = <polyline points={pts.map(([x, y]) => `${(20 + x * (W - 40)).toFixed(1)},${(300 - y * (W - 40)).toFixed(1)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.2} />;
    measure = `Stage ${n} has ${4 ** n} segments of length 3^−${n}, total length (4/3)^${n} = ${fmt((4 / 3) ** n, 3)}, which grows without bound.`;
  } else {
    m = 3;
    r = 2;
    let tris: [number, number][][] = [
      [
        [0, 0],
        [1, 0],
        [0.5, Math.sqrt(3) / 2],
      ],
    ];
    for (let i = 0; i < n; i++) {
      tris = tris.flatMap(([a, b, c]) => {
        const mid = (p: [number, number], q: [number, number]): [number, number] => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        const ab = mid(a, b);
        const bc = mid(b, c);
        const ca = mid(c, a);
        return [
          [a, ab, ca],
          [ab, b, bc],
          [ca, bc, c],
        ];
      });
    }
    body = tris.map((t, i) => <polygon key={i} points={t.map(([x, y]) => `${(20 + x * (W - 40)).toFixed(1)},${(400 - y * (W - 40)).toFixed(1)}`).join(" ")} fill="var(--link)" />);
    measure = `Stage ${n} has ${3 ** n} triangles of side 2^−${n}, total area (3/4)^${n} = ${fmt((3 / 4) ** n, 4)} of the original.`;
  }
  const d = Math.log(m) / Math.log(r);
  const names: Record<K, string> = { cantor: "Cantor set", koch: "von Koch curve", sierpinski: "Sierpinski triangle" };
  return (
    <Viz label="Self-similar fractals">
      <Controls>
        <Choice
          label="fractal"
          options={[
            { value: "cantor", label: "Cantor set" },
            { value: "koch", label: "von Koch curve" },
            { value: "sierpinski", label: "Sierpinski triangle" },
          ]}
          value={k}
          onChange={setK}
        />
        <Stepper label="stage n" value={n} min={0} max={k === "cantor" ? 6 : 5} onChange={setN} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Stage ${n} of the construction of the ${names[k]}.`} style={{ width: "100%", maxWidth: W }}>
        {body}
      </svg>
      <Readout>
        The {names[k]} consists of {m} copies of itself, each scaled down by a factor of {r}. {measure} Its similarity dimension is log {m} / log {r} = {fmt(d, 3)}.
      </Readout>
    </Viz>
  );
}
