/**
 * The tutor's reply stream, shared by the route that sends it and the page
 * that reads it. Free of server code.
 */

/** The longest message the tutor takes. */
export const MESSAGE_LIMIT = 2000;

/** One line of the reply stream, as newline-delimited JSON. */
export type TutorEvent =
  | { type: "mode"; mode: "hint" | "open" | "redirect" }
  | { type: "text"; text: string }
  | {
      type: "done";
      id: string;
      html: string;
      /** The learner's own message, typeset now that it is saved. */
      learnerHtml: string;
      hintLevel: number | null;
    }
  | { type: "error"; message: string };

export type TutorScope =
  | { kind: "question"; instanceId: string }
  | { kind: "lesson"; lessonId: string }
  | { kind: "capstone"; capstoneId: string; partId: string };
