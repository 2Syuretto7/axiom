"use client";

/** A labelled number with − and + buttons: the basic control of every visualisation. */
export function Stepper({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  format = (n: number) => String(n),
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (n: number) => void;
  format?: (n: number) => string;
}) {
  const clamp = (n: number) => Math.min(max, Math.max(min, Math.round(n / step) * step));
  return (
    <div className="stepper" role="group" aria-label={label}>
      <span className="stepper-label" style={/^[α-ωa-z][₀-₉²³⁴-⁹]?$/.test(label) ? { textTransform: "none", fontSize: 14 } : undefined}>
        {label}
      </span>
      <button
        type="button"
        className="stepper-button"
        aria-label={`Decrease ${label}`}
        disabled={value <= min}
        onClick={() => onChange(clamp(value - step))}
      >
        −
      </button>
      <output className="stepper-value" aria-live="polite">
        {format(value)}
      </output>
      <button
        type="button"
        className="stepper-button"
        aria-label={`Increase ${label}`}
        disabled={value >= max}
        onClick={() => onChange(clamp(value + step))}
      >
        +
      </button>
    </div>
  );
}

/** An interactive visual: a plain framed block labelled INTERACTIVE, with an optional name. */
export function Viz({ children, label }: { children: React.ReactNode; label?: string }) {
  return (
    <figure className="viz block-frame">
      <p className="block-label">
        <span className="block-kind">Interactive</span>
        {label ? <span className="block-name"> · {label}</span> : null}
      </p>
      {children}
    </figure>
  );
}

export function Controls({ children }: { children: React.ReactNode }) {
  return <div className="viz-controls">{children}</div>;
}

export function Readout({ children }: { children: React.ReactNode }) {
  return (
    <p className="viz-readout" aria-live="polite">
      {children}
    </p>
  );
}

export function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

/** A labelled whole-number field, for values too large to reach with − and +. */
export function NumberField({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
}) {
  return (
    <label className="stepper">
      <span className="stepper-label" style={/^[α-ωa-z][₀-₉²³⁴-⁹]?$/.test(label) ? { textTransform: "none", fontSize: 14 } : undefined}>
        {label}
      </span>
      <input
        className="number-field"
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}
        onChange={(e) => {
          const n = Number.parseInt(e.target.value, 10);
          if (!Number.isNaN(n)) onChange(Math.min(max, Math.max(min, n)));
        }}
      />
    </label>
  );
}

/** Two or more mutually exclusive choices, shown as one control. */
export function Choice<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="choice" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          className="choice-option"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
