"use client";

import { useId, useState } from "react";
import {
  REGIONS,
  draw,
  isUniversal,
  premisesOf,
  regionName,
  regionsOf,
  sentence,
  syllogism,
  vennVerdict,
  type Figure as FigureNumber,
  type Mood,
  type Region,
  type Term,
} from "@/lib/assess/logic/categorical";
import { VENN, linePoint, regionPoint } from "@/lib/viz/venn";
import { Choice, Control, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";

const PRESETS: Array<{ key: string; label: string; mood: Mood; figure: FigureNumber }> = [
  { key: "barbara", label: "Barbara", mood: ["A", "A", "A"], figure: 1 },
  { key: "celarent", label: "Celarent", mood: ["E", "A", "E"], figure: 1 },
  { key: "darii", label: "Darii", mood: ["A", "I", "I"], figure: 1 },
  { key: "disamis", label: "Disamis", mood: ["I", "A", "I"], figure: 3 },
  { key: "baroco", label: "Baroco", mood: ["A", "O", "O"], figure: 2 },
  { key: "aaa-2", label: "AAA-2", mood: ["A", "A", "A"], figure: 2 },
  { key: "aee-1", label: "AEE-1", mood: ["A", "E", "E"], figure: 1 },
  { key: "iai-1", label: "IAI-1", mood: ["I", "A", "I"], figure: 1 },
  { key: "aai-1", label: "AAI-1", mood: ["A", "A", "I"], figure: 1 },
];

const NAMES: Record<Term, string> = { S: "S", P: "P", M: "M" };
const TERMS: Term[] = ["S", "P", "M"];

const VERDICTS = {
  valid: "The conclusion is already in the drawing of the premises, so the syllogism is valid.",
  open: "A region the conclusion needs shaded is still open: room for a counterexample, so the syllogism is invalid.",
  "on-line":
    "The only cross near the region the conclusion needs is on a line, so it may be on the wrong side: the syllogism is invalid.",
  "no-cross":
    "No cross is in the region the conclusion needs, and nothing says anything is there: the syllogism is invalid.",
};

function CrossMark({ at }: { at: [number, number] }) {
  const [x, y] = at;
  const d = 6;
  return (
    <g className="stroke-fg" strokeWidth={2.5} strokeLinecap="square">
      <line x1={x - d} y1={y - d} x2={x + d} y2={y + d} />
      <line x1={x - d} y1={y + d} x2={x + d} y2={y - d} />
    </g>
  );
}

/**
 * The Venn test of a syllogism, one step at a time: three circles, the
 * universal premise shaded first, then the particular one as a cross in a
 * region or on a line, and last the conclusion checked against the drawing.
 */
export function VennTester() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [key, setKey] = useState(PRESETS[0].key);
  const [step, setStep] = useState(0);
  const preset = PRESETS.find((p) => p.key === key)!;
  const s = syllogism(preset.mood, preset.figure);
  const premises = premisesOf(s);
  const drawing = draw(premises, Math.min(step, 2));
  const checked = step === 3;
  const verdict = vennVerdict(draw(premises), s.conclusion);
  const need = regionsOf(s.conclusion);

  const choose = (k: string) => {
    setKey(k);
    setStep(0);
  };

  const stateOf = (r: Region) => {
    if (drawing.shaded.includes(r)) return "shaded";
    if (drawing.crosses.some((c) => c.length === 1 && c[0] === r)) return "cross";
    if (drawing.crosses.some((c) => c.length === 2 && c.includes(r))) return "cross on a line";
    return "open";
  };

  const status = (() => {
    if (step === 0)
      return `${sentence(s.major, NAMES)}. ${sentence(s.minor, NAMES)}. So ${sentence(s.conclusion, NAMES).replace(/^./, (c) => c.toLowerCase())}. Draw the premises one at a time, universals first.`;
    if (checked) return VERDICTS[verdict];
    const p = drawing.order[step - 1];
    if (isUniversal(p.form))
      return `"${sentence(p, NAMES)}" is universal: shade the ${p.form === "A" ? `part of ${p.subject} outside ${p.predicate}` : `overlap of ${p.subject} and ${p.predicate}`}, both halves.`;
    const c = drawing.crosses.at(-1)!;
    return c.length === 1
      ? `"${sentence(p, NAMES)}" is particular. One half of its region is shaded, so the cross goes in the other half: ${regionName(c[0])}.`
      : `"${sentence(p, NAMES)}" is particular. Both halves of its region are open, so the cross goes on the line between them.`;
  })();

  const clip = (t: Term) => `${uid}-in-${t}`;
  const mask = (r: Region) => `${uid}-out-${r}`;

  return (
    <Figure
      kind="venn-tester"
      title="Venn diagram test"
      description={
        <>
          Three overlapping circles for S, P and M, and a syllogism chosen from a short list. Each
          press of Next draws one premise, universals first, then checks the conclusion. A shaded
          region is empty; a cross marks something there, and a cross on a line may be on either
          side. The list under the picture gives the state of each of the eight regions.
        </>
      }
    >
      <Choice
        label="Syllogism"
        options={PRESETS.map((p) => ({ value: p.key, label: p.label }))}
        value={key}
        onChange={choose}
      />
      <ControlRow>
        <Control disabled={step >= 3} onClick={() => setStep((x) => x + 1)}>
          {step < 2 ? "Draw the next premise" : "Check the conclusion"}
        </Control>
        <Control disabled={step === 0} onClick={() => setStep(0)}>
          Start again
        </Control>
      </ControlRow>
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${VENN.width} ${VENN.height}`}
        className="mx-auto mt-4 block w-full max-w-sm"
      >
        <defs>
          {TERMS.map((t) => (
            <clipPath key={t} id={clip(t)}>
              <circle cx={VENN.centres[t][0]} cy={VENN.centres[t][1]} r={VENN.r} />
            </clipPath>
          ))}
          {REGIONS.map((r) => (
            <mask key={r} id={mask(r)}>
              <rect width={VENN.width} height={VENN.height} fill="white" />
              {TERMS.filter((t) => (r & { S: 4, P: 2, M: 1 }[t]) === 0).map((t) => (
                <circle
                  key={t}
                  cx={VENN.centres[t][0]}
                  cy={VENN.centres[t][1]}
                  r={VENN.r}
                  fill="black"
                />
              ))}
            </mask>
          ))}
        </defs>
        {drawing.shaded.map((r) => {
          const ins = TERMS.filter((t) => (r & { S: 4, P: 2, M: 1 }[t]) !== 0);
          const rect = (
            <rect
              width={VENN.width}
              height={VENN.height}
              mask={`url(#${mask(r)})`}
              className="fill-fg-faint"
              opacity={0.45}
            />
          );
          return (
            <g key={r} data-shaded={r}>
              {ins.reduceRight(
                (inner, t) => (
                  <g clipPath={`url(#${clip(t)})`}>{inner}</g>
                ),
                rect,
              )}
            </g>
          );
        })}
        {checked &&
          need.map((r) => {
            const [x, y] = regionPoint(r);
            return (
              <circle
                key={`need-${r}`}
                cx={x}
                cy={y}
                r={13}
                className="fill-none stroke-focus"
                strokeWidth={2}
                strokeDasharray="3 3"
              />
            );
          })}
        {TERMS.map((t) => (
          <circle
            key={t}
            cx={VENN.centres[t][0]}
            cy={VENN.centres[t][1]}
            r={VENN.r}
            className="fill-none stroke-fg-secondary"
            strokeWidth={1.5}
          />
        ))}
        {drawing.crosses.map((c, i) =>
          c.length === 1 ? (
            <CrossMark key={i} at={regionPoint(c[0])} />
          ) : c.length === 2 ? (
            <CrossMark key={i} at={linePoint(c[0], c[1])} />
          ) : null,
        )}
        <text x={20} y={30} className="fill-fg font-mono text-small">
          S
        </text>
        <text x={232} y={30} className="fill-fg font-mono text-small">
          P
        </text>
        <text x={126} y={244} className="fill-fg font-mono text-small">
          M
        </text>
      </svg>
      <ul
        className="mt-4 grid grid-cols-1 gap-x-4 gap-y-1 text-small sm:grid-cols-2"
        aria-label="The eight regions"
        data-testid="regions"
        data-shaded={drawing.shaded.length}
        data-crosses={drawing.crosses.length}
      >
        {REGIONS.map((r) => {
          const state = stateOf(r);
          return (
            <li key={r} data-region={r} data-state={state} className="text-fg-secondary">
              <span className="text-fg">{regionName(r)}</span>: {state}
              {checked && need.includes(r) ? ", needed by the conclusion" : ""}
            </li>
          );
        })}
      </ul>
      <VizStatus verdict={checked ? verdict : `step-${step}`}>{status}</VizStatus>
    </Figure>
  );
}
