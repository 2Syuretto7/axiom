"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

type Op = "product" | "quotient" | "root";

/** Dummit and Foote 13.3, figures 1 and 2: products and quotients by parallel lines, square roots by a half circle. */
export function ConstructArithmetic() {
  const [op, setOp] = useState<Op>("product");
  const [a, setA] = useState(2);
  const [b, setB] = useState(1.5);
  const W = 520;
  const H = 330;
  const result = op === "product" ? a * b : op === "quotient" ? a / b : Math.sqrt(a);
  const red = "var(--error)";
  const blue = "var(--link)";
  const text = (x: number, y: number, s: string, color = "currentColor") => (
    <text x={x} y={y} fontSize={13} textAnchor="middle" fill={color}>
      {s}
    </text>
  );
  let drawing;
  if (op === "root") {
    const u = Math.min(90, 440 / (1 + a));
    const x0 = (W - u * (1 + a)) / 2;
    const y0 = 280;
    const R = (u * (1 + a)) / 2;
    const h = u * Math.sqrt(a);
    drawing = (
      <>
        <path d={`M${x0} ${y0} A${R} ${R} 0 0 1 ${x0 + 2 * R} ${y0}`} fill="none" stroke="currentColor" opacity={0.5} />
        <line x1={x0} y1={y0} x2={x0 + u} y2={y0} stroke="currentColor" strokeWidth={3} />
        <line x1={x0 + u} y1={y0} x2={x0 + 2 * R} y2={y0} stroke={blue} strokeWidth={3} />
        <line x1={x0} y1={y0} x2={x0 + u} y2={y0 - h} stroke="currentColor" opacity={0.4} />
        <line x1={x0 + 2 * R} y1={y0} x2={x0 + u} y2={y0 - h} stroke="currentColor" opacity={0.4} />
        <line x1={x0 + u} y1={y0} x2={x0 + u} y2={y0 - h} stroke={red} strokeWidth={3} />
        {text(x0 + u / 2, y0 + 20, "1")}
        {text(x0 + u + (u * a) / 2, y0 + 20, "a", blue)}
        {text(x0 + u + 18, y0 - h / 2, "√a", red)}
      </>
    );
  } else {
    // Two rays from O. On the lower: first and second lengths; on the upper: the matching lengths.
    const [l1, l2, m1] = op === "product" ? [1, a, b] : [b, a, 1];
    const m2 = (m1 * l2) / l1;
    const u = Math.min(110, 440 / Math.max(l1, l2), 420 / Math.max(m1, m2), 260 / (0.6 * Math.max(m1, m2)));
    const O = [30, 295];
    const low = (t: number) => [O[0] + t * u, O[1]];
    const up = (t: number) => [O[0] + t * u * 0.8, O[1] - t * u * 0.6];
    const seg = (p: number[], q: number[], c: string, w = 3, o = 1) => <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={c} strokeWidth={w} opacity={o} />;
    const far = Math.max(m1, m2) + 0.25;
    drawing = (
      <>
        {seg(low(0), low(Math.max(l1, l2) + 0.25), "currentColor", 1, 0.6)}
        {seg(up(0), up(far), "currentColor", 1, 0.6)}
        {seg(low(l1), up(m1), "currentColor", 2, 0.8)}
        {seg(low(l2), up(m2), blue, 2)}
        {seg(up(0), up(m2), red, 4, 0.55)}
        {text(low(l1)[0], low(l1)[1] + 18, op === "product" ? "1" : "b")}
        {text(low(l2)[0], low(l2)[1] + (Math.abs(l1 - l2) * u < 22 ? 33 : 18), "a", blue)}
        {text(up(m1)[0] - 14, up(m1)[1] - 6, op === "product" ? "b" : "1")}
        {text(up(m2)[0] - 20, up(m2)[1] - 8, op === "product" ? "ab" : "a/b", red)}
      </>
    );
  }
  return (
    <Viz label="arithmetic with ruler and compass">
      <Controls>
        <Choice<Op> label="Operation" value={op} onChange={setOp} options={[{ value: "product", label: "a times b" }, { value: "quotient", label: "a over b" }, { value: "root", label: "root of a" }]} />
      </Controls>
      <Controls>
        <Stepper label="a" value={a} min={0.5} max={4} step={0.5} onChange={setA} />
        {op !== "root" ? <Stepper label="b" value={b} min={0.5} max={3} step={0.5} onChange={setB} /> : null}
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="the construction" style={{ width: "100%", maxWidth: W, display: "block", margin: "0 auto" }}>
        {drawing}
      </svg>
      <Readout>
        {op === "root"
          ? `The height over the point where 1 meets a splits the right-angled triangle into two similar ones, so 1 : h = h : a and h = √${fmt(a)} = ${fmt(result)}.`
          : op === "product"
            ? `The blue line is parallel to the black one. Similar triangles give 1 : ${fmt(b)} = ${fmt(a)} : ab, so the red length is ab = ${fmt(result)}.`
            : `The blue line is parallel to the black one. Similar triangles give b : 1 = a : (a/b), so the red length is a/b = ${fmt(result)}.`}
      </Readout>
    </Viz>
  );
}
