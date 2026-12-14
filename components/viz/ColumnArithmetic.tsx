"use client";

import { useState } from "react";
import { Choice, Controls, NumberField, Readout, Viz } from "./parts";

const WIDTH = 5;

function digits(n: number) {
  return String(n).padStart(WIDTH, "0").split("").map(Number).reverse(); // place 0 first
}

type Column = { top: number; bottom: number; incoming: number; result: number; outgoing: number };

function addColumns(a: number, b: number): Column[] {
  const x = digits(a), y = digits(b);
  const cols: Column[] = [];
  let carry = 0;
  for (let k = 0; k < WIDTH; k++) {
    const s = x[k] + y[k] + carry;
    cols.push({ top: x[k], bottom: y[k], incoming: carry, result: s % 10, outgoing: s >= 10 ? 1 : 0 });
    carry = s >= 10 ? 1 : 0;
  }
  return cols;
}

function subtractColumns(a: number, b: number): Column[] {
  const x = digits(a), y = digits(b);
  const cols: Column[] = [];
  let borrow = 0;
  for (let k = 0; k < WIDTH; k++) {
    let d = x[k] - borrow - y[k];
    const out = d < 0 ? 1 : 0;
    if (d < 0) d += 10;
    cols.push({ top: x[k], bottom: y[k], incoming: borrow, result: d, outgoing: out });
    borrow = out;
  }
  return cols;
}

export function ColumnArithmetic({ a: a0 = "4785", b: b0 = "2639", mode: m0 = "add" }: Record<string, string>) {
  const [a, setA] = useState(Number(a0));
  const [b, setB] = useState(Number(b0));
  const [mode, setMode] = useState<"add" | "subtract">(m0 === "subtract" ? "subtract" : "add");
  const [shown, setShown] = useState(0); // columns worked so far, from the right

  const top = mode === "subtract" ? Math.max(a, b) : a;
  const bottom = mode === "subtract" ? Math.min(a, b) : b;
  const cols = mode === "add" ? addColumns(top, bottom) : subtractColumns(top, bottom);
  const reset = (f: () => void) => {
    f();
    setShown(0);
  };
  const current = shown > 0 ? cols[shown - 1] : null;
  const word = mode === "add" ? "carry" : "borrow";

  let message = "Press Next column to work the sum one place at a time, from the right.";
  if (current) {
    const k = shown - 1;
    message =
      mode === "add"
        ? `Place ${k}: ${current.top} + ${current.bottom}${current.incoming ? " + 1 carried" : ""} = ${current.top + current.bottom + current.incoming}. Write ${current.result}${current.outgoing ? ", carry 1 to the next place." : "."}`
        : `Place ${k}: ${current.top}${current.incoming ? " − 1 borrowed" : ""} − ${current.bottom}${current.outgoing ? " is negative, so borrow 10 from the next place" : ""}. Write ${current.result}.`;
  }
  if (shown === WIDTH) message += ` Done: ${top} ${mode === "add" ? "+" : "−"} ${bottom} = ${mode === "add" ? top + bottom : top - bottom}.`;

  const cell = (k: number, content: React.ReactNode, cls = "") => (
    <span key={k} className={`cell ${cls}${shown > 0 && k === shown - 1 ? " active" : ""}`}>
      {content}
    </span>
  );
  const order = Array.from({ length: WIDTH }, (_, i) => WIDTH - 1 - i);
  // Leading zeros are left blank, as in written arithmetic.
  const shownDigit = (n: number, k: number) => (k === 0 || Math.floor(n / 10 ** k) > 0 ? digits(n)[k] : "");
  const answer = mode === "add" ? top + bottom : top - bottom;

  return (
    <Viz>
      <Controls>
        <Choice
          label="Operation"
          value={mode}
          onChange={(v) => reset(() => setMode(v))}
          options={[
            { value: "add", label: "Add" },
            { value: "subtract", label: "Subtract" },
          ]}
        />
        <NumberField label="First" value={a} min={0} max={49999} onChange={(n) => reset(() => setA(n))} />
        <NumberField label="Second" value={b} min={0} max={49999} onChange={(n) => reset(() => setB(n))} />
      </Controls>
      <div className="column-sum" role="img" aria-label={`${top} ${mode === "add" ? "plus" : "minus"} ${bottom}`}>
        <div className="row carry">
          <span className="cell" />
          {order.map((k) =>
            cell(k, k <= shown && k > 0 && cols[k - 1].outgoing ? (mode === "add" ? "1" : "−1") : "", ""),
          )}
        </div>
        <div className="row">
          <span className="cell" />
          {order.map((k) => cell(k, shownDigit(top, k)))}
        </div>
        <div className="row">
          <span className="cell">{mode === "add" ? "+" : "−"}</span>
          {order.map((k) => cell(k, shownDigit(bottom, k)))}
        </div>
        <div className="row rule">
          <span className="cell" />
          {order.map((k) => cell(k, k < shown ? shownDigit(answer, k) : "", k < shown ? "" : "pending"))}
        </div>
      </div>
      <Controls>
        <button
          type="button"
          className="button button-primary button-small"
          disabled={shown === WIDTH}
          onClick={() => setShown(shown + 1)}
        >
          Next column
        </button>
        <button type="button" className="button button-tertiary button-small" onClick={() => setShown(0)}>
          Start again
        </button>
      </Controls>
      <Readout>
        {message}
        {mode === "subtract" && a < b ? " (The larger number is put on top.)" : ""}
        {shown === 0 ? "" : ` The small number above a column is the ${word}.`}
      </Readout>
    </Viz>
  );
}
