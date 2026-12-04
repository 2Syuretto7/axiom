/**
 * The graph rules, each shown to catch the mistake it exists for. A small
 * valid graph is built, then broken one way at a time.
 */
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  loadContent,
  splitFrontMatter,
  type CapstoneInfo,
  type Content,
  type ItemInfo,
  type LessonInfo,
} from "@/lib/content/load";
import { capstoneFileSchema, itemSchema, type Edge } from "@/lib/content/schema";
import { lessonSections, splitLesson } from "@/lib/content/sections";
import { formatProblem, formatWarnings } from "@/lib/content/formats";
import { MIN_ITEMS_PER_CONCEPT, validateContent } from "@/lib/content/validate";

type Overrides = {
  concepts?: Array<{ id: string; batch?: string; root?: boolean }>;
  edges?: Edge[];
  lessons?: Array<Partial<LessonInfo> & { id: string; teaches: string[]; order: number }>;
  batches?: Content["batches"];
  items?: ItemInfo[];
  capstones?: CapstoneInfo[];
};

/** A valid item: a fluency sum by default. */
function item(o: Partial<ItemInfo> & { id: string; concept: string }): ItemInfo {
  return {
    also: [],
    mode: "fluency",
    difficulty: 0,
    seconds: 20,
    prompt: "What is $2 + 3$?",
    answer: { kind: "expression", expected: "5", form: "integer" },
    hints: [],
    solution: "Count on three from two.",
    file: "items.yaml",
    after: "First",
    ...o,
  };
}

/** A long answer (System Two): a proof graded against its rubric, with no clock. */
const longAnswer = (concept: string, id: string): ItemInfo =>
  item({
    id,
    concept,
    mode: "reasoning",
    seconds: undefined,
    prompt: "Prove that it is so.",
    answer: {
      kind: "written",
      genre: "proof",
      rubric: [
        { criterion: "strategy", guide: "Uses the right idea.", concepts: [] },
        { criterion: "conclusion", guide: "Draws the claim.", concepts: [] },
      ],
      alternatives: [],
      anchors: [
        {
          label: "right",
          answer: `Step one, on ${concept}.\nStep two.`,
          scores: { strategy: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "circular",
          answer: `${concept} is so because it is so.`,
          scores: { strategy: 0, conclusion: 0 },
          failsAt: 1,
          failure: "circular-step",
        },
        {
          label: "other",
          answer: `${concept} is not so at all.`,
          scores: { strategy: 0, conclusion: 0 },
          failsAt: 1,
          failure: "circular-step",
        },
      ],
    } as ItemInfo["answer"],
  });

/**
 * Enough items, in both modes and both Systems, for every concept of the
 * published batch b1: choices, short typed answers, and one long answer.
 */
const defaultItems = (concepts: string[]) =>
  concepts.flatMap((c) =>
    Array.from({ length: MIN_ITEMS_PER_CONCEPT }, (_, i) =>
      i === MIN_ITEMS_PER_CONCEPT - 1
        ? longAnswer(c, `${c}.i${i}`)
        : item({
            id: `${c}.i${i}`,
            concept: c,
            mode: i % 2 === 0 ? "fluency" : "reasoning",
            // A choice allows 15 to 45 s, a short typed answer 45 to 210 s.
            seconds: i % 2 === 0 ? 20 : 60,
          }),
    ),
  );

function build(o: Overrides = {}): Content {
  const batches = o.batches ?? [
    { id: "b1", title: "One", order: 1, status: "published" as const, summary: "The first batch." },
    { id: "b2", title: "Two", order: 2, status: "draft" as const, summary: "The second batch." },
  ];
  const conceptList = o.concepts ?? [
    { id: "a", root: true },
    { id: "b" },
    { id: "c" },
    { id: "d", batch: "b2" },
  ];
  const concepts = new Map(
    conceptList.map((c) => [
      c.id,
      {
        id: c.id,
        title: c.id,
        subject: "mathematics" as const,
        course: "M0.1",
        summary: "A concept for testing.",
        root: c.root ?? false,
        batch: c.batch ?? "b1",
      },
    ]),
  );
  const edges: Edge[] = o.edges ?? [
    { from: "a", to: "b", type: "requires" },
    { from: "b", to: "c", type: "requires" },
    { from: "c", to: "d", type: "requires" },
  ];
  const lessons: LessonInfo[] = (
    o.lessons ?? [
      { id: "la", teaches: ["a"], order: 1 },
      { id: "lb", teaches: ["b"], order: 2 },
      { id: "lc", teaches: ["c"], order: 3 },
    ]
  ).map((l) => ({
    title: l.id,
    batch: "b1",
    version: 1,
    minutes: 20,
    dek: "A lesson for testing.",
    file: `${l.id}.mdx`,
    sections: ["First", "Second", "In short"],
    ...l,
  }));
  const items =
    o.items ??
    defaultItems([...concepts.values()].filter((c) => c.batch === "b1").map((c) => c.id));
  return { batches, concepts, edges, lessons, items, capstones: o.capstones ?? [], problems: [] };
}

const problems = (o: Overrides) => validateContent(build(o));

describe("graph rules", () => {
  it("accept a valid graph", () => {
    expect(validateContent(build())).toEqual([]);
  });

  it("reject edges to unknown concepts", () => {
    expect(
      problems({ edges: [...build().edges, { from: "a", to: "zz", type: "revisits" }] }),
    ).toContainEqual("edge to unknown concept zz");
  });

  it("reject an edge from a concept to itself", () => {
    expect(
      problems({ edges: [...build().edges, { from: "b", to: "b", type: "revisits" }] }),
    ).toContainEqual("concept b has an edge to itself");
  });

  it("reject repeated edges", () => {
    const edges = build().edges;
    expect(problems({ edges: [...edges, edges[0]] })).toContainEqual(
      "edge a -> b (requires) appears twice",
    );
  });

  it("insist that roots are marked", () => {
    const p = problems({
      concepts: [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d", batch: "b2" }],
    });
    expect(p).toContainEqual("concept a has no prerequisites but is not marked root");
  });

  it("reject a root with prerequisites", () => {
    const p = problems({
      concepts: [
        { id: "a", root: true },
        { id: "b", root: true },
        { id: "c" },
        { id: "d", batch: "b2" },
      ],
    });
    expect(p).toContainEqual("concept b is marked root but has prerequisites");
  });

  it("reject requiring a concept from a later batch", () => {
    const p = problems({ edges: [...build().edges, { from: "d", to: "c", type: "requires" }] });
    expect(p).toContainEqual("c (b1) requires d from a later batch (b2)");
  });

  it("reject prerequisite loops", () => {
    const p = problems({ edges: [...build().edges, { from: "c", to: "b", type: "requires" }] });
    expect(p.some((x) => x.startsWith("prerequisites loop:"))).toBe(true);
  });

  it("reject a concept taught twice", () => {
    const lessons = [...build().lessons, { id: "lb2", teaches: ["b"], order: 4 }];
    expect(problems({ lessons })).toContainEqual("concept b is taught by both lb and lb2");
  });

  it("reject a lesson teaching an unknown concept", () => {
    const lessons = [...build().lessons, { id: "lx", teaches: ["x"], order: 4 }];
    expect(problems({ lessons })).toContainEqual("lesson lx teaches unknown concept x");
  });

  it("require a published batch to teach every concept", () => {
    const lessons = build().lessons.slice(0, 2);
    expect(problems({ lessons })).toContainEqual("published batch b1 has no lesson for c");
  });

  it("reject a lesson that comes before its prerequisites", () => {
    const lessons = [
      { id: "la", teaches: ["a"], order: 1 },
      { id: "lc", teaches: ["c"], order: 2 },
      { id: "lb", teaches: ["b"], order: 3 },
    ];
    expect(problems({ lessons })).toContainEqual(
      "lesson lc needs b, which is taught later or in the same lesson",
    );
  });

  it("reject two lessons in one position", () => {
    const lessons = [
      { id: "la", teaches: ["a"], order: 1 },
      { id: "lb", teaches: ["b"], order: 2 },
      { id: "lc", teaches: ["c"], order: 2 },
    ];
    expect(problems({ lessons })).toContainEqual("two lessons in b1 share position 2");
  });

  it("require consecutive lessons to share an edge, or carry a bridge", () => {
    const concepts = [{ id: "a", root: true }, { id: "b" }, { id: "c" }, { id: "d", batch: "b2" }];
    const edges: Edge[] = [
      { from: "a", to: "b", type: "requires" },
      { from: "a", to: "c", type: "requires" },
      { from: "c", to: "d", type: "requires" },
    ];
    expect(problems({ concepts, edges })).toContainEqual(
      "lesson lc shares no edge with the lesson before it (lb) and has no bridge",
    );
    const bridged = build({ concepts, edges });
    bridged.lessons[2].bridge = "Both build directly on a.";
    expect(validateContent(bridged)).toEqual([]);
  });
});

describe("item rules", () => {
  const base = defaultItems(["a", "b", "c"]);
  const withItem = (extra: ItemInfo) => problems({ items: [...base, extra] });

  it("reject an item defined twice", () => {
    expect(withItem(item({ id: "a.i0", concept: "a" }))).toContainEqual(
      "item a.i0 is defined twice",
    );
  });

  it("reject an item for an unknown concept", () => {
    expect(withItem(item({ id: "x", concept: "zz" }))).toContainEqual(
      "item x (items.yaml) practises unknown concept zz",
    );
  });

  it("only bring back concepts that came before", () => {
    expect(withItem(item({ id: "x", concept: "c", also: ["a"] }))).toEqual([]);
    expect(withItem(item({ id: "x", concept: "b", also: ["c"] }))).toContainEqual(
      "item x (items.yaml) brings back c, which is not a prerequisite of b",
    );
  });

  it("never ask the learner to explain or teach a lesson back", () => {
    for (const prompt of [
      "Explain the idea back to me in a paragraph.",
      "Teach this back to a friend.",
      "Say, in your own words, what a matching is.",
    ]) {
      expect(withItem(item({ id: "x", concept: "a", prompt }))).toContainEqual(
        "item x (items.yaml) asks the learner to explain or teach something back",
      );
    }
    expect(
      withItem(
        item({ id: "x", concept: "a", prompt: "Explain why the count comes out the same." }),
      ),
    ).toEqual([]);
  });

  it("reject a correct option that does not exist", () => {
    const answer = { kind: "choice" as const, options: ["Yes", "No"], correct: [2] };
    expect(withItem(item({ id: "x", concept: "a", answer }))).toContainEqual(
      "item x (items.yaml) marks an option that does not exist as correct",
    );
  });

  it("reject formulas that do not parse", () => {
    const answer = { kind: "validity" as const, premises: ["P ->"], conclusion: "Q" };
    expect(withItem(item({ id: "x", concept: "a", answer }))).toContainEqual(
      "item x (items.yaml) has a formula that does not parse: P ->",
    );
  });

  it("require enough items, in both modes, for a published batch", () => {
    const few = base.filter((i) => i.concept !== "b" || i.id === "b.i0");
    expect(problems({ items: few })).toEqual(
      expect.arrayContaining([
        `concept b has 1 items; a published batch needs ${MIN_ITEMS_PER_CONCEPT}`,
        "concept b has 0 reasoning items; a published batch needs 4",
      ]),
    );
    // Twelve items, but only four of them quick: System One needs five.
    const lopsided = base.map((i, n) =>
      i.concept === "b" && i.mode === "fluency" && n % 6 < 4
        ? { ...i, mode: "reasoning" as const, seconds: undefined }
        : i,
    );
    const quick = lopsided.filter((i) => i.concept === "b" && i.mode === "fluency").length;
    expect(quick).toBeLessThan(5);
    expect(problems({ items: lopsided })).toContainEqual(
      `concept b has ${quick} fluency items; a published batch needs 5`,
    );
    // Every idea needs a long answer too (System Two), not only short ones.
    const shortOnly = base.filter((i) => i.concept !== "b" || i.answer.kind !== "written");
    expect(problems({ items: [...shortOnly, item({ id: "b.extra", concept: "b" })] })).toEqual([
      "concept b has no long answer (a proof or a written argument); a published batch needs 1",
    ]);
    // A draft batch can be written a lesson at a time.
    expect(problems({ items: few.filter((i) => i.concept !== "d") })).not.toContainEqual(
      expect.stringContaining("concept d"),
    );
  });

  it("place each question just after a teaching section of its own lesson", () => {
    expect(withItem(item({ id: "x", concept: "b", after: "Second" }))).toEqual([]);
    expect(withItem(item({ id: "x", concept: "b", after: undefined }))).toContainEqual(
      "item x (items.yaml) does not say which lesson section it follows",
    );
    expect(withItem(item({ id: "x", concept: "b", after: "Third" }))).toContainEqual(
      'item x (items.yaml) follows section "Third", which lesson lb does not have',
    );
    expect(withItem(item({ id: "x", concept: "b", after: "In short" }))).toContainEqual(
      "item x (items.yaml) follows the last section of lesson lb; questions follow a teaching section",
    );
    // A draft batch can be written before its lessons, so its items may wait for a section.
    expect(withItem(item({ id: "x", concept: "d", after: undefined }))).toEqual([]);
    expect(withItem(item({ id: "x", concept: "d" }))).toContainEqual(
      'item x (items.yaml) follows section "First", but no lesson teaches d',
    );
  });

  it("need lesson headings a question can name", () => {
    const lessons = [
      { id: "la", teaches: ["a"], order: 1 },
      { id: "lb", teaches: ["b"], order: 2, sections: ["First", "Second", "Second", "In short"] },
      { id: "lc", teaches: ["c"], order: 3, sections: ["First", "Why $a + b$?", "In short"] },
    ];
    expect(problems({ lessons })).toEqual(
      expect.arrayContaining([
        'lesson lb has two sections called "Second"',
        'lesson lc section "Why $a + b$?" has markup in its heading',
      ]),
    );
  });

  it("need a target time of 15 to 45 s on fluency items, and refuse unknown fields", () => {
    const fluency = {
      id: "x",
      concept: "a",
      mode: "fluency",
      difficulty: 0,
      prompt: "What is two and three?",
      answer: { kind: "expression", expected: "5" },
      solution: "Count on three from two.",
    };
    expect(itemSchema.safeParse(fluency).success).toBe(false);
    expect(itemSchema.safeParse({ ...fluency, seconds: 15 }).success).toBe(true);
    // Every quick question allows 15 to 45 seconds: neither very short nor very long.
    expect(itemSchema.safeParse({ ...fluency, seconds: 45 }).success).toBe(true);
    expect(itemSchema.safeParse({ ...fluency, seconds: 10 }).success).toBe(false);
    expect(itemSchema.safeParse({ ...fluency, seconds: 60 }).success).toBe(false);
    expect(itemSchema.safeParse({ ...fluency, mode: "reasoning", seconds: 120 }).success).toBe(
      true,
    );
    expect(itemSchema.safeParse({ ...fluency, seconds: 15, explainBack: true }).success).toBe(
      false,
    );
  });

  it("check word answers: a term, each accepted form once", () => {
    const word = (expected: string, accept: string[] = []) =>
      problems({
        items: [
          ...defaultItems(["a", "b", "c"]),
          item({
            id: "a.word",
            concept: "a",
            mode: "reasoning",
            seconds: undefined,
            answer: { kind: "word", expected, accept },
          }),
        ],
      });
    expect(word("slippery slope", ["slippery-slope argument"])).toEqual([]);
    expect(word("...")).toEqual([expect.stringMatching(/empty word/)]);
    expect(word("one two three four five six seven")).toEqual([
      expect.stringMatching(/more than 6 words/),
    ]);
    expect(word("straw man", ["The straw-man."])).toEqual([
      expect.stringMatching(/same word twice/),
    ]);
  });

  it("keep named wrong answers to fluency typed items, each marked wrong", () => {
    const named = (o: Partial<ItemInfo>) =>
      problems({
        items: [...defaultItems(["a", "b", "c"]), item({ id: "a.named", concept: "a", ...o })],
      });
    expect(named({ wrong: ["4", "6", "23"] })).toEqual([]);
    // A sum left unworked is a mistake where a worked-out number is asked for.
    expect(named({ wrong: ["2+3"] })).toEqual([]);
    expect(named({ wrong: ["05"] })).toEqual([
      expect.stringMatching(/names "05" as wrong, but its marker accepts it/),
    ]);
    expect(named({ wrong: ["\\frac{"] })).toEqual([expect.stringMatching(/cannot read it/)]);
    expect(named({ wrong: ["4", "4"] })).toEqual([expect.stringMatching(/wrong answer twice/)]);
    expect(named({ wrong: ["4"], mode: "reasoning", seconds: undefined })).toEqual([
      expect.stringMatching(/only a fluency expression or word item/),
    ]);
    expect(
      named({
        wrong: ["b"],
        answer: { kind: "choice", options: ["a", "b", "c", "d"], correct: [0] },
      }),
    ).toEqual([expect.stringMatching(/only a fluency expression or word item/)]);
  });

  it("hold a rewritten batch to the question formats, and only warn elsewhere", () => {
    const breaking = [
      item({
        id: "a.three",
        concept: "a",
        answer: { kind: "choice", options: ["1", "2", "3"], correct: [0] },
      }),
      item({
        id: "a.two-right",
        concept: "a",
        answer: { kind: "choice", options: ["1", "2", "3", "4"], correct: [0, 1] },
      }),
      item({
        id: "a.table",
        concept: "a",
        answer: { kind: "truth-table", formula: "P \\land Q" },
      }),
      item({
        id: "a.slow-choice",
        concept: "a",
        mode: "reasoning",
        seconds: undefined,
        answer: { kind: "choice", options: ["1", "2", "3", "4"], correct: [0] },
      }),
      item({
        id: "a.odd-word",
        concept: "a",
        answer: { kind: "word", expected: "zugzwang", accept: [] },
      }),
      // Typed, but a choice of two in disguise.
      item({
        id: "a.yes-or-no",
        concept: "a",
        mode: "reasoning",
        seconds: undefined,
        answer: { kind: "word", expected: "No.", accept: [] },
      }),
    ];
    const content = build({ items: [...defaultItems(["a", "b", "c"]), ...breaking] });
    const messages = [
      /a\.three .* needs 4 options and one right answer \(it has 3 and 1\)/,
      /a\.two-right .* needs 4 options and one right answer \(it has 4 and 2\)/,
      /a\.table .* not a truth-table question/,
      /a\.slow-choice .* never a choice/,
      /a\.odd-word .* cannot make 4 options .* wrong/,
      /a\.yes-or-no .* not "No\.", which is a choice of two/,
    ].map((m) => expect.stringMatching(m));

    expect(validateContent(content, new Set())).toEqual([]);
    expect(formatWarnings(content, new Set())).toEqual(messages);
    expect(validateContent(content, new Set(["b1"]))).toEqual(messages);
    expect(formatWarnings(content, new Set(["b1"]))).toEqual([]);

    // A word with three named mistakes makes its four options.
    const named = build({
      items: [
        ...defaultItems(["a", "b", "c"]),
        item({
          id: "a.odd-word",
          concept: "a",
          answer: { kind: "word", expected: "zugzwang", accept: [] },
          wrong: ["stalemate", "checkmate", "zwischenzug"],
        }),
      ],
    });
    expect(validateContent(named, new Set(["b1"]))).toEqual([]);
  });

  describe("written items", () => {
    const rightAnchor = {
      label: "excellent",
      answer: "Step one.\nStep two.",
      scores: { strategy: 2, conclusion: 2 } as Record<string, 0 | 1 | 2>,
      failsAt: null,
    };
    const wrongAnchor = {
      label: "circular",
      answer: "It is so because it is so.",
      scores: { strategy: 0, conclusion: 0 } as Record<string, 0 | 1 | 2>,
      failsAt: 1,
      failure: "circular-step" as const,
    };
    const written = (o: Record<string, unknown> = {}) =>
      item({
        id: "w",
        concept: "c",
        mode: "reasoning",
        seconds: undefined,
        prompt: "Prove that it is so.",
        answer: {
          kind: "written",
          genre: "proof",
          rubric: [
            { criterion: "strategy", guide: "Uses the right idea.", concepts: ["a"] },
            { criterion: "conclusion", guide: "Draws the claim.", concepts: [] },
          ],
          alternatives: [],
          anchors: [
            rightAnchor,
            wrongAnchor,
            { ...wrongAnchor, label: "other", answer: "It is not so at all." },
          ],
          ...o,
        } as ItemInfo["answer"],
      });

    it("accept a rubric of shared criteria with anchors from right to wrong", () => {
      expect(withItem(written())).toEqual([]);
    });

    it("are long answers, System Two, with no clock, where short answers are timed", () => {
      // A short typed answer is System One: timed, 45 seconds to three and a half minutes.
      const short = item({ id: "a.short", concept: "a", mode: "reasoning", seconds: 90 });
      expect(formatProblem(short)).toBeNull();
      expect(formatProblem({ ...short, seconds: 45 })).toBeNull();
      expect(formatProblem({ ...short, seconds: 210 })).toBeNull();
      expect(formatProblem({ ...short, seconds: undefined })).toMatch(
        /is a short answer, System One, so it is timed: give it seconds, 45 to 210$/,
      );
      expect(formatProblem({ ...short, seconds: 30 })).toMatch(
        /so it allows 45 to 210 seconds, not 30$/,
      );
      expect(formatProblem({ ...short, seconds: 240 })).toMatch(/not 240$/);
      // A long answer is System Two: no clock at all.
      expect(formatProblem(written())).toBeNull();
      expect(formatProblem({ ...written(), seconds: 120 })).toBe(
        "is a long answer, System Two, so it has no clock: leave out seconds",
      );
    });

    it("use only the genre's shared criteria, once each", () => {
      const rubric = [
        { criterion: "strategy", guide: "Uses the right idea.", concepts: [] },
        { criterion: "charity", guide: "Reads it kindly.", concepts: [] },
        { criterion: "strategy", guide: "Again, the idea.", concepts: [] },
      ];
      const found = withItem(written({ rubric }));
      expect(found).toContainEqual(expect.stringContaining("uses criterion charity"));
      expect(found).toContainEqual("item w (items.yaml) uses a rubric criterion twice");
    });

    it("map criteria only to concepts the item builds on", () => {
      const rubric = [
        { criterion: "strategy", guide: "Uses the right idea.", concepts: ["zz"] },
        { criterion: "conclusion", guide: "Draws the claim.", concepts: [] },
      ];
      expect(withItem(written({ rubric }))).toContainEqual(
        "item w (items.yaml) maps criterion strategy to zz, which this item does not build on",
      );
    });

    it("mark every criterion in every anchor, at a line that exists", () => {
      const anchors = [
        rightAnchor,
        { ...wrongAnchor, scores: { strategy: 0 } },
        { ...wrongAnchor, label: "late", answer: "Only one line here.", failsAt: 4 },
      ];
      const found = withItem(written({ anchors }));
      expect(found).toContainEqual(
        'item w (items.yaml) anchor "circular" has no mark for conclusion',
      );
      expect(found).toContainEqual(
        'item w (items.yaml) anchor "late" fails at line 4, but has only 1 lines',
      );
    });

    it("need an anchor that is right and one that is not", () => {
      const allRight = [
        rightAnchor,
        { ...rightAnchor, label: "b", answer: "Another.\nRight." },
        { ...rightAnchor, label: "c", answer: "A third.\nRight." },
      ];
      expect(withItem(written({ anchors: allRight }))).toContainEqual(
        "item w (items.yaml) needs an anchor that is not yet right",
      );
      const allWrong = [
        wrongAnchor,
        { ...wrongAnchor, label: "b", answer: "It is not so at all." },
        {
          ...wrongAnchor,
          label: "c",
          answer: "Nothing follows here.",
        },
      ];
      expect(withItem(written({ anchors: allWrong }))).toContainEqual(
        "item w (items.yaml) needs an anchor that is right",
      );
    });

    it("be reasoning items, with three to five anchors", () => {
      expect(withItem({ ...written(), mode: "fluency", seconds: 30 })).toContainEqual(
        "item w (items.yaml) is written, so it must be a reasoning item",
      );
      const raw: Record<string, unknown> = { ...written() };
      delete raw.file;
      expect(itemSchema.safeParse(raw).success).toBe(true);
      const two = { ...(raw.answer as object), anchors: [rightAnchor, wrongAnchor] };
      expect(itemSchema.safeParse({ ...raw, answer: two }).success).toBe(false);
    });
  });

  describe("capstones", () => {
    const anchors = [
      {
        label: "right",
        answer: "First line.\nSecond line.",
        scores: { strategy: 2, conclusion: 2 },
      },
      {
        label: "wrong",
        answer: "It holds because it holds.",
        scores: { strategy: 0, conclusion: 0 },
        failsAt: 1,
        failure: "circular-step" as const,
      },
      {
        label: "half",
        answer: "Something, then nothing.",
        scores: { strategy: 1, conclusion: 0 },
        failsAt: 1,
        failure: "non-sequitur" as const,
      },
    ].map((a) => ({ failsAt: null, ...a, scores: a.scores as Record<string, 0 | 1 | 2> }));
    const part = (o: Record<string, unknown> = {}) => ({
      id: "p1",
      title: "Part one",
      prompt: "Prove that it is so.",
      answer: {
        kind: "written" as const,
        genre: "proof" as const,
        rubric: [
          { criterion: "strategy", guide: "Uses the right idea.", concepts: ["a", "b"] },
          { criterion: "conclusion", guide: "Draws the claim.", concepts: [] },
        ],
        alternatives: [],
        anchors,
      },
      solution: "It is so, by the idea.",
      ...o,
    });
    const capstone = (o: Partial<CapstoneInfo> = {}): CapstoneInfo => ({
      id: "m1",
      kind: "mini",
      title: "Mini one",
      batch: "b1",
      closes: ["b", "c"],
      minutes: 60,
      dek: "A capstone for testing.",
      brief: "Do the parts below.",
      parts: [part()],
      file: "m1.yaml",
      ...o,
    });
    const withCapstone = (...capstones: CapstoneInfo[]) => problems({ capstones });

    it("accept a capstone that closes earlier concepts and grades each part by a rubric", () => {
      expect(withCapstone(capstone())).toEqual([]);
    });

    it("close only concepts that exist, from its own batch or before", () => {
      const found = withCapstone(capstone({ closes: ["c", "zz", "d", "c"] }));
      expect(found).toContainEqual("capstone m1 (m1.yaml) closes unknown concept zz");
      expect(found).toContainEqual("capstone m1 (m1.yaml) closes d, from a later batch");
      expect(found).toContainEqual("capstone m1 (m1.yaml) closes a concept twice");
    });

    it("have an id of its own, and parts with ids of their own", () => {
      const found = withCapstone(
        capstone({ id: "a", parts: [part(), part()] }),
        capstone({ id: "a", parts: [part({ id: "p2" })] }),
      );
      expect(found).toContainEqual("capstone a is defined twice");
      expect(found).toContainEqual("capstone a (m1.yaml) has the id of a concept");
      expect(found).toContainEqual("capstone a (m1.yaml) has two parts called p1");
    });

    it("map criteria only to the concepts it closes and what they build on", () => {
      const strict = capstone({ closes: ["a"] });
      expect(withCapstone(strict)).toContainEqual(
        "capstone m1 (m1.yaml) part p1 maps criterion strategy to b, which this item does not build on",
      );
    });

    it("never repeat an anchored answer, so the grader's test set tells them apart", () => {
      const twice = capstone({ parts: [part(), part({ id: "p2" })] });
      expect(withCapstone(twice)).toContainEqual(
        'capstone m1 part p2 anchor "right" repeats an anchored answer of capstone m1 part p1',
      );
    });

    it("keep to the file's shape", () => {
      const { parts, ...rest } = capstone();
      const head: Record<string, unknown> = { ...rest };
      delete head.file;
      expect(capstoneFileSchema.safeParse({ capstone: head, parts }).success).toBe(true);
      expect(
        capstoneFileSchema.safeParse({ capstone: { ...head, kind: "huge" }, parts }).success,
      ).toBe(false);
      expect(capstoneFileSchema.safeParse({ capstone: head, parts: [] }).success).toBe(false);
    });
  });
});

describe("loading", () => {
  it("splits front matter from the body", () => {
    const { data, body } = splitFrontMatter("---\nid: x\norder: 2\n---\nHello.\n");
    expect(data).toEqual({ id: "x", order: 2 });
    expect(body).toBe("Hello.\n");
  });

  it("reports files that do not fit the schema", () => {
    const root = mkdtempSync(join(tmpdir(), "axiom-content-"));
    mkdirSync(join(root, "content/graph"), { recursive: true });
    mkdirSync(join(root, "content/lessons/b1"), { recursive: true });
    writeFileSync(
      join(root, "content/graph/b1.yaml"),
      "batch:\n  id: b1\n  title: One\n  order: 0\n",
    );
    writeFileSync(join(root, "content/lessons/b1/x.mdx"), "---\nid: X\n---\nBody\n");
    const loaded = loadContent(root);
    expect(loaded.problems.some((p) => p.startsWith("content/graph/b1.yaml"))).toBe(true);
    expect(
      loaded.problems.some((p) => p.startsWith("content/lessons/b1/x.mdx: front matter")),
    ).toBe(true);
  });
});

describe("lesson parts", () => {
  it("split a lesson at its section headings, outside code", () => {
    const body = [
      "Opening words.",
      "",
      "## First",
      "",
      "Text.",
      "",
      "```",
      "## Not a heading",
      "```",
      "",
      '## Four forms with "if"',
      "",
      "More.",
    ].join("\n");
    const parts = splitLesson(body);
    expect(parts.map((p) => p.heading)).toEqual([null, "First", 'Four forms with "if"']);
    expect(parts.map((p) => p.source).join("\n")).toBe(body);
    expect(lessonSections(body)).toEqual(["First", 'Four forms with "if"']);
    expect(splitLesson("## Only\n\nText.").map((p) => p.heading)).toEqual(["Only"]);
  });
});

describe("formulas", () => {
  it("fail the build on a LaTeX error instead of reaching the page", async () => {
    const { compileLesson } = await import("@/lib/content/mdx");
    await expect(compileLesson("Broken: $\\frac{1}$.")).rejects.toThrow();
    await expect(compileLesson("Unknown: $\\notamacro{x}$.")).rejects.toThrow();
  });

  it("know the shared macros", async () => {
    const { compileLesson } = await import("@/lib/content/mdx");
    await expect(compileLesson("$\\N = \\set{0, 1, 2}$ and $\\card{A}$.")).resolves.toBeTypeOf(
      "function",
    );
  });
});
