/**
 * Axiom's look, element by element.
 *
 * Each entry names one kind of element (the top bar, a page eyebrow, the
 * primary button, a section label and so on), where it is on a page of each
 * app, and which computed styles it has. This file is Bedrock's
 * tests/e2e/parity/parity.mjs, kept the same apart from this comment,
 * `differences`, three of Axiom's selectors on an idea's page that name
 * its connection lists exactly, now that its five stages sit above them, and
 * the lesson state line on that page, which Bedrock's copy is still to add. So
 * Axiom is measured here exactly as Bedrock measures it: `tests/e2e/fresh.spec.ts` measures Axiom and compares it with its own
 * snapshot, `axiom-baseline.json`, which is the very file Bedrock's parity
 * test compares Bedrock against. Change an element here and in Bedrock
 * together. Focus rings are left out: Arnav asked for none, so
 * tests/e2e/focus.spec.ts checks there are none.
 */

/**
 * The screen sizes of the end-to-end projects, and a short laptop window
 * (1280 by 638, a 1920 by 1080 screen at 150 per cent with the browser's
 * bars showing), where the home page sets its type for a short screen. The
 * desktop project measures that one too.
 */
export const SIZES = {
  mobile: {
    viewport: { width: 375, height: 812 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 3,
  },
  tablet: { viewport: { width: 1024, height: 768 } },
  desktop: { viewport: { width: 1440, height: 900 } },
  short: { viewport: { width: 1280, height: 638 } },
};

/** The same page in each app. */
export const PAGES = {
  home: { axiom: "/", bedrock: "/", signedIn: true },
  signIn: { axiom: "/sign-in", bedrock: "/sign-in", signedIn: false },
  settings: { axiom: "/settings", bedrock: "/settings", signedIn: true },
  // What the Map and an idea's page show depends on where the learner stands, so these two are
  // measured before anything is learnt (tests/e2e/fresh.spec.ts), as Axiom's baseline is.
  map: { axiom: "/map", bedrock: "/map", signedIn: true, fresh: true },
  // The first idea of each, ready to learn, building on nothing.
  concept: { axiom: "/map/f1.counting", bedrock: "/map/py.program", signedIn: true, fresh: true },
  portfolio: { axiom: "/portfolio", bedrock: "/portfolio", signedIn: true },
  // The first lesson of each, with its questions in the flow: the fresh project leaves Bedrock's open.
  lesson: { axiom: "/lessons/f1.counting", bedrock: "/lessons/py-first-program", signedIn: true },
  // A lesson with a theorem and its proof: Axiom's first has both, and Bedrock's laws of arithmetic.
  proof: { axiom: "/lessons/f1.counting", bedrock: "/lessons/num-laws", signedIn: true },
  // An idea whose Connections include a link with a note: Axiom's place value contrasts with its
  // connectives, and Bedrock's division with remainder makes Python's // and % exact.
  links: { axiom: "/map/f1.place-value", bedrock: "/map/num.division-algorithm", signedIn: true },
  // The design system's own page.
  design: { axiom: "/design", bedrock: "/design", signedIn: true },
  // A mini-capstone before it opens: the first of each.
  capstone: { axiom: "/capstones/f1.mini-1", bedrock: "/capstones/python-1", signedIn: true },
  // The tutor on a lesson, open as it stays between pages.
  tutor: {
    axiom: "/lessons/f1.counting",
    bedrock: "/lessons/py-first-program",
    signedIn: true,
    session: { axiom: { "axiom.tutor.open": "1" }, bedrock: { "bedrock.tutor.open": "1" } },
  },
};

/** Pixel values may differ by rounding only. */
function same(a, b) {
  if (a === b) return true;
  const px = /^(-?[\d.]+)px$/;
  const [ma, mb] = [a.match(px), b.match(px)];
  return Boolean(ma && mb && Math.abs(Number(ma[1]) - Number(mb[1])) <= 0.05);
}

/**
 * Every element and style in which Axiom now differs from its snapshot, in
 * words, both ways: an element or a style the snapshot lacks counts too, so
 * a new one is held to the snapshot once it is refreshed. (Bedrock's copy
 * compares Bedrock with this snapshot instead, one way.)
 */
export function differences(expected, actual) {
  const out = [];
  for (const id of new Set([...Object.keys(expected), ...Object.keys(actual)])) {
    const [was, now] = [expected[id], actual[id]];
    if (!was && !now) continue;
    if (!was) {
      out.push(`${id}: found now, not in the snapshot`);
      continue;
    }
    if (!now) {
      out.push(`${id}: in the snapshot, not found now`);
      continue;
    }
    for (const prop of new Set([...Object.keys(was), ...Object.keys(now)])) {
      if (!same(now[prop] ?? "", was[prop] ?? ""))
        out.push(`${id} ${prop}: snapshot ${was[prop]}, now ${now[prop]}`);
    }
  }
  return out;
}

/** Sets a page's session storage before it loads, for a page that opens with the tutor open. */
export function openSession(values) {
  for (const [key, value] of Object.entries(values)) sessionStorage.setItem(key, value);
}

const TYPE = [
  "fontFamily",
  "fontSize",
  "lineHeight",
  "fontWeight",
  "letterSpacing",
  "textTransform",
];
const INK = ["color"];
const FRAME = [
  "height",
  "paddingTop",
  "paddingRight",
  "paddingBottom",
  "paddingLeft",
  "borderTopWidth",
  "borderRightWidth",
  "borderBottomWidth",
  "borderLeftWidth",
  "borderTopStyle",
  "borderBottomStyle",
  "borderTopLeftRadius",
];
const RULE_ABOVE = ["borderTopWidth", "borderTopStyle", "borderTopColor"];
const RULE_BELOW = ["borderBottomWidth", "borderBottomStyle", "borderBottomColor"];
const FILL = ["backgroundColor"];
const LEFT = ["left"];

/** A lesson block by its label, such as "Theorem": Axiom's carry no other mark, so both are found by it. */
function block(label, app) {
  const labelPart = app === "axiom" ? "p" : "[data-part=block-label]";
  return `section.lesson-frame:has(> ${labelPart} > span:text-is("${label}"))`;
}

/**
 * Elements to compare. `axiom` and `bedrock` are Playwright selectors, and
 * the first match is measured.
 */
export const ELEMENTS = [
  // The top bar, the same on every page that has it.
  {
    id: "bar",
    page: "home",
    axiom: "body header >> nth=0",
    bedrock: "[data-part=bar]",
    props: [...FRAME, ...RULE_BELOW, ...LEFT],
  },
  {
    id: "wordmark",
    page: "home",
    axiom: "header a[href='/']",
    bedrock: "[data-part=bar] a[href='/']",
    props: [...TYPE, ...INK, ...LEFT],
  },
  {
    id: "bar link",
    page: "home",
    axiom: "header nav a >> nth=0",
    bedrock: "[data-part=bar-link]:visible >> nth=0",
    props: [...TYPE, "textDecorationLine"],
  },
  // Home.
  {
    id: "home eyebrow",
    page: "home",
    axiom: "main > p >> nth=0",
    bedrock: "main [data-part=eyebrow] >> nth=0",
    props: [...TYPE, ...INK, ...LEFT],
  },
  {
    id: "home headline",
    page: "home",
    axiom: "main h1",
    bedrock: "main h1",
    props: [...TYPE, ...INK, "maxWidth", ...LEFT],
  },
  {
    id: "home lead",
    page: "home",
    axiom: "main p.text-lead",
    bedrock: "main [data-part=lead]",
    props: [...TYPE, ...INK, "maxWidth"],
  },
  {
    id: "primary button",
    page: "home",
    axiom: "main :is(a,button):has-text('Learn') >> nth=0",
    bedrock: "main [data-testid=learn]",
    props: [...TYPE, ...FRAME, ...FILL, "color", "columnGap"],
  },
  {
    id: "status line",
    page: "home",
    axiom: "[data-testid=learn-line]",
    bedrock: "[data-testid=learn-line]",
    props: [...TYPE, ...INK],
  },
  {
    id: "footer",
    page: "home",
    axiom: "footer",
    bedrock: "[data-part=footer]",
    props: [...FRAME, ...RULE_ABOVE, ...LEFT],
  },
  {
    id: "footer line",
    page: "home",
    axiom: "footer span.uppercase",
    bedrock: "[data-part=footer] [data-part=eyebrow]",
    props: [...TYPE, ...INK],
  },
  // Signing in.
  {
    id: "sign-in eyebrow",
    page: "signIn",
    axiom: "main p.uppercase >> nth=0",
    bedrock: "main [data-part=eyebrow] >> nth=0",
    props: [...TYPE, ...INK, ...LEFT],
  },
  {
    id: "sign-in title",
    page: "signIn",
    axiom: "main h1",
    bedrock: "main h1",
    props: [...TYPE, ...INK],
  },
  {
    id: "sign-in lead",
    page: "signIn",
    axiom: "main h1 + p",
    bedrock: "main h1 + p",
    props: [...TYPE, ...INK],
  },
  {
    id: "field label",
    page: "signIn",
    axiom: "main label >> nth=0",
    bedrock: "main label >> nth=0",
    props: [...TYPE, ...INK],
  },
  {
    id: "text input",
    page: "signIn",
    axiom: "main input:visible >> nth=0",
    bedrock: "main input:visible >> nth=0",
    props: [...TYPE, ...INK, ...FRAME, "borderTopColor", ...FILL, "width"],
  },
  {
    id: "submit button",
    page: "signIn",
    axiom: "main button[type=submit]",
    bedrock: "main button[type=submit]",
    props: [...TYPE, ...FRAME, ...FILL, "color"],
  },
  // Settings: a page header and hairline sections.
  {
    id: "page bar",
    page: "settings",
    axiom: "body header >> nth=0",
    bedrock: "[data-part=bar]",
    props: [],
  },
  {
    id: "page eyebrow",
    page: "settings",
    axiom: "main p.uppercase >> nth=0",
    bedrock: "main [data-part=eyebrow] >> nth=0",
    props: [...TYPE, ...INK],
  },
  {
    id: "page title",
    page: "settings",
    axiom: "main h1",
    bedrock: "main h1",
    props: [...TYPE, ...INK],
  },
  {
    id: "section",
    page: "settings",
    axiom: "main section >> nth=0",
    bedrock: "main section >> nth=0",
    props: [...FRAME.filter((p) => p !== "height"), ...RULE_ABOVE, "maxWidth"],
  },
  {
    id: "section label",
    page: "settings",
    axiom: "main section h2 >> nth=0",
    bedrock: "main section h2 >> nth=0",
    props: [...TYPE, ...INK],
  },
  {
    id: "segmented option",
    page: "settings",
    axiom: "main section button:has-text('Light')",
    bedrock: "main section [role=radio]:has-text('Light'), main section button:has-text('Light')",
    props: [...TYPE, ...INK, "height", "paddingLeft", "paddingRight"],
  },
  {
    id: "setting note",
    page: "settings",
    axiom: "main section p:has-text('Saved on this device')",
    bedrock: "main section p:has-text('Saved on this device')",
    props: [...TYPE, ...INK],
  },
  {
    id: "secondary button",
    page: "settings",
    axiom: "main section button:has-text('Sign out everywhere')",
    bedrock: "main section button:has-text('Sign out everywhere')",
    props: [...TYPE, ...FRAME, ...FILL, "color", "borderTopColor"],
  },
  {
    id: "status tag",
    page: "settings",
    axiom: "main section span.border-tag-line >> nth=0",
    bedrock: "main section [data-part=status-tag] >> nth=0",
    props: [...TYPE, ...INK, ...FRAME, "borderTopColor", ...FILL, "columnGap"],
  },
  // The Map: a page header, totals in badges, then each batch (a module in Bedrock) and its rows.
  {
    id: "map eyebrow",
    page: "map",
    axiom: "main p.uppercase >> nth=0",
    bedrock: "main [data-part=eyebrow] >> nth=0",
    props: [...TYPE, ...INK, ...LEFT],
  },
  { id: "map title", page: "map", axiom: "main h1", bedrock: "main h1", props: [...TYPE, ...INK] },
  {
    id: "map description",
    page: "map",
    axiom: "main h1 + p",
    bedrock: "main h1 + p",
    props: [...TYPE, ...INK, "maxWidth"],
  },
  {
    id: "badge",
    page: "map",
    axiom: "[data-testid=map-totals] > span >> nth=1",
    bedrock: "[data-testid=map-totals] [data-part=badge] >> nth=1",
    props: [...TYPE, ...INK, ...FRAME, ...FILL, "columnGap"],
  },
  {
    id: "batch eyebrow",
    page: "map",
    axiom: "main section p.uppercase >> nth=0",
    bedrock: "main section [data-part=eyebrow] >> nth=0",
    props: [...TYPE, ...INK],
  },
  {
    id: "batch title",
    page: "map",
    axiom: "main section h2 >> nth=0",
    bedrock: "main section h2 >> nth=0",
    props: [...TYPE, ...INK],
  },
  {
    id: "batch summary",
    page: "map",
    axiom: "main section h2 + p",
    bedrock: "main section h2 + p",
    props: [...TYPE, ...INK, "maxWidth"],
  },
  {
    id: "map list",
    page: "map",
    axiom: "[data-testid=concept-list] >> nth=0",
    bedrock: "[data-testid=concept-list] >> nth=0",
    props: [...RULE_ABOVE, "maxWidth"],
  },
  {
    id: "map row",
    page: "map",
    axiom: "[data-testid=concept-list] a >> nth=0",
    bedrock: "[data-testid=concept-list] a >> nth=0",
    // The height follows the title, which wraps on a phone; the least height is the rule.
    props: [
      "minHeight",
      "paddingTop",
      "paddingRight",
      "paddingBottom",
      "paddingLeft",
      "columnGap",
      ...LEFT,
    ],
  },
  {
    id: "map row rule",
    page: "map",
    axiom: "[data-testid=concept-list] li >> nth=0",
    bedrock: "[data-testid=concept-list] li >> nth=0",
    props: RULE_BELOW,
  },
  {
    id: "map row number",
    page: "map",
    axiom: "[data-testid=concept-list] a > span >> nth=0",
    bedrock: "[data-testid=concept-list] a > span >> nth=0",
    props: [...TYPE, ...INK, "width"],
  },
  {
    id: "map row title",
    page: "map",
    axiom: "[data-testid=concept-list] a > span >> nth=1",
    bedrock: "[data-testid=concept-list] a > span >> nth=1",
    props: [...TYPE, ...INK],
  },
  {
    id: "map row subject",
    page: "map",
    axiom: "[data-testid=concept-list] a > span >> nth=2",
    bedrock: "[data-testid=concept-list] a > span >> nth=2",
    props: [...TYPE, ...INK, "display", "width"],
  },
  {
    id: "status label",
    page: "map",
    axiom: "[data-testid=concept-list] a > span >> nth=3",
    bedrock: "[data-testid=concept-list] [data-part=status-label] >> nth=0",
    props: [...TYPE, ...INK, "columnGap", "width"],
  },
  // An idea's own page.
  {
    id: "concept eyebrow",
    page: "concept",
    axiom: "main article p.uppercase >> nth=0",
    bedrock: "main article [data-part=eyebrow] >> nth=0",
    props: [...TYPE, ...INK, ...LEFT],
  },
  {
    id: "concept title",
    page: "concept",
    axiom: "main article h1",
    bedrock: "main article h1",
    props: [...TYPE, ...INK],
  },
  {
    id: "concept status",
    page: "concept",
    axiom: "main article h1 + div > span",
    bedrock: "main article [data-part=status-label] >> nth=0",
    props: [...TYPE, ...INK, "columnGap"],
  },
  {
    id: "concept lead",
    page: "concept",
    axiom: "main article p.text-lead",
    bedrock: "main article p.text-lead",
    props: [...TYPE, ...INK, "maxWidth"],
  },
  {
    id: "secondary link button",
    page: "concept",
    axiom: "main article a:has-text('Open the lesson')",
    bedrock: "main article a:has-text('Open the lesson')",
    props: [...TYPE, ...FRAME, ...FILL, "color", "borderTopColor"],
  },
  // How the idea's lesson stands, above its stages: "Its lesson, Counting, is Incomplete".
  {
    id: "lesson state line",
    page: "concept",
    axiom: "main article [data-testid=lesson-state]",
    bedrock: "main article [data-testid=lesson-state]",
    props: [...TYPE, ...INK, "columnGap", "rowGap", "marginTop"],
  },
  {
    id: "connections label",
    page: "concept",
    // Exactly the first connection list: the five stages now sit above it, in a section of their own.
    axiom: "main article section[aria-labelledby=needs] h2",
    bedrock: "main article section h2 >> nth=0",
    props: [...TYPE, ...INK],
  },
  {
    id: "connections empty",
    page: "concept",
    axiom: "main article section[aria-labelledby=needs] p:has-text('Nothing')",
    bedrock: "main article section p:has-text('Nothing') >> nth=0",
    props: [...TYPE, ...INK],
  },
  {
    id: "connection row",
    page: "concept",
    axiom: "main article section li >> nth=0",
    bedrock: "main article section li >> nth=0",
    props: ["paddingTop", "paddingBottom", ...RULE_BELOW, "columnGap", "rowGap"],
  },
  {
    id: "connection link",
    page: "concept",
    axiom: "main article section li a >> nth=0",
    bedrock: "main article section li a >> nth=0",
    props: [...TYPE, ...INK],
  },
  {
    id: "connection status",
    page: "concept",
    axiom: "main article section[aria-labelledby=opens] li > span >> nth=0",
    bedrock: "main article section li [data-part=status-label] >> nth=0",
    props: [...TYPE, ...INK],
  },
  // A link under Connections, in Axiom's words, with its note beneath.
  {
    id: "link row",
    page: "links",
    axiom: "section[aria-labelledby=links] li:has(p + p) >> nth=0",
    bedrock: "section[aria-labelledby=links] li:has(p + p) >> nth=0",
    props: ["paddingTop", "paddingBottom", ...RULE_BELOW],
  },
  {
    id: "link words",
    page: "links",
    axiom: "section[aria-labelledby=links] li:has(p + p) p >> nth=0",
    bedrock: "section[aria-labelledby=links] li:has(p + p) p >> nth=0",
    props: [...TYPE, ...INK],
  },
  {
    id: "link note",
    page: "links",
    axiom: "section[aria-labelledby=links] li:has(p + p) p >> nth=1",
    bedrock: "section[aria-labelledby=links] li:has(p + p) p >> nth=1",
    props: [...TYPE, ...INK, "marginTop"],
  },
  // The design system's heading.
  {
    id: "design eyebrow",
    page: "design",
    axiom: "header p >> nth=0",
    bedrock: "main [data-part=eyebrow] >> nth=0",
    props: [...TYPE, ...INK, ...LEFT],
  },
  {
    id: "design title",
    page: "design",
    axiom: "h1",
    bedrock: "main h1",
    props: [...TYPE, ...INK, ...LEFT],
  },
  {
    id: "design lead",
    page: "design",
    axiom: "header p >> nth=1",
    bedrock: "main h1 + p",
    props: [...TYPE, ...INK, "maxWidth"],
  },
  // The Portfolio, before the first capstone.
  {
    id: "portfolio eyebrow",
    page: "portfolio",
    axiom: "main p.uppercase >> nth=0",
    bedrock: "main [data-part=eyebrow] >> nth=0",
    props: [...TYPE, ...INK, ...LEFT],
  },
  {
    id: "portfolio title",
    page: "portfolio",
    axiom: "main h1",
    bedrock: "main h1",
    props: [...TYPE, ...INK],
  },
  {
    id: "portfolio description",
    page: "portfolio",
    axiom: "main h1 + p",
    bedrock: "main h1 + p",
    props: [...TYPE, ...INK, "maxWidth"],
  },
  {
    id: "portfolio note",
    page: "portfolio",
    axiom: "[data-testid=portfolio-empty] p",
    bedrock: "[data-testid=portfolio-empty] p",
    props: [...TYPE, ...INK],
  },
  {
    id: "portfolio empty",
    page: "portfolio",
    axiom: "[data-testid=portfolio-empty]",
    bedrock: "[data-testid=portfolio-empty]",
    props: ["maxWidth"],
  },
  {
    id: "text link",
    page: "portfolio",
    axiom: "[data-testid=portfolio-empty] a",
    bedrock: "[data-testid=portfolio-empty] a",
    props: [...TYPE, "textDecorationLine"],
  },
  // A lesson.
  {
    id: "lesson bar",
    page: "lesson",
    axiom: "body header >> nth=0",
    bedrock: "[data-part=bar]",
    props: [],
  },
  {
    id: "lesson eyebrow",
    page: "lesson",
    axiom: "article header p >> nth=0",
    bedrock: "article header [data-part=eyebrow]",
    props: [...TYPE, ...INK],
  },
  {
    id: "lesson title",
    page: "lesson",
    axiom: "article h1",
    bedrock: "article h1",
    props: [...TYPE, ...INK],
  },
  {
    id: "lesson dek",
    page: "lesson",
    axiom: "article header p.text-lead",
    bedrock: "article header [data-part=lead]",
    props: [...TYPE, ...INK],
  },
  {
    id: "lesson text",
    page: "lesson",
    axiom: ".lesson-body > p >> nth=0",
    bedrock: ".lesson-body > p:not([data-part]):visible >> nth=0",
    props: [...TYPE, ...INK],
  },
  {
    id: "lesson heading",
    page: "lesson",
    axiom: ".lesson-body > h2 >> nth=0",
    bedrock: ".lesson-body > h2:not([data-part]) >> nth=0",
    props: [...TYPE, ...INK, "marginTop"],
  },
  {
    id: "question frame",
    page: "lesson",
    axiom: ".lesson-frame >> nth=0",
    bedrock: ".lesson-frame[data-question] >> nth=0",
    props: [
      "paddingTop",
      "paddingBottom",
      "paddingLeft",
      "borderTopWidth",
      "borderTopStyle",
      "borderLeftWidth",
      ...FILL,
    ],
  },
  {
    id: "question label",
    page: "lesson",
    axiom: ".lesson-frame > p.font-mono >> nth=0",
    bedrock: ".lesson-frame[data-question] h3 >> nth=0",
    props: [...TYPE, ...INK],
  },
  // The lesson's blocks: a principle, a question to try with its answer folded away, and where the lesson goes.
  {
    id: "principle frame",
    page: "lesson",
    axiom: `${block("Principle", "axiom")} >> nth=0`,
    bedrock: `${block("Principle", "bedrock")} >> nth=0`,
    props: [
      "paddingTop",
      "paddingBottom",
      "paddingLeft",
      "borderTopWidth",
      "borderTopStyle",
      "borderBottomWidth",
      "borderBottomStyle",
      ...FILL,
    ],
  },
  {
    id: "principle label",
    page: "lesson",
    axiom: `${block("Principle", "axiom")} > p >> nth=0`,
    bedrock: `${block("Principle", "bedrock")} > p >> nth=0`,
    props: [...TYPE, ...INK],
  },
  {
    id: "principle name",
    page: "lesson",
    axiom: `${block("Principle", "axiom")} > p > span >> nth=1`,
    bedrock: `${block("Principle", "bedrock")} > p > span >> nth=1`,
    props: [...TYPE, ...INK],
  },
  {
    id: "principle text",
    page: "lesson",
    axiom: `${block("Principle", "axiom")} > div > :first-child >> nth=0`,
    bedrock: `${block("Principle", "bedrock")} > div > :first-child >> nth=0`,
    props: [...TYPE, ...INK],
  },
  {
    id: "try it frame",
    page: "lesson",
    axiom: "section.lesson-frame:has(details) >> nth=0",
    bedrock: "section.lesson-frame:has([data-part=answer]) >> nth=0",
    props: ["paddingTop", "paddingBottom", "paddingLeft", ...RULE_ABOVE, ...RULE_BELOW, ...FILL],
  },
  {
    id: "try it label",
    page: "lesson",
    axiom: "section.lesson-frame:has(details) > p >> nth=0",
    bedrock: "section.lesson-frame:has([data-part=answer]) > p >> nth=0",
    props: [...TYPE, ...INK],
  },
  {
    id: "try it text",
    page: "lesson",
    axiom: "section.lesson-frame:has(details) > div > p >> nth=0",
    bedrock: "section.lesson-frame:has([data-part=answer]) > div > p >> nth=0",
    props: [...TYPE, ...INK],
  },
  {
    id: "show answer",
    page: "lesson",
    axiom: "section.lesson-frame details > summary >> nth=0",
    bedrock: "[data-part=answer] > summary >> nth=0",
    props: [...TYPE, "listStyleType", "cursor"],
  },
  {
    id: "where this goes frame",
    page: "lesson",
    axiom: `${block("Where this goes", "axiom")} >> nth=0`,
    bedrock: `${block("Where this goes", "bedrock")} >> nth=0`,
    props: ["paddingTop", "paddingBottom", "paddingLeft", ...RULE_ABOVE, ...RULE_BELOW, ...FILL],
  },
  {
    id: "where this goes label",
    page: "lesson",
    axiom: `${block("Where this goes", "axiom")} > p >> nth=0`,
    bedrock: `${block("Where this goes", "bedrock")} > p >> nth=0`,
    props: [...TYPE, ...INK],
  },
  {
    id: "where this goes text",
    page: "lesson",
    axiom: `${block("Where this goes", "axiom")} > div > p >> nth=0`,
    bedrock: `${block("Where this goes", "bedrock")} > div > p >> nth=0`,
    props: [...TYPE, ...INK],
  },
  {
    id: "where this goes name",
    page: "lesson",
    axiom: `${block("Where this goes", "axiom")} > div > p strong >> nth=0`,
    bedrock: `${block("Where this goes", "bedrock")} > div > p strong >> nth=0`,
    props: [...TYPE, ...INK],
  },
  // A theorem and its proof, closed by the end-of-proof mark.
  {
    id: "proof bar",
    page: "proof",
    axiom: "body header >> nth=0",
    bedrock: "[data-part=bar]",
    props: [],
  },
  {
    id: "theorem frame",
    page: "proof",
    axiom: `${block("Theorem", "axiom")} >> nth=0`,
    bedrock: `${block("Theorem", "bedrock")} >> nth=0`,
    props: [
      "paddingTop",
      "paddingBottom",
      "paddingLeft",
      "borderTopWidth",
      "borderTopStyle",
      "borderBottomWidth",
      "borderBottomStyle",
      ...FILL,
    ],
  },
  {
    id: "theorem label",
    page: "proof",
    axiom: `${block("Theorem", "axiom")} > p >> nth=0`,
    bedrock: `${block("Theorem", "bedrock")} > p >> nth=0`,
    props: [...TYPE, ...INK],
  },
  {
    id: "theorem name",
    page: "proof",
    axiom: `${block("Theorem", "axiom")} > p > span >> nth=1`,
    bedrock: `${block("Theorem", "bedrock")} > p > span >> nth=1`,
    props: [...TYPE, ...INK],
  },
  {
    id: "proof frame",
    page: "proof",
    axiom: `${block("Proof", "axiom")} >> nth=0`,
    bedrock: `${block("Proof", "bedrock")} >> nth=0`,
    props: ["paddingTop", "paddingBottom", "paddingLeft", ...RULE_ABOVE, ...RULE_BELOW, ...FILL],
  },
  {
    id: "proof label",
    page: "proof",
    axiom: `${block("Proof", "axiom")} > p >> nth=0`,
    bedrock: `${block("Proof", "bedrock")} > p >> nth=0`,
    props: [...TYPE, ...INK],
  },
  {
    id: "proof last line",
    page: "proof",
    axiom: `${block("Proof", "axiom")} > div > p:has(+ [aria-label='End of proof']) >> nth=0`,
    bedrock: `${block("Proof", "bedrock")} > div > p:has(+ [data-part=proof-end]) >> nth=0`,
    props: [...TYPE, ...INK],
  },
  {
    id: "proof end",
    page: "proof",
    axiom: `${block("Proof", "axiom")} [aria-label='End of proof'] >> nth=0`,
    bedrock: `${block("Proof", "bedrock")} [data-part=proof-end] >> nth=0`,
    props: [...TYPE, ...INK, "textAlign"],
  },
  // A mini-capstone, closed until its ideas are mastered.
  {
    id: "capstone bar",
    page: "capstone",
    axiom: "body header >> nth=0",
    bedrock: "[data-part=bar]",
    props: [],
  },
  {
    id: "capstone eyebrow",
    page: "capstone",
    axiom: "main article header p >> nth=0",
    bedrock: "main article header [data-part=eyebrow]",
    props: [...TYPE, ...INK],
  },
  {
    id: "capstone title",
    page: "capstone",
    axiom: "main article h1",
    bedrock: "main article h1",
    props: [...TYPE, ...INK],
  },
  {
    id: "capstone dek",
    page: "capstone",
    axiom: "main article header p.text-lead",
    bedrock: "main article header p.text-lead",
    props: [...TYPE, ...INK, "maxWidth"],
  },
  {
    id: "capstone meta",
    page: "capstone",
    axiom: "[data-testid=capstone-meta]",
    bedrock: "[data-testid=capstone-meta]",
    props: [...TYPE, ...INK],
  },
  {
    id: "brief section",
    page: "capstone",
    axiom: "main article section >> nth=0",
    bedrock: "main article section >> nth=0",
    props: ["paddingTop", ...RULE_ABOVE],
  },
  {
    id: "brief label",
    page: "capstone",
    axiom: "#brief",
    bedrock: "#brief",
    props: [...TYPE, ...INK],
  },
  {
    id: "brief text",
    page: "capstone",
    axiom: "[data-testid=brief] p >> nth=0",
    bedrock: "[data-testid=brief] p >> nth=0",
    props: [...TYPE, ...INK, "marginTop", "marginBottom"],
  },
  {
    id: "brief list",
    page: "capstone",
    axiom: "[data-testid=brief] ol >> nth=0",
    bedrock: "[data-testid=brief] ol >> nth=0",
    props: ["listStyleType", "paddingLeft", "marginTop"],
  },
  {
    id: "closed section",
    page: "capstone",
    axiom: "[data-testid=capstone-locked]",
    bedrock: "[data-testid=capstone-locked]",
    props: ["paddingTop", ...RULE_ABOVE],
  },
  {
    id: "closed title",
    page: "capstone",
    axiom: "[data-testid=capstone-locked] h2",
    bedrock: "[data-testid=capstone-locked] h2",
    props: [...TYPE, ...INK],
  },
  {
    id: "closed note",
    page: "capstone",
    axiom: "[data-testid=capstone-locked] p",
    bedrock: "[data-testid=capstone-locked] p",
    props: [...TYPE, ...INK, "maxWidth"],
  },
  {
    id: "closed link",
    page: "capstone",
    axiom: "[data-testid=capstone-locked] a",
    bedrock: "[data-testid=capstone-locked] a",
    props: [...TYPE, "textDecorationLine"],
  },
  // The tutor, opened from the Tutor tab in the top bar: a panel beside the page on a laptop,
  // a sheet over it below.
  {
    id: "tutor panel",
    page: "tutor",
    axiom: "[data-testid=tutor-panel]",
    bedrock: "[data-testid=tutor-panel]",
    props: [
      "width",
      "height",
      "borderTopWidth",
      "borderLeftWidth",
      "borderTopStyle",
      "borderLeftStyle",
      ...FILL,
    ],
  },
  {
    id: "tutor header",
    page: "tutor",
    axiom: "[data-testid=tutor-panel] header",
    bedrock: "[data-testid=tutor-panel] header",
    props: [...FRAME, ...RULE_BELOW],
  },
  {
    id: "tutor title",
    page: "tutor",
    axiom: "[data-testid=tutor-panel] h2",
    bedrock: "[data-testid=tutor-panel] h2",
    props: [...TYPE, ...INK],
  },
  {
    id: "tutor close",
    page: "tutor",
    axiom: "[data-testid=tutor-panel] header button",
    bedrock: "[data-testid=tutor-panel] header button",
    props: ["width", "height", "color", "borderTopLeftRadius"],
  },
  {
    id: "tutor mode line",
    page: "tutor",
    axiom: "[data-testid=tutor-mode]",
    bedrock: "[data-testid=tutor-mode]",
    props: [
      ...TYPE,
      ...INK,
      "paddingTop",
      "paddingRight",
      "paddingBottom",
      "paddingLeft",
      ...RULE_BELOW,
    ],
  },
  {
    id: "tutor empty note",
    page: "tutor",
    axiom: "[data-testid=tutor-panel] .overflow-y-auto > p >> nth=0",
    bedrock: "[data-testid=tutor-panel] .overflow-y-auto > p >> nth=0",
    props: [...TYPE, ...INK],
  },
  {
    id: "tutor message box",
    page: "tutor",
    axiom: "[data-testid=tutor-panel] textarea",
    bedrock: "[data-testid=tutor-panel] textarea",
    props: [...TYPE, ...INK, ...FRAME, "borderTopColor", ...FILL],
  },
  {
    id: "tutor maths note",
    page: "tutor",
    axiom: "[data-testid=tutor-panel] form span",
    bedrock: "[data-testid=tutor-panel] form span",
    props: [...TYPE, ...INK],
  },
  {
    id: "tutor ask button",
    page: "tutor",
    axiom: "[data-testid=tutor-panel] form button[type=submit]",
    bedrock: "[data-testid=tutor-panel] form button[type=submit]",
    props: [...TYPE, ...FRAME, ...FILL, "color"],
  },
];

/** Vertical gaps between neighbours, in pixels: the spacing scale in use. */
export const GAPS = [
  { id: "bar to eyebrow is the page's own", page: "home", skip: true },
  { id: "eyebrow to headline", page: "home", from: "home eyebrow", to: "home headline" },
  { id: "headline to lead", page: "home", from: "home headline", to: "home lead" },
  { id: "lead to button", page: "home", from: "home lead", to: "primary button" },
  { id: "button to status line", page: "home", from: "primary button", to: "status line" },
  { id: "sign-in eyebrow to title", page: "signIn", from: "sign-in eyebrow", to: "sign-in title" },
  { id: "sign-in title to lead", page: "signIn", from: "sign-in title", to: "sign-in lead" },
  { id: "label to input", page: "signIn", from: "field label", to: "text input" },
  { id: "input to button", page: "signIn", from: "text input", to: "submit button" },
  { id: "bar to page eyebrow", page: "settings", from: "page bar", to: "page eyebrow" },
  { id: "page eyebrow to title", page: "settings", from: "page eyebrow", to: "page title" },
  { id: "page title to first section", page: "settings", from: "page title", to: "section" },
  {
    id: "section label to content",
    page: "settings",
    from: "section label",
    to: "segmented option",
  },
  { id: "bar to lesson eyebrow", page: "lesson", from: "lesson bar", to: "lesson eyebrow" },
  { id: "lesson eyebrow to title", page: "lesson", from: "lesson eyebrow", to: "lesson title" },
  { id: "lesson title to dek", page: "lesson", from: "lesson title", to: "lesson dek" },
  { id: "principle label to text", page: "lesson", from: "principle label", to: "principle text" },
  { id: "try it label to text", page: "lesson", from: "try it label", to: "try it text" },
  {
    id: "where this goes label to text",
    page: "lesson",
    from: "where this goes label",
    to: "where this goes text",
  },
  { id: "proof last line to end", page: "proof", from: "proof last line", to: "proof end" },
  { id: "tutor header to mode line", page: "tutor", from: "tutor header", to: "tutor mode line" },
  { id: "map eyebrow to title", page: "map", from: "map eyebrow", to: "map title" },
  { id: "map title to description", page: "map", from: "map title", to: "map description" },
  { id: "map description to badge", page: "map", from: "map description", to: "badge" },
  { id: "badge to batch", page: "map", from: "badge", to: "batch eyebrow" },
  { id: "batch eyebrow to title", page: "map", from: "batch eyebrow", to: "batch title" },
  { id: "batch title to summary", page: "map", from: "batch title", to: "batch summary" },
  { id: "batch summary to list", page: "map", from: "batch summary", to: "map list" },
  { id: "concept eyebrow to title", page: "concept", from: "concept eyebrow", to: "concept title" },
  { id: "concept title to status", page: "concept", from: "concept title", to: "concept status" },
  { id: "concept status to lead", page: "concept", from: "concept status", to: "concept lead" },
  {
    id: "concept lead to button",
    page: "concept",
    from: "concept lead",
    to: "secondary link button",
  },
  {
    id: "concept button to connections",
    page: "concept",
    from: "secondary link button",
    to: "connections label",
  },
  {
    id: "connections label to list",
    page: "concept",
    from: "connections label",
    to: "connections empty",
  },
  { id: "link words to note", page: "links", from: "link words", to: "link note" },
  { id: "design eyebrow to title", page: "design", from: "design eyebrow", to: "design title" },
  { id: "design title to lead", page: "design", from: "design title", to: "design lead" },
  { id: "bar to capstone eyebrow", page: "capstone", from: "capstone bar", to: "capstone eyebrow" },
  {
    id: "capstone eyebrow to title",
    page: "capstone",
    from: "capstone eyebrow",
    to: "capstone title",
  },
  { id: "capstone title to dek", page: "capstone", from: "capstone title", to: "capstone dek" },
  { id: "capstone dek to meta", page: "capstone", from: "capstone dek", to: "capstone meta" },
  { id: "capstone meta to brief", page: "capstone", from: "capstone meta", to: "brief section" },
  { id: "brief label to text", page: "capstone", from: "brief label", to: "brief text" },
  { id: "closed title to note", page: "capstone", from: "closed title", to: "closed note" },
  { id: "closed note to link", page: "capstone", from: "closed note", to: "closed link" },
  {
    id: "portfolio eyebrow to title",
    page: "portfolio",
    from: "portfolio eyebrow",
    to: "portfolio title",
  },
  {
    id: "portfolio title to description",
    page: "portfolio",
    from: "portfolio title",
    to: "portfolio description",
  },
  {
    id: "portfolio description to note",
    page: "portfolio",
    from: "portfolio description",
    to: "portfolio note",
  },
  { id: "portfolio note to link", page: "portfolio", from: "portfolio note", to: "text link" },
].filter((gap) => !gap.skip);

/** Font names differ only by how each app loads Geist; compare the family. */
function family(value) {
  const first = value.split(",")[0].trim().replace(/['"]/g, "").toLowerCase();
  if (first.includes("mono")) return "geist mono";
  if (first.includes("geist")) return "geist";
  return first;
}

/** Measures every element of one page, in one app. */
export async function measure(page, pageName, app) {
  const results = {};
  for (const element of ELEMENTS.filter((e) => e.page === pageName)) {
    const locator = page.locator(element[app]).first();
    if ((await locator.count()) === 0) {
      results[element.id] = null;
      continue;
    }
    const styles = await locator.evaluate((node, props) => {
      const computed = getComputedStyle(node);
      const box = node.getBoundingClientRect();
      const out = { top: box.top, bottom: box.bottom };
      for (const prop of props.filter((p) => !p.startsWith("focus:"))) {
        out[prop] = prop === "left" ? `${Math.round(box.left)}px` : computed[prop];
      }
      const focusProps = props.filter((p) => p.startsWith("focus:"));
      if (focusProps.length > 0) {
        node.focus({ focusVisible: true });
        const focused = getComputedStyle(node);
        for (const prop of focusProps) out[prop] = focused[prop.slice("focus:".length)];
        node.blur();
      }
      return out;
    }, element.props);
    if (styles.fontFamily) styles.fontFamily = family(styles.fontFamily);
    results[element.id] = styles;
  }
  for (const gap of GAPS.filter((g) => g.page === pageName)) {
    const from = results[gap.from];
    const to = results[gap.to];
    results[`gap: ${gap.id}`] =
      from && to ? { gap: `${Math.round(to.top - from.bottom)}px` } : null;
  }
  for (const value of Object.values(results)) {
    if (value) {
      delete value.top;
      delete value.bottom;
    }
  }
  return results;
}
