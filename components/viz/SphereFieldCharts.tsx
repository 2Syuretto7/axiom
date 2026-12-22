"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { Plot, type Scale } from "./plot";

type C = [number, number];
const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const inv = (a: C): C => {
  const d = a[0] * a[0] + a[1] * a[1];
  return [a[0] / d, -a[1] / d];
};

type Field = { name: string; f: (u: C) => C; zerosU: C[]; zerosV: C[]; text: string };

const FIELDS: Record<string, Field> = {
  parallel: { name: "Parallel in the first chart", f: () => [1, 0], zerosU: [], zerosV: [[0, 0]], text: "The field is constant in the first chart, so it has no zeros there; in the second chart its integral curves become circles through the pole, and the pole is a zero of index 2." },
  rotation: { name: "Rotation", f: (u) => mul([0, 1], u), zerosU: [[0, 0]], zerosV: [[0, 0]], text: "Rotation of the sphere about its axis: a centre at each pole, each of index 1." },
  saddle: { name: "A saddle", f: (u) => [u[0], -u[1]], zerosU: [[0, 0]], zerosV: [[0, 0]], text: "A saddle of index −1 at one pole forces a zero of index 3 at the other." },
  sources: { name: "Source and sink", f: (u) => [u[0] * u[0] - u[1] * u[1] - 0.25, 2 * u[0] * u[1]], zerosU: [[0.5, 0], [-0.5, 0]], zerosV: [], text: "Two zeros of index 1, a source and a sink, and no zero at the pole." },
};

/** The field in the second chart v = 1/u: if u′ = f(u), then v′ = −v² f(1/v). */
function g(F: Field, v: C): C {
  const w = F.f(inv(v));
  const m = mul(mul(v, v), w);
  return [-m[0], -m[1]];
}

/** Number of turns of a field round a small circle about c. */
function index(field: (p: C) => C, c: C): number {
  let total = 0;
  let prev = NaN;
  for (let i = 0; i <= 400; i++) {
    const t = (2 * Math.PI * i) / 400;
    const w = field([c[0] + 0.05 * Math.cos(t), c[1] + 0.05 * Math.sin(t)]);
    const a = Math.atan2(w[1], w[0]);
    if (!Number.isNaN(prev)) {
      let d = a - prev;
      while (d > Math.PI) d -= 2 * Math.PI;
      while (d < -Math.PI) d += 2 * Math.PI;
      total += d;
    }
    prev = a;
  }
  return Math.round(total / (2 * Math.PI));
}

function arrows(field: (p: C) => C, s: Scale, key: string) {
  const out = [];
  for (let i = -6; i <= 6; i++)
    for (let j = -6; j <= 6; j++) {
      const p: C = [i / 3, j / 3];
      if (Math.hypot(p[0], p[1]) < 1e-9 && key === "v") continue;
      const w = field(p);
      const n = Math.hypot(w[0], w[1]);
      if (n < 1e-9) continue;
      const dx = (0.13 * w[0]) / n;
      const dy = (0.13 * w[1]) / n;
      out.push(<line key={`${key}${i},${j}`} x1={s.x(p[0] - dx)} y1={s.y(p[1] - dy)} x2={s.x(p[0] + dx)} y2={s.y(p[1] + dy)} stroke="var(--link)" strokeWidth={1.2} />);
      out.push(<circle key={`${key}h${i},${j}`} cx={s.x(p[0] + dx)} cy={s.y(p[1] + dy)} r={1.6} fill="var(--link)" />);
    }
  return out;
}

function zeros(list: C[], idx: number[], s: Scale, key: string) {
  return list.map((z, i) => (
    <g key={`${key}z${i}`}>
      <circle cx={s.x(z[0])} cy={s.y(z[1])} r={4} fill="var(--error)" />
      <text x={s.x(z[0]) + 7} y={s.y(z[1]) - 7} fontSize={12} fill="var(--error)">
        {idx[i]}
      </text>
    </g>
  ));
}

function equator(s: Scale) {
  return <circle cx={s.x(0)} cy={s.y(0)} r={s.x(1) - s.x(0)} fill="none" stroke="var(--ink)" strokeDasharray="4 3" strokeWidth={0.8} />;
}

/** Arnold section 36.6: a vector field on the sphere seen in the two charts of stereographic projection, u from the north pole and v = 1/u from the south pole (as complex coordinates). A field u′ = f(u) becomes v′ = −v² f(1/v). The zeros are marked with their indices, which always add up to 2, the Euler characteristic of the sphere; a field that is parallel in one chart has a zero of index 2 at the pole. */
export function SphereFieldCharts({ field = "rotation" }: Record<string, string>) {
  const [k, setK] = useState(field in FIELDS ? field : "rotation");
  const F = FIELDS[k];
  const iu = F.zerosU.map((z) => index(F.f, z));
  const iv = F.zerosV.map((z) => index((v) => g(F, v), z));
  const all = [...iu, ...iv];
  const sum = all.reduce((a, b) => a + b, 0);
  return (
    <Viz label="A vector field on the sphere in two charts">
      <Controls>
        <Choice label="Field" value={k} options={Object.entries(FIELDS).map(([value, f]) => ({ value, label: f.name }))} onChange={setK} />
      </Controls>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <Plot xmin={-2.2} xmax={2.2} ymin={-2.2} ymax={2.2} width={300} height={300} label="The field in the chart u, stereographic projection from the north pole.">
          {(s) => (
            <g>
              {equator(s)}
              {arrows(F.f, s, "u")}
              {zeros(F.zerosU, iu, s, "u")}
            </g>
          )}
        </Plot>
        <Plot xmin={-2.2} xmax={2.2} ymin={-2.2} ymax={2.2} width={300} height={300} label="The same field in the chart v = 1/u, projection from the south pole.">
          {(s) => (
            <g>
              {equator(s)}
              {arrows((v) => g(F, v), s, "v")}
              {zeros(F.zerosV, iv, s, "v")}
            </g>
          )}
        </Plot>
      </div>
      <Readout>
        Left: the chart u (the south pole at the centre). Right: the chart v = 1/u (the north pole at the centre). The dashed circle is the equator, seen in both. {F.text} Indices: {all.join(" + ")} = {sum}.
      </Readout>
    </Viz>
  );
}
