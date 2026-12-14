import type { ComponentType } from "react";
import { ColumnArithmetic } from "./ColumnArithmetic";
import { Distributive } from "./Distributive";
import { DivisionDots } from "./DivisionDots";
import { NumberLine } from "./NumberLine";
import { FractionBar } from "./FractionBar";
import { FractionSum } from "./FractionSum";
import { LongDivision } from "./LongDivision";
import { Odometer } from "./Odometer";
import { PercentGrid } from "./PercentGrid";
import { RatioShare } from "./RatioShare";
import { Sieve } from "./Sieve";

/** Every visualisation a lesson can place with <div data-viz="name" data-…></div>. */
export const visualisations: Record<string, ComponentType<Record<string, string>>> = {
  odometer: Odometer,
  "column-arithmetic": ColumnArithmetic,
  "division-dots": DivisionDots,
  "number-line": NumberLine,
  distributive: Distributive,
  "fraction-bar": FractionBar,
  sieve: Sieve,
  "fraction-sum": FractionSum,
  "long-division": LongDivision,
  "ratio-share": RatioShare,
  "percent-grid": PercentGrid,
};
