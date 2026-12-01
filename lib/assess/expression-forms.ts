/** The ways an algebra answer can be required to be written. Kept apart from the checker so the browser can use it. */
export const FORMS = ["any", "number", "integer", "fraction", "decimal", "expanded"] as const;
export type Form = (typeof FORMS)[number];
