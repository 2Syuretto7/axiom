import { expDraw } from "./prob";

/** Distributions with mean 1 for the time between two renewals. */
export const GAPS = {
  regular: { label: "always exactly 1", draw: () => 1, second: 1 },
  uniform: { label: "uniform on (0, 2)", draw: (u: () => number) => 2 * u(), second: 4 / 3 },
  expo: { label: "exponential", draw: (u: () => number) => expDraw(u, 1), second: 2 },
  bunched: { label: "bunched: 0.2 or 4.2", draw: (u: () => number) => (u() < 0.8 ? 0.2 : 4.2), second: 0.8 * 0.04 + 0.2 * 17.64 },
} as const;
export type Gap = keyof typeof GAPS;
export const GAP_OPTIONS = (Object.keys(GAPS) as Gap[]).map((k) => ({ value: k, label: GAPS[k].label }));
