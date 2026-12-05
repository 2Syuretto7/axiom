"use client";

import { useState } from "react";
import { squeeze } from "@/lib/viz/order";
import { Choice, Control, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";

/** Enough digits to make the point; more no longer fit one line of a phone. */
const MOST = 5;

/**
 * Trapping a square root between decimals by comparing squares: the
 * largest number with k places whose square is below n, and the next one
 * up, whose square is above it. Each step finds one more digit. For a
 * perfect square the squeeze lands on the root at once; for 2, 3 and 5 it
 * never lands, because no fraction squares to them.
 */
export function RootSqueeze() {
  const [n, setN] = useState(2);
  const [k, setK] = useState(2);
  const steps = squeeze(n, k);
  const last = steps.at(-1)!;
  const verdict = last.exact ? "exact" : "trapped";
  const width = last.k === 0 ? "1" : `0.${"0".repeat(last.k - 1)}1`;

  return (
    <Figure
      kind="root-squeeze"
      title="Trapping a square root"
      description={
        <>
          For a chosen whole number n, a list of steps that trap the square root of n between two
          decimals, one more digit at each step: at each, the larger decimal&apos;s square is more
          than n and the smaller one&apos;s is less. For 9 the first step lands exactly on 3. For 2,
          3 and 5 no step lands exactly, however many digits are found.
        </>
      }
    >
      <ControlRow>
        <Choice
          label="Square root of"
          options={[2, 3, 5, 9].map((m) => ({ value: m, label: String(m) }))}
          value={n}
          onChange={(next) => {
            setN(next);
            setK(0);
          }}
        />
      </ControlRow>
      <ControlRow>
        <Control disabled={last.exact || k >= MOST} onClick={() => setK(k + 1)}>
          Next digit
        </Control>
        <Control disabled={k === 0} onClick={() => setK(0)}>
          Start again
        </Control>
      </ControlRow>
      <ol
        className="mt-5 space-y-2 font-mono text-small text-fg-secondary tabular-nums"
        data-testid="steps"
        data-count={steps.length}
      >
        {steps.map((t, i) => (
          <li key={i} className={i === steps.length - 1 ? "text-fg" : undefined}>
            {t.exact ? (
              <>
                {t.lo}
                <sup>2</sup> = {n}
              </>
            ) : (
              <>
                {t.lo}
                <sup>2</sup> = {t.loSquared} &lt; {n} &lt; {t.hiSquared} = {t.hi}
                <sup>2</sup>
              </>
            )}
          </li>
        ))}
      </ol>
      <VizStatus verdict={verdict}>
        {last.exact ? (
          <>
            <span className="font-mono">
              √{n} = {last.lo}
            </span>{" "}
            exactly: {n} is a perfect square, so the squeeze lands on its root at once.
          </>
        ) : (
          <>
            <span className="font-mono">√{n}</span> lies between{" "}
            <span className="font-mono">{last.lo}</span> and{" "}
            <span className="font-mono">{last.hi}</span>, an interval{" "}
            <span className="font-mono">{width}</span> wide. The squares never land exactly on {n},
            however many digits you find, because no fraction squares to {n}.
          </>
        )}
      </VizStatus>
    </Figure>
  );
}
