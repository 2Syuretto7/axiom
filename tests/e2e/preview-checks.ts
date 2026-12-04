/**
 * The smoke tests run against a Vercel preview before it merges
 * (scripts/merge-gate.mjs). A preview's database is Arnav's own, already set
 * up, so these run signed out and change nothing: each is one request and
 * what must come back. `tests/e2e/preview.spec.ts` runs them against every
 * local and CI build too, so the list stays true, and against a preview when
 * BASE_URL names one. Claude runs the same list through the Vercel
 * connector, as the sandbox cannot reach the preview itself, so the list is
 * kept short: each page is one request, and one page shows the sign-in page.
 */
export type PreviewCheck = {
  /** What is fetched. */
  path: string;
  /** The status after any redirect. */
  status: number;
  /** Where any redirect ends, when it should move. */
  lands?: RegExp;
  /** Text the response must hold. */
  holds: string;
  why: string;
};

export const PREVIEW_CHECKS: PreviewCheck[] = [
  {
    path: "/api/health",
    status: 200,
    holds: '"ok":true',
    why: "Every probe in the health report passes, for this deployment's commit.",
  },
  {
    path: "/lessons/f1.counting",
    status: 200,
    lands: /\/sign-in\?next=%2Flessons%2Ff1\.counting$/,
    holds: "Welcome back.",
    why: "A lesson sends a signed-out visitor to sign in, and back after.",
  },
  {
    path: "/setup",
    status: 200,
    holds: "Set up Axiom.",
    why: "The setup page renders without its link.",
  },
  {
    path: "/manifest.webmanifest",
    status: 200,
    holds: '"name":"Axiom"',
    why: "The app can be installed.",
  },
  {
    path: "/api/cron/variants",
    status: 401,
    holds: "Not allowed.",
    why: "The nightly job refuses anyone without its secret.",
  },
];
