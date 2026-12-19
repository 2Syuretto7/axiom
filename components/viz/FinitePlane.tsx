"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type World = { name: string; pts: [number, number][]; labels: string[]; lines: number[][]; draw: (hot: number[] | null) => React.ReactNode };

const A: [number, number] = [150, 22];
const B: [number, number] = [30, 230];
const C: [number, number] = [270, 230];
const mid = (p: [number, number], q: [number, number]): [number, number] => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const G: [number, number] = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
const FANO_PTS: [number, number][] = [A, B, C, mid(A, B), mid(B, C), mid(C, A), G];
const FANO_LINES = [
  [0, 3, 1],
  [1, 4, 2],
  [2, 5, 0],
  [0, 6, 4],
  [1, 6, 5],
  [2, 6, 3],
  [3, 4, 5],
];

const segStyle = (on: boolean) => ({ stroke: on ? "var(--link)" : "currentColor", strokeWidth: on ? 3 : 1.2, strokeOpacity: on ? 1 : 0.45, fill: "none" });

const same = (a: number[], b: number[] | null) => !!b && a.length === b.length && a.every((x) => b.includes(x));

const fano: World = {
  name: "Fano plane",
  pts: FANO_PTS,
  labels: ["1", "2", "3", "4", "5", "6", "7"],
  lines: FANO_LINES,
  draw: (hot) => {
    const r = Math.hypot(FANO_PTS[3][0] - G[0], FANO_PTS[3][1] - G[1]);
    return (
      <g>
        {FANO_LINES.slice(0, 6).map((l, i) => {
          const ends = [l[0], l[2]];
          return <line key={i} x1={FANO_PTS[ends[0]][0]} y1={FANO_PTS[ends[0]][1]} x2={FANO_PTS[ends[1]][0]} y2={FANO_PTS[ends[1]][1]} {...segStyle(same(l, hot))} />;
        })}
        <circle cx={G[0]} cy={G[1]} r={r} {...segStyle(same(FANO_LINES[6], hot))} />
      </g>
    );
  },
};

function tictactoe(extended: boolean): World {
  const pts: [number, number][] = [];
  const labels: string[] = [];
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) {
      pts.push([50 + 70 * j, 50 + 70 * i]);
      labels.push(`${3 * i + j + 1}`);
    }
  const classes: number[][][] = [[], [], [], []];
  for (let c = 0; c < 3; c++) {
    classes[0].push([0, 1, 2].map((j) => 3 * c + j));
    classes[1].push([0, 1, 2].map((i) => 3 * i + c));
    classes[2].push([0, 1, 2].map((i) => 3 * i + ((i + c) % 3)));
    classes[3].push([0, 1, 2].map((i) => 3 * i + ((c - i + 3) % 3)));
  }
  let lines = classes.flat();
  if (extended) {
    for (let k = 0; k < 4; k++) {
      pts.push([275, 40 + 52 * k]);
      labels.push(["h", "v", "d", "e"][k]);
    }
    lines = classes.flatMap((cl, k) => cl.map((l) => [...l, 9 + k]));
    lines.push([9, 10, 11, 12]);
  }
  return {
    name: extended ? "Tictactoe plane with points at infinity" : "Tictactoe plane",
    pts,
    labels,
    lines,
    draw: (hot) => (
      <g>
        {[0, 1, 2].map((c) => (
          <g key={c}>
            <line x1={50} y1={50 + 70 * c} x2={190} y2={50 + 70 * c} {...segStyle(false)} />
            <line x1={50 + 70 * c} y1={50} x2={50 + 70 * c} y2={190} {...segStyle(false)} />
          </g>
        ))}
        {extended ? <line x1={275} y1={40} x2={275} y2={196} strokeDasharray="4 4" {...segStyle(same([9, 10, 11, 12], hot))} /> : null}
      </g>
    ),
  };
}

const WORLDS: Record<string, World> = { fano, ttt: tictactoe(false), tttx: tictactoe(true) };

/** Lovász 14.1: tiny worlds of points and lines. Pick two points to see the line through them, or two lines to see where they meet. */
export function FinitePlane() {
  const [key, setKey] = useState("fano");
  const [mode, setMode] = useState("join");
  const [sel, setSel] = useState<number[]>([]);
  const [l1, setL1] = useState(0);
  const [l2, setL2] = useState(1);
  const w = WORLDS[key];
  const nl = w.lines.length;
  const a = Math.min(l1, nl - 1);
  const b = Math.min(l2, nl - 1);
  let hotLine: number[] | null = null;
  let hotPts: number[] = [];
  let text = "";
  if (mode === "join") {
    if (sel.length === 2) {
      hotLine = w.lines.find((l) => l.includes(sel[0]) && l.includes(sel[1])) ?? null;
      hotPts = hotLine ?? [];
      text = hotLine ? `Points ${w.labels[sel[0]]} and ${w.labels[sel[1]]} lie on exactly one line: {${hotLine.map((p) => w.labels[p]).join(", ")}}.` : "";
    } else {
      hotPts = sel;
      text = "Click two points.";
    }
  } else {
    const common = w.lines[a].filter((p) => w.lines[b].includes(p));
    hotPts = [...w.lines[a], ...w.lines[b]];
    text =
      a === b
        ? "Choose two different lines."
        : `Line {${w.lines[a].map((p) => w.labels[p]).join(", ")}} and line {${w.lines[b].map((p) => w.labels[p]).join(", ")}} ` +
          (common.length ? `meet in exactly one point, ${w.labels[common[0]]}.` : "do not meet: they are parallel.");
  }
  const click = (p: number) => {
    if (mode !== "join") return;
    setSel(sel.length >= 2 ? [p] : sel.includes(p) ? sel.filter((x) => x !== p) : [...sel, p]);
  };
  return (
    <Viz label="Small exotic worlds">
      <Controls>
        <Choice
          label="world"
          options={Object.entries(WORLDS).map(([value, x]) => ({ value, label: x.name }))}
          value={key}
          onChange={(v) => {
            setKey(v);
            setSel([]);
          }}
        />
        <Choice
          label="question"
          options={[
            { value: "join", label: "line through two points" },
            { value: "meet", label: "meeting of two lines" },
          ]}
          value={mode}
          onChange={setMode}
        />
        {mode === "meet" ? (
          <>
            <Stepper label="first line" value={a + 1} min={1} max={nl} onChange={(v) => setL1(v - 1)} />
            <Stepper label="second line" value={b + 1} min={1} max={nl} onChange={(v) => setL2(v - 1)} />
          </>
        ) : null}
      </Controls>
      <svg viewBox="0 0 300 250" style={{ width: "100%", maxWidth: 420, display: "block", margin: "0 auto" }} role="img" aria-label="points and lines of a finite geometry">
        {w.draw(hotLine)}
        {w.pts.map(([x, y], p) => {
          const hot = hotPts.includes(p);
          const both = mode === "meet" && w.lines[a].includes(p) && w.lines[b].includes(p) && a !== b;
          return (
            <g key={p} onClick={() => click(p)} style={{ cursor: mode === "join" ? "pointer" : undefined }}>
              <circle cx={x} cy={y} r={13} fill={both ? "var(--error)" : hot ? "var(--link)" : "var(--canvas)"} stroke="currentColor" strokeWidth={sel.includes(p) ? 3 : 1.5} />
              <text x={x} y={y + 4} fontSize={11} textAnchor="middle" fill={hot || both ? "var(--canvas)" : "currentColor"}>
                {w.labels[p]}
              </text>
            </g>
          );
        })}
      </svg>
      <Readout>
        {w.pts.length} points, {nl} lines, {w.lines[0].length} points on each line. {text}
      </Readout>
    </Viz>
  );
}
