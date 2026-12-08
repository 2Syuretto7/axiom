/**
 * Axiom's whole plan, from counting to graduate level, as Bedrock's
 * content/curriculum.ts holds Bedrock's: the four stages, the courses of
 * each subject (lib/content/syllabus.ts, from the build plan), and the
 * batches they are written in, in order. The batches written so far are
 * linked to their lessons; the rest are planned.
 *
 * A batch is about a dozen concepts in two strands, mathematics and
 * philosophy, side by side, as the plan's Batch 1 is: unit 1 of M0.1 with
 * unit 1 of P0.1. `planBatches` lays out the rest by one rule, stage by
 * stage: each batch takes whole units in the plan's order, a mathematics unit
 * and then a philosophy unit in turn, each the first whose course
 * requirements (and the unit before it) are already placed, until it holds
 * at least BATCH_CONCEPTS concepts. When one strand has nothing ready, the
 * other carries on alone. The written batches come first, as written; the
 * rule reproduces them (tests/unit/curriculum.test.ts), so the next batch
 * to write is the first planned one.
 *
 * Concepts are counted as the plan lists them in a unit, by its commas (or
 * by its semicolons, where a concept has commas of its own, as "not, and,
 * or" does), so the count is a guide to size, not a list of lessons.
 */
import { MATHEMATICS, PHILOSOPHY, STAGES, type Course, type Subject } from "./syllabus";

export { MATHEMATICS, PHILOSOPHY, STAGES, STAGE_CAPSTONES } from "./syllabus";
export type { Course, Requirement, Subject, SyllabusUnit } from "./syllabus";

/** About how many concepts a batch holds: Foundations 1 has 13, in 13 lessons. */
export const BATCH_CONCEPTS = 12;

/** A unit by its course and number, such as "M0.1.1" for unit 1 of M0.1. */
export type UnitId = string;

export type Batch = {
  /** Position in the whole plan, from 1. */
  number: number;
  /** "foundations-1", as in content/graph; planned ones follow the same pattern. */
  id: string;
  /** "Foundations 1", "Lower undergraduate 3". */
  title: string;
  stage: 0 | 1 | 2 | 3;
  units: UnitId[];
  status: "written" | "planned";
  /** The lessons of a written batch, in teaching order (content/lessons/<id>/). */
  lessons: string[];
};

/**
 * The batches written so far, in order, with their units and lessons. A new
 * batch is added here when its graph and lessons are written, with the units
 * the plan gives it (the first planned batch).
 */
export const WRITTEN: { id: string; units: UnitId[]; lessons: string[] }[] = [
  {
    id: "foundations-1",
    units: ["M0.1.1", "P0.1.1"],
    lessons: [
      "f1.counting",
      "f1.statements",
      "f1.addition",
      "f1.connectives",
      "f1.place-value",
      "f1.subtraction",
      "f1.arguments",
      "f1.multiplication",
      "f1.validity",
      "f1.division",
      "f1.even-odd",
      "f1.counterexamples",
      "f1.definitions",
    ],
  },
  {
    id: "foundations-2",
    units: ["M0.1.2", "P0.1.2"],
    lessons: [
      "f2.laws",
      "f2.distributive",
      "f2.soundness",
      "f2.zero-one",
      "f2.conditionals",
      "f2.order",
      "f2.powers",
      "f2.deduction",
      "f2.induction",
      "f2.squares",
      "f2.strength",
      "f2.best-explanation",
      "f2.analogy",
    ],
  },
  {
    id: "foundations-3",
    units: ["M0.1.3", "P0.1.3"],
    lessons: [
      "f3.factors",
      "f3.fallacies",
      "f3.divisibility",
      "f3.primes",
      "f3.equivocation",
      "f3.false-dilemma",
      "f3.factorisation",
      "f3.hcf",
      "f3.lcm",
      "f3.begging",
      "f3.euclid",
      "f3.slippery-slope",
      "f3.correlation",
      "f3.source",
      "f3.straw-man",
    ],
  },
  {
    id: "foundations-4",
    units: ["M0.1.4", "P0.1.4"],
    lessons: [
      "f4.negatives",
      "f4.ambiguity",
      "f4.use-mention",
      "f4.number-line",
      "f4.adding",
      "f4.charity",
      "f4.multiplying",
      "f4.hidden-premises",
      "f4.absolute-value",
      "f4.argument-mapping",
      "f4.reconstruction",
      "f4.evidence",
    ],
  },
  {
    id: "foundations-5",
    units: ["M0.1.5", "P0.3.1"],
    lessons: [
      "f5.fractions",
      "f5.philosophy",
      "f5.equivalent",
      "f5.analysis",
      "f5.comparing",
      "f5.adding-fractions",
      "f5.thought-experiments",
      "f5.multiplying-fractions",
      "f5.rationals",
      "f5.intuitions",
      "f5.decimals",
      "f5.repeating",
      "f5.equilibrium",
      "f5.percentages",
      "f5.ratio",
      "f5.reading",
      "f5.essay",
    ],
  },
  {
    id: "foundations-6",
    units: ["M0.1.6", "P0.3.2"],
    lessons: [
      "f6.inequalities",
      "f6.trolley",
      "f6.socrates",
      "f6.euthyphro",
      "f6.rounding",
      "f6.sorites",
      "f6.theseus",
      "f6.magnitude",
      "f6.zeno",
      "f6.irrational",
      "f6.cave",
      "f6.dream",
    ],
  },
  {
    id: "foundations-7",
    units: ["M0.2.1", "P0.2.1", "M0.2.2"],
    lessons: [
      "f7.truth-tables",
      "f7.conditional",
      "f7.biconditional",
      "f7.symbolising",
      "f7.tautologies",
      "f7.table-test",
      "f7.equivalence",
      "f7.negation",
      "f7.short-table",
      "f7.contrapositive",
      "f7.necessary-sufficient",
      "f7.predicates",
      "f7.quantifiers",
      "f7.nested",
      "f7.negating-quantifiers",
      "f7.math-english",
    ],
  },
  {
    id: "foundations-8",
    units: ["M0.2.3", "P0.2.2", "M0.2.4"],
    lessons: [
      "f8.direct-proof",
      "f8.contrapositive-proof",
      "f8.contradiction",
      "f8.cases",
      "f8.disproof",
      "f8.existence",
      "f8.constructive",
      "f8.induction",
      "f8.recursive",
      "f8.strong-induction",
      "f8.well-ordering",
      "f8.induction-errors",
      "f8.categorical",
      "f8.square",
      "f8.syllogisms",
      "f8.venn",
    ],
  },
  {
    id: "foundations-9",
    units: ["M0.3.1", "M0.3.2"],
    lessons: [
      "f9.sets",
      "f9.subsets",
      "f9.operations",
      "f9.venn-sets",
      "f9.power-set",
      "f9.products",
      "f9.russell",
      "f9.relations",
      "f9.properties",
      "f9.equivalence",
      "f9.partitions",
      "f9.congruence",
      "f9.orders",
    ],
  },
  {
    id: "foundations-10",
    units: ["M0.3.3", "M0.3.4"],
    lessons: [
      "f10.functions",
      "f10.domain-range",
      "f10.injective",
      "f10.surjective",
      "f10.bijective",
      "f10.composition",
      "f10.inverses",
      "f10.images",
      "f10.finite",
      "f10.countable",
      "f10.diagonal",
      "f10.reals",
    ],
  },
];

export const COURSES: Course[] = [...MATHEMATICS, ...PHILOSOPHY];

const byCode = new Map(COURSES.map((course) => [course.code, course]));

export function course(code: string): Course {
  const found = byCode.get(code);
  if (!found) throw new Error(`No course ${code} in the syllabus`);
  return found;
}

export type PlannedUnit = {
  id: UnitId;
  course: Course;
  /** From 1, within its course. */
  number: number;
  title: string;
  covers: string;
  concepts: number;
};

/** How many concepts a unit lists, by the rule at the top of this file. */
export function conceptCount(covers: string): number {
  const separator = covers.includes(";") ? ";" : ",";
  let depth = 0;
  let count = 1;
  for (const ch of covers) {
    if (ch === "(") depth++;
    else if (ch === ")") depth--;
    else if (ch === separator && depth === 0) count++;
  }
  return count;
}

/** Every unit of the plan, course by course in the plan's order. */
export const UNITS: PlannedUnit[] = COURSES.flatMap((c) =>
  c.units.map((u, i) => ({
    id: `${c.code}.${i + 1}`,
    course: c,
    number: i + 1,
    title: u.title,
    covers: u.covers,
    concepts: conceptCount(u.covers),
  })),
);

const unitById = new Map(UNITS.map((u) => [u.id, u]));

export function unit(id: UnitId): PlannedUnit {
  const found = unitById.get(id);
  if (!found) throw new Error(`No unit ${id} in the syllabus`);
  return found;
}

const courseDone = (c: Course, placed: ReadonlySet<UnitId>) =>
  c.units.every((_, i) => placed.has(`${c.code}.${i + 1}`));

/** Whether a unit may be taught once these units are placed: its course's requirements, and the unit before it. */
export function unitReady(u: PlannedUnit, placed: ReadonlySet<UnitId>): boolean {
  if (u.number > 1 && !placed.has(`${u.course.code}.${u.number - 1}`)) return false;
  return u.course.requires.every((r) => {
    if ("anyOf" in r) {
      const done = COURSES.filter(
        (c) =>
          c.stage === 3 &&
          c.subject === u.course.subject &&
          c.code !== u.course.code &&
          courseDone(c, placed),
      );
      return done.length >= r.count;
    }
    if (r.units) {
      const [from, to] = r.units;
      for (let n = from; n <= to; n++) if (!placed.has(`${r.course}.${n}`)) return false;
      return true;
    }
    return courseDone(course(r.course), placed);
  });
}

const STRANDS: Subject[] = ["mathematics", "philosophy"];

const titleOf = (stage: number, n: number) => `${STAGES[stage].title} ${n}`;
const idOf = (stage: number, n: number) =>
  `${STAGES[stage].title.toLowerCase().replace(/ /g, "-")}-${n}`;

/**
 * Every batch of the plan, in order: the written ones as written, then the
 * rest laid out by the rule at the top of this file. With no written
 * batches, the rule lays out the whole plan.
 */
export function planBatches(written: typeof WRITTEN = WRITTEN): Batch[] {
  const placed = new Set<UnitId>();
  const batches: Batch[] = [];
  const perStage = [0, 0, 0, 0];

  for (const w of written) {
    const stage = unit(w.units[0]).course.stage;
    perStage[stage]++;
    batches.push({
      number: batches.length + 1,
      id: w.id,
      title: titleOf(stage, perStage[stage]),
      stage,
      units: [...w.units],
      status: "written",
      lessons: [...w.lessons],
    });
    for (const id of w.units) placed.add(id);
  }

  for (const { number: stage } of STAGES) {
    const waiting = new Map(
      STRANDS.map((s) => [
        s,
        UNITS.filter(
          (u) => u.course.stage === stage && u.course.subject === s && !placed.has(u.id),
        ),
      ]),
    );
    while (STRANDS.some((s) => waiting.get(s)!.length > 0)) {
      const units: UnitId[] = [];
      let size = 0;
      let turn = 0;
      while (size < BATCH_CONCEPTS) {
        const order = [STRANDS[turn % 2], STRANDS[(turn + 1) % 2]];
        let picked: { strand: Subject; u: PlannedUnit } | null = null;
        for (const strand of order) {
          const u = waiting.get(strand)!.find((candidate) => unitReady(candidate, placed));
          if (u) {
            picked = { strand, u };
            break;
          }
        }
        if (!picked) break;
        const list = waiting.get(picked.strand)!;
        list.splice(list.indexOf(picked.u), 1);
        placed.add(picked.u.id);
        units.push(picked.u.id);
        size += picked.u.concepts;
        turn = STRANDS.indexOf(picked.strand) + 1;
      }
      if (units.length === 0) {
        const left = STRANDS.flatMap((s) => waiting.get(s)!.map((u) => u.id));
        throw new Error(`Stage ${stage} cannot go on: nothing among ${left.join(", ")} is ready`);
      }
      perStage[stage]++;
      batches.push({
        number: batches.length + 1,
        id: idOf(stage, perStage[stage]),
        title: titleOf(stage, perStage[stage]),
        stage: stage as Batch["stage"],
        units,
        status: "planned",
        lessons: [],
      });
    }
  }
  return batches;
}

/** The whole plan, in order. */
export const BATCHES: Batch[] = planBatches();

/** The first batch still to write. */
export function nextBatch(batches: Batch[] = BATCHES): Batch | undefined {
  return batches.find((b) => b.status === "planned");
}
