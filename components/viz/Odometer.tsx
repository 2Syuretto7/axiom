"use client";

import { useState } from "react";

const WHEELS = 4;
const SIZE = 10 ** WHEELS;
const PLACES = ["1,000s", "100s", "10s", "1s"];
const VALUES = [1000, 100, 10, 1];

function digitsOf(n: number): number[] {
  return String(n).padStart(WHEELS, "0").split("").map(Number);
}

type Move = { step: number; before: number; after: number; turn: number };

function describe(move: Move | null): string {
  if (!move) return "Press a button to turn the wheels.";
  const before = digitsOf(move.before);
  const after = digitsOf(move.after);
  const wrapped = before.filter((d, i) => (move.step > 0 ? after[i] < d : after[i] > d)).length;
  const action = move.step > 0 ? `Added ${move.step}` : `Took away ${-move.step}`;
  if (move.step > 0 && move.after < move.before) {
    return `${action}. Every wheel turned over and the reading went back to 0000: four wheels have run out of names.`;
  }
  if (wrapped === 0) return `${action}. No wheel turned over, so nothing was passed to the left.`;
  const count = ["one", "two", "three", "four"][wrapped - 1];
  const noun = move.step > 0 ? (wrapped === 1 ? "carry" : "carries") : wrapped === 1 ? "borrow" : "borrows";
  return `${action}. ${count[0].toUpperCase()}${count.slice(1)} ${noun}: each wheel that turned over passed one step to its left.`;
}

export function Odometer({ start = "199" }: { start?: string }) {
  const initial = Math.max(0, Math.min(SIZE - 1, Number.parseInt(start, 10) || 0));
  const [value, setValue] = useState(initial);
  const [move, setMove] = useState<Move | null>(null);

  const turn = (step: number) => {
    const after = (((value + step) % SIZE) + SIZE) % SIZE;
    setMove({ step, before: value, after, turn: (move?.turn ?? 0) + 1 });
    setValue(after);
  };

  const reset = () => {
    setValue(initial);
    setMove(null);
  };

  const digits = digitsOf(value);
  const before = move ? digitsOf(move.before) : digits;
  const reading = digits.join("");

  return (
    <figure className="viz odometer">
      <p className="eyebrow">Try it</p>
      <div className="odometer-wheels" role="img" aria-label={`Odometer reading ${reading}`}>
        {digits.map((d, i) => {
          const changed = move !== null && before[i] !== d;
          const wrapped = changed && (move.step > 0 ? d < before[i] : d > before[i]);
          return (
            <div key={PLACES[i]} className="odometer-wheel">
              <span
                key={changed ? `${i}-${move.turn}` : `${i}`}
                className={`odometer-digit${changed ? " changed" : ""}${wrapped ? " wrapped" : ""}`}
              >
                {d}
              </span>
              <span className="odometer-place">{PLACES[i]}</span>
            </div>
          );
        })}
      </div>

      <p className="odometer-sum mono" aria-hidden="true">
        {reading} = {digits.map((d, i) => `${d} × ${VALUES[i].toLocaleString("en-IN")}`).join(" + ")}
      </p>

      <div className="button-row odometer-controls">
        <button type="button" className="button button-primary button-small" onClick={() => turn(1)}>
          Add 1
        </button>
        <button type="button" className="button button-secondary button-small" onClick={() => turn(10)}>
          Add 10
        </button>
        <button type="button" className="button button-secondary button-small" onClick={() => turn(-1)}>
          Take away 1
        </button>
        <button type="button" className="button button-tertiary button-small" onClick={reset}>
          Reset to {String(initial).padStart(WHEELS, "0")}
        </button>
      </div>

      <p className="odometer-status" aria-live="polite">
        {describe(move)}
      </p>
    </figure>
  );
}
