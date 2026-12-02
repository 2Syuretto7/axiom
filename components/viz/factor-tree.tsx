"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { isPrime, primePowers, treeRows, type Split } from "@/lib/viz/numbers";
import { Choice, Control, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";

const sup = (n: number) =>
  String(n)
    .split("")
    .map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)])
    .join("");

const list = (ns: number[]) =>
  ns.length <= 1 ? ns.join("") : `${ns.slice(0, -1).join(", ")} and ${ns[ns.length - 1]}`;

/**
 * A factor tree, one level at a time: every piece that is not prime splits
 * into two smaller factors, until only primes are left. Splitting a different
 * way changes the tree and never the primes at the bottom.
 */
export function FactorTree() {
  const [n, setN] = useState(60);
  const [how, setHow] = useState<Split>("middle");
  const [depth, setDepth] = useState(0);
  const rows = treeRows(n, how);
  const shown = rows.slice(0, depth + 1);
  const last = shown[shown.length - 1];
  const done = depth === rows.length - 1;
  const composites = [...new Set(last.filter((m) => !isPrime(m)))];
  const index = primePowers(n)
    .map(([p, e]) => (e === 1 ? `${p}` : `${p}${sup(e)}`))
    .join(" × ");

  return (
    <Figure
      kind="factor-tree"
      title="Factor tree"
      description={
        <>
          A number split into factors one level at a time. Each row multiplies to the number. Every
          piece that is not prime splits into two smaller factors in the next row, and primes,
          outlined, carry down unchanged. When only primes are left, they are the prime
          factorisation, written last with powers. Splitting by the smallest prime or by the middle
          pair of factors gives different trees and the same primes.
        </>
      }
    >
      <ControlRow>
        <Choice
          label="Number"
          value={n}
          options={[60, 72, 360].map((m) => ({ value: m, label: String(m) }))}
          onChange={(m) => {
            setN(m);
            setDepth(0);
          }}
        />
        <Choice
          label="Split by"
          value={how}
          options={[
            { value: "middle", label: "Middle pair" },
            { value: "smallest", label: "Smallest prime" },
          ]}
          onChange={(h) => {
            setHow(h);
            setDepth(0);
          }}
        />
      </ControlRow>
      <ol aria-hidden="true" data-testid="rows" className="mt-5 space-y-2">
        {shown.map((row, r) => (
          <li
            key={r}
            data-row={r}
            className="flex flex-wrap items-center justify-center gap-1.5 font-mono text-small tabular-nums"
          >
            {row.map((m, j) => (
              <span key={j} className="contents">
                {j > 0 ? <span className="text-fg-faint">×</span> : null}
                <span
                  data-prime={String(isPrime(m))}
                  className={cn(
                    "border px-2 py-1",
                    isPrime(m)
                      ? "border-2 border-focus bg-active-fill text-active"
                      : "border-line text-fg",
                  )}
                >
                  {m}
                </span>
              </span>
            ))}
          </li>
        ))}
      </ol>
      <VizStatus verdict={done ? "done" : "splitting"}>
        {done
          ? `${n} = ${last.join(" × ")} = ${index}. Every piece is prime, so nothing splits further. Split the other way and the same primes come out.`
          : `${n} = ${last.join(" × ")}. ${list(composites)} ${composites.length === 1 ? "is" : "are"} not prime, so ${composites.length === 1 ? "it splits" : "each splits"} again.`}
      </VizStatus>
      <ControlRow>
        <Control disabled={done} onClick={() => setDepth((k) => k + 1)}>
          Split again
        </Control>
        <Control disabled={depth === 0} onClick={() => setDepth(0)}>
          Start again
        </Control>
      </ControlRow>
    </Figure>
  );
}
