"use client";

import { useId, useState } from "react";
import type { Term } from "@/lib/assess/logic/categorical";
import { VENN, regionPoint } from "@/lib/viz/venn";
import {
  SET_NAMES,
  SHADINGS,
  VENN_REGIONS,
  inRegion,
  listed,
  sameShading,
  shade,
  vennRegionName,
  type SetName,
} from "@/lib/viz/sets";
import { Choice, VizStatus } from "./controls";
import { Figure } from "./figure";

/** The circles of the syllogism diagram, used here for A, B and C. */
const PLACE: Record<SetName, Term> = { A: "S", B: "P", C: "M" };

/**
 * Three overlapping sets and a formula chosen from a list. The regions whose
 * members belong to the set the formula names are shaded, and the list under
 * the picture says which of the eight regions they are. Formulas that shade
 * the same regions name the same set.
 */
export function VennShader() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [key, setKey] = useState(SHADINGS[0].key);
  const formula = SHADINGS.find((s) => s.key === key)!;
  const shaded = shade(formula);
  const twins = sameShading(formula);

  const status = `${formula.label} shades ${shaded.length} of the 8 regions.${
    twins.length
      ? ` ${listed(twins.map((t) => t.label))} ${twins.length === 1 ? "shades" : "shade"} exactly the same regions, so ${twins.length === 1 ? "it names" : "they name"} the same set.`
      : ""
  }`;

  const clip = (s: SetName) => `${uid}-in-${s}`;
  const mask = (r: number) => `${uid}-out-${r}`;
  const centre = (s: SetName) => VENN.centres[PLACE[s]];

  return (
    <Figure
      kind="venn-shader"
      title="Shading a formula"
      description={
        <>
          Three overlapping circles for the sets A, B and C, which cut the picture into eight
          regions, one for each way of being in or out of each set. A formula is chosen from a list,
          and the regions whose members belong to the set it names are shaded. The list under the
          picture says whether each region is shaded. Two formulas that shade the same regions name
          the same set.
        </>
      }
    >
      <Choice
        label="Formula"
        options={SHADINGS.map((s) => ({ value: s.key, label: s.label }))}
        value={key}
        onChange={setKey}
      />
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${VENN.width} ${VENN.height}`}
        className="mx-auto mt-4 block w-full max-w-sm"
      >
        <defs>
          {SET_NAMES.map((s) => (
            <clipPath key={s} id={clip(s)}>
              <circle cx={centre(s)[0]} cy={centre(s)[1]} r={VENN.r} />
            </clipPath>
          ))}
          {VENN_REGIONS.map((r) => (
            <mask key={r} id={mask(r)}>
              <rect width={VENN.width} height={VENN.height} fill="white" />
              {SET_NAMES.filter((s) => !inRegion(r, s)).map((s) => (
                <circle key={s} cx={centre(s)[0]} cy={centre(s)[1]} r={VENN.r} fill="black" />
              ))}
            </mask>
          ))}
        </defs>
        <rect
          x={1}
          y={1}
          width={VENN.width - 2}
          height={VENN.height - 2}
          className="fill-none stroke-line"
          strokeWidth={1}
        />
        {shaded.map((r) => {
          const ins = SET_NAMES.filter((s) => inRegion(r, s));
          const rect = (
            <rect
              width={VENN.width}
              height={VENN.height}
              mask={`url(#${mask(r)})`}
              className="fill-focus"
              opacity={0.35}
            />
          );
          return (
            <g key={r}>
              {ins.reduceRight(
                (inner, s) => (
                  <g clipPath={`url(#${clip(s)})`}>{inner}</g>
                ),
                rect,
              )}
            </g>
          );
        })}
        {SET_NAMES.map((s) => (
          <circle
            key={s}
            cx={centre(s)[0]}
            cy={centre(s)[1]}
            r={VENN.r}
            className="fill-none stroke-fg-secondary"
            strokeWidth={1.5}
          />
        ))}
        {VENN_REGIONS.filter((r) => r !== 0).map((r) => {
          const [x, y] = regionPoint(r);
          return shaded.includes(r) ? (
            <circle key={r} cx={x} cy={y} r={3} className="fill-fg" />
          ) : null;
        })}
        <text x={20} y={30} className="fill-fg font-mono text-small">
          A
        </text>
        <text x={232} y={30} className="fill-fg font-mono text-small">
          B
        </text>
        <text x={126} y={244} className="fill-fg font-mono text-small">
          C
        </text>
      </svg>
      <ul
        className="mt-4 grid grid-cols-1 gap-x-4 gap-y-1 text-small sm:grid-cols-2"
        aria-label="The eight regions"
        data-testid="regions"
        data-shaded={shaded.length}
      >
        {VENN_REGIONS.map((r) => {
          const on = shaded.includes(r);
          return (
            <li
              key={r}
              data-region={r}
              data-state={on ? "shaded" : "clear"}
              className="text-fg-secondary"
            >
              <span className="text-fg">{vennRegionName(r)}</span>: {on ? "shaded" : "not shaded"}
            </li>
          );
        })}
      </ul>
      <VizStatus verdict={formula.key}>{status}</VizStatus>
    </Figure>
  );
}
