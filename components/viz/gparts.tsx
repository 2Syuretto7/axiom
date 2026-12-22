"use client";

import { Choice } from "./parts";
import { type Group, type GroupKey, group } from "./groups";

/** Coordinates rounded so that the server and the browser draw the same picture. */
export const r1 = (x: number) => Math.round(x * 10) / 10;

/** Props that make an SVG shape work as a button, with the mouse and from the keyboard. */
export const tap = (label: string, on: () => void, pressed?: boolean) => ({
  role: "button",
  tabIndex: 0,
  "aria-label": label,
  "aria-pressed": pressed,
  style: { cursor: "pointer" },
  onClick: on,
  onKeyDown: (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      on();
    }
  },
});

/** A soft background for class i of n, spread round the colour wheel. */
export const tint = (i: number, n: number, strength = 0.32) => `hsl(${Math.round(205 + (360 * i) / Math.max(n, 1)) % 360} 65% 52% / ${strength})`;

export function PickGroup({ keys, value, onChange, label = "Group" }: { keys: GroupKey[]; value: GroupKey; onChange: (k: GroupKey) => void; label?: string }) {
  const options = keys.map((k) => ({ value: k, label: group(k).label }));
  return label === "Group" ? <Choice<GroupKey> label={label} value={value} onChange={onChange} options={options} /> : <Pick<GroupKey> label={label} value={value} onChange={onChange} options={options} />;
}

export function Act({ children, onClick, disabled, pressed, label }: { children: React.ReactNode; onClick: () => void; disabled?: boolean; pressed?: boolean; label?: string }) {
  return (
    <button type="button" className="viz-button" onClick={onClick} disabled={disabled} aria-pressed={pressed} aria-label={label}>
      {children}
    </button>
  );
}

/** A choice with its name above it, for figures where the options do not say what they are for. */
export function Pick<T extends string>(props: { label: string; options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="gp-row">
      <p className="gp-label" aria-hidden>
        {props.label}
      </p>
      <Choice {...props} />
    </div>
  );
}

/** Elements of a group as a row of buttons. */
export function Elements({
  G,
  items,
  label,
  colour,
  on,
  pick,
  dim,
}: {
  G: Group;
  items?: number[];
  label: string;
  colour?: (g: number) => string | undefined;
  on?: (g: number) => boolean;
  pick?: (g: number) => void;
  dim?: (g: number) => boolean;
}) {
  return (
    <div className="gp-chips" role="group" aria-label={label}>
      {(items ?? G.names.map((_, i) => i)).map((g) =>
        pick ? (
          <button key={g} type="button" className="gp-chip" aria-pressed={on ? on(g) : undefined} style={{ background: colour?.(g), opacity: dim?.(g) ? 0.35 : 1 }} onClick={() => pick(g)}>
            {G.names[g]}
          </button>
        ) : (
          <span key={g} className={`gp-chip${on?.(g) ? " gp-on" : ""}`} style={{ background: colour?.(g), opacity: dim?.(g) ? 0.35 : 1 }}>
            {G.names[g]}
          </span>
        ),
      )}
    </div>
  );
}

/** A labelled line above a row of controls or elements. */
export function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="gp-row">
      <p className="gp-label">{label}</p>
      {children}
    </div>
  );
}
