import type { ComponentType } from "react";
import { Odometer } from "./Odometer";

/** Every visualisation a lesson can place with <div data-viz="name" data-…></div>. */
export const visualisations: Record<string, ComponentType<Record<string, string>>> = {
  odometer: Odometer,
};
