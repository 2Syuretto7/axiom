import type { ComponentType } from "react";
import { ColumnArithmetic } from "./ColumnArithmetic";
import { Distributive } from "./Distributive";
import { DivisionDots } from "./DivisionDots";
import { NumberLine } from "./NumberLine";
import { Odometer } from "./Odometer";

/** Every visualisation a lesson can place with <div data-viz="name" data-…></div>. */
export const visualisations: Record<string, ComponentType<Record<string, string>>> = {
  odometer: Odometer,
  "column-arithmetic": ColumnArithmetic,
  "division-dots": DivisionDots,
  "number-line": NumberLine,
  distributive: Distributive,
};
