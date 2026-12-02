"use client";

import { useState } from "react";
import { hcf } from "@/lib/viz/numbers";
import { Choice, ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";

const FLOORS: Array<[number, number]> = [
  [24, 36],
  [12, 18],
  [8, 15],
  [20, 30],
];

const SIZE = 240;

/**
 * A floor tiled with square tiles of one size, with no cutting. A tile fits
 * exactly when its side divides both the width and the depth, so it is a
 * common factor; the largest that fits is the highest common factor.
 */
export function SquareTiler() {
  const [floor, setFloor] = useState(0);
  const [side, setSide] = useState(4);
  const [w, h] = FLOORS[floor];
  const t = Math.min(side, Math.min(w, h));
  const across = Math.floor(w / t);
  const deep = Math.floor(h / t);
  const fits = w % t === 0 && h % t === 0;
  const best = hcf(w, h);
  const verdict = !fits ? "gaps" : t === best ? "largest" : "fits";
  const scale = SIZE / Math.max(w, h);
  const misses = [w, h].filter((x) => x % t !== 0);

  return (
    <Figure
      kind="square-tiler"
      title="Square tiler"
      description={
        <>
          A rectangular floor and square tiles of one size, laid from one corner with no cutting.
          When the side of the tile divides both the width and the depth of the floor, the tiles
          cover it exactly. Otherwise strips are left uncovered along the edges, shown dashed. The
          largest tile that covers exactly has the highest common factor of the width and depth as
          its side.
        </>
      }
    >
      <ControlRow>
        <Choice
          label="Floor"
          value={floor}
          options={FLOORS.map(([a, b], i) => ({ value: i, label: `${a} by ${b}` }))}
          onChange={setFloor}
        />
        <Stepper label="Tile side" value={t} min={1} max={Math.min(w, h)} onChange={setSide} />
      </ControlRow>
      <div className="mt-5 flex justify-center">
        <svg
          aria-hidden="true"
          data-testid="floor"
          data-tiles={across * deep}
          width={w * scale}
          height={h * scale}
          viewBox={`-0.5 -0.5 ${w + 1} ${h + 1}`}
          className="block h-auto max-w-full"
        >
          <rect
            x={0}
            y={0}
            width={w}
            height={h}
            className="fill-raised stroke-warning"
            strokeDasharray="4 3"
            vectorEffect="non-scaling-stroke"
          />
          {Array.from({ length: across * deep }, (_, k) => (
            <rect
              key={k}
              x={(k % across) * t}
              y={Math.floor(k / across) * t}
              width={t}
              height={t}
              className={
                verdict === "largest"
                  ? "fill-active-fill stroke-focus"
                  : "fill-canvas stroke-fg-secondary"
              }
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
      </div>
      <VizStatus verdict={verdict}>
        {fits
          ? `Tiles of side ${t} fit exactly: ${across} across and ${deep} deep, ${across * deep} tiles. ${
              t === best
                ? `No larger tile fits, so hcf(${w}, ${h}) = ${t}.`
                : `${t} is a common factor of ${w} and ${h}, but not the highest.`
            }`
          : `Tiles of side ${t} leave gaps: ${misses
              .map((x) => `${x} = ${Math.floor(x / t)} × ${t} + ${x % t}`)
              .join(", and ")}.`}
      </VizStatus>
    </Figure>
  );
}
