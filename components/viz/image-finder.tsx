"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import {
  IMAGE_CODOMAIN,
  IMAGE_DOMAIN,
  imageOf,
  preimageOf,
  roster,
  signed,
} from "@/lib/viz/functions";
import { Choice, VizStatus } from "./controls";
import { Figure } from "./figure";

type Mode = "image" | "preimage";

const cell = "inline-flex h-10 w-10 items-center justify-center border font-mono text-small";

/**
 * The function x ↦ x² from {−3, ..., 3} to {0, ..., 9}. Choose some inputs
 * to see their image, or some outputs to see their preimage, which every
 * function has, even one with no inverse.
 */
export function ImageFinder() {
  const [mode, setMode] = useState<Mode>("image");
  const [S, setS] = useState<number[]>([-2, 1, 2]);
  const [T, setT] = useState<number[]>([4, 5]);
  const image = imageOf(S);
  const preimage = preimageOf(T);

  const flip = (xs: number[], x: number) =>
    (xs.includes(x) ? xs.filter((y) => y !== x) : [...xs, x]).sort((a, b) => a - b);

  const status =
    mode === "image"
      ? `S = ${roster(S)}, and its image is f(S) = ${roster(image)}${
          image.length < S.length ? `: fewer members than S, since inputs share outputs` : ""
        }.`
      : `T = ${roster(T)}, and its preimage is ${roster(preimage)}${
          preimage.length === 0
            ? `: empty, since no square from −3 to 3 lies in T. The preimage exists all the same.`
            : "."
        }`;

  const inputs = (
    <ul className="flex flex-wrap gap-1" aria-label="The inputs, from −3 to 3" data-testid="inputs">
      {IMAGE_DOMAIN.map((x) => {
        const on = mode === "image" ? S.includes(x) : preimage.includes(x);
        return (
          <li key={x} data-x={x} data-on={on ? "true" : "false"}>
            {mode === "image" ? (
              <button
                type="button"
                aria-pressed={on}
                aria-label={`${signed(x)} in S: ${on ? "yes" : "no"}`}
                onClick={() => setS((s) => flip(s, x))}
                className={cn(
                  cell,
                  "rounded-control",
                  on ? "border-focus bg-active-fill text-active" : "border-line text-fg-secondary",
                )}
              >
                {signed(x)}
              </button>
            ) : (
              <span
                className={cn(
                  cell,
                  on ? "border-focus bg-active-fill text-active" : "border-line text-fg-faint",
                )}
              >
                {signed(x)}
                <span className="sr-only">{on ? ", in the preimage" : ""}</span>
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );

  const outputs = (
    <ul
      className="flex flex-wrap gap-1"
      aria-label="The outputs, from 0 to 9"
      data-testid="outputs"
    >
      {IMAGE_CODOMAIN.map((y) => {
        const on = mode === "image" ? image.includes(y) : T.includes(y);
        return (
          <li key={y} data-y={y} data-on={on ? "true" : "false"}>
            {mode === "preimage" ? (
              <button
                type="button"
                aria-pressed={on}
                aria-label={`${y} in T: ${on ? "yes" : "no"}`}
                onClick={() => setT((t) => flip(t, y))}
                className={cn(
                  cell,
                  "rounded-control",
                  on ? "border-focus bg-active-fill text-active" : "border-line text-fg-secondary",
                )}
              >
                {y}
              </button>
            ) : (
              <span
                className={cn(
                  cell,
                  on ? "border-focus bg-active-fill text-active" : "border-line text-fg-faint",
                )}
              >
                {y}
                <span className="sr-only">{on ? ", in the image" : ""}</span>
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );

  return (
    <Figure
      kind="image-finder"
      title="Images and preimages"
      description={
        <>
          The function f that squares each input, from the integers −3 to 3 to the whole numbers 0
          to 9. In image mode, press inputs to put them in a set S, and the outputs in its image
          f(S) are marked. In preimage mode, press outputs to put them in a set T, and the inputs
          whose squares lie in T, the preimage of T, are marked. A set of outputs that no square
          reaches has an empty preimage.
        </>
      }
    >
      <Choice
        label="Show"
        options={[
          { value: "image" as Mode, label: "Image of S" },
          { value: "preimage" as Mode, label: "Preimage of T" },
        ]}
        value={mode}
        onChange={setMode}
      />
      <p className="mt-4 font-mono text-mono-label uppercase text-fg-faint">Inputs</p>
      <div className="mt-2">{inputs}</div>
      <p className="mt-4 font-mono text-mono-label uppercase text-fg-faint">Outputs, x²</p>
      <div className="mt-2">{outputs}</div>
      <p
        className="mt-4 font-mono text-small text-fg"
        data-testid="result"
        data-set={(mode === "image" ? image : preimage).join(",")}
      >
        {mode === "image" ? `f(S) = ${roster(image)}` : `Preimage of T = ${roster(preimage)}`}
      </p>
      <VizStatus verdict={mode === "image" ? "image" : preimage.length ? "preimage" : "empty"}>
        {status}
      </VizStatus>
    </Figure>
  );
}
