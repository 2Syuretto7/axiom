"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";
import { levelSegments, segPath, type F2 } from "./surface";

type Key = "a" | "b" | "c" | "d" | "e";
type PathKind = "line" | "yaxis" | "para" | "sidepara";

const FNS: Record<Key, { name: string; f: F2 }> = {
  a: { name: "2xy/(3x² + y²)", f: (x, y) => (2 * x * y) / (3 * x * x + y * y) },
  b: { name: "4xy²/(x² + 3y⁴)", f: (x, y) => (4 * x * y * y) / (x * x + 3 * y ** 4) },
  c: { name: "x²y/(x² + y²)", f: (x, y) => (x * x * y) / (x * x + y * y) },
  d: { name: "(xy + y³)/(x² + y²)", f: (x, y) => (x * y + y ** 3) / (x * x + y * y) },
  e: { name: "x²y/(x⁴ + y²)", f: (x, y) => (x * x * y) / (x ** 4 + y * y) },
};

const PATHS: Record<PathKind, string> = {
  line: "line y = kx",
  yaxis: "the y-axis",
  para: "parabola y = kx²",
  sidepara: "parabola x = ky²",
};

function along(kind: PathKind, k: number, t: number): [number, number] {
  switch (kind) {
    case "line": return [t, k * t];
    case "yaxis": return [0, t];
    case "para": return [t, k * t * t];
    case "sidepara": return [k * t * t, t];
  }
}

/** Approach the origin along different paths, and test the limit with a shrinking disc. */
export function PathLimit() {
  const [key, setKey] = useState<Key>("a");
  const [kind, setKind] = useState<PathKind>("line");
  const [k, setK] = useState(1);
  const [j, setJ] = useState(1);
  const { f, name } = FNS[key];
  const delta = 2 ** -j;
  const R = 1;
  const g = (t: number) => {
    const [x, y] = along(kind, k, t);
    return f(x, y);
  };
  const limitAlong = g(1e-5);
  let lo = Infinity;
  let hi = -Infinity;
  for (let i = 1; i <= 30; i++)
    for (let m = 0; m < 72; m++) {
      const r = (delta * i) / 30;
      const th = (m * Math.PI) / 36;
      const v = f(r * Math.cos(th), r * Math.sin(th));
      if (Number.isFinite(v)) {
        lo = Math.min(lo, v);
        hi = Math.max(hi, v);
      }
    }
  const levels = [-0.9, -0.6, -0.3, -0.1, 0.1, 0.3, 0.6, 0.9];
  const pathPts: [number, number][] = [];
  for (let i = -100; i <= 100; i++) pathPts.push(along(kind, k, (i / 100) * 1.2));
  return (
    <Viz label="Limits along paths">
      <Controls>
        <Choice label="f(x, y)" value={key} onChange={(v) => setKey(v as Key)} options={(Object.keys(FNS) as Key[]).map((q) => ({ value: q, label: FNS[q].name }))} />
        <Choice label="path" value={kind} onChange={(v) => setKind(v as PathKind)} options={(Object.keys(PATHS) as PathKind[]).map((q) => ({ value: q, label: PATHS[q] }))} />
        <Stepper label="k" value={k} min={-3} max={3} step={0.5} onChange={setK} />
        <Stepper label="disc radius δ" value={j} min={1} max={8} onChange={setJ} format={(n) => `2^−${n}`} />
      </Controls>
      <p className="mono-line">
        f = {name}; along the {kind === "yaxis" ? PATHS[kind] : PATHS[kind].replace("k", fmt(k))}, f approaches <span className="hot">{fmt(limitAlong, 4)}</span>
      </p>
      <Plot xmin={-R} xmax={R} ymin={-R} ymax={R} width={360} height={360} label={`Contour map of ${name} near the origin, with the chosen path and a disc of radius ${fmt(delta, 4)}.`}>
        {(s) => (
          <>
            {levels.map((L) => (
              <path key={L} d={segPath(levelSegments(f, -R, R, -R, R, L, 100), s)} stroke={L > 0 ? "var(--link)" : "var(--warning, orange)"} strokeWidth={1} opacity={0.6} fill="none" />
            ))}
            <circle cx={s.x(0)} cy={s.y(0)} r={Math.abs(s.x(delta) - s.x(0))} fill="var(--success)" fillOpacity={0.12} stroke="var(--success)" />
            <path d={pathPts.map(([x, y], i) => `${i ? "L" : "M"}${s.x(x).toFixed(1)},${s.y(y).toFixed(1)}`).join("")} stroke="var(--error)" strokeWidth={2.2} fill="none" />
          </>
        )}
      </Plot>
      <Plot xmin={-1} xmax={1} ymin={-1.5} ymax={1.5} width={360} height={220} label="The value of f along the path, plotted against the path parameter t.">
        {(s) => <path d={curve(g, -1, 1, s, 400)} stroke="var(--error)" strokeWidth={2} fill="none" />}
      </Plot>
      <p className="mono-line">
        values of f in the disc of radius {fmt(delta, 4)} run from {fmt(lo, 3)} to {fmt(hi, 3)}: a spread of <span className="hot">{fmt(hi - lo, 3)}</span>
      </p>
      <Readout>{`Top: the contour map of f near the origin (blue levels positive, orange negative), the path in red and a green disc of radius δ. Bottom: f along the path, against the parameter t (for the line, t = x). If two paths give different values, the limit does not exist. But agreement along every line is not enough: for 4xy²/(x² + 3y⁴), every line gives 0 while the parabola x = y² gives 1. The real test is the spread of values in the disc: the limit exists exactly when that spread shrinks to 0 as δ does. Only x²y/(x² + y²) passes.`}</Readout>
    </Viz>
  );
}
