/**
 * The graph rules, each shown to catch the mistake it exists for. A small
 * valid graph is built, then broken one way at a time.
 */
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadContent, splitFrontMatter, type Content, type LessonInfo } from "@/lib/content/load";
import type { Edge } from "@/lib/content/schema";
import { validateContent } from "@/lib/content/validate";

type Overrides = {
  concepts?: Array<{ id: string; batch?: string; root?: boolean }>;
  edges?: Edge[];
  lessons?: Array<Partial<LessonInfo> & { id: string; teaches: string[]; order: number }>;
  batches?: Content["batches"];
};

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
    ...l,
  }));
  return { batches, concepts, edges, lessons, problems: [] };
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
