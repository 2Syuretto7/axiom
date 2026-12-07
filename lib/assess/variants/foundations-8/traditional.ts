/**
 * Generators for Foundations 8's traditional logic: categorical
 * propositions, the square of opposition, syllogisms and Venn diagram tests.
 * Each builds its sentences from classes of people and works its answer out
 * with the rules the lessons teach; the independent solvers read the
 * sentences back and decide by brute force over every way the classes could
 * be filled.
 */
import type { Generator } from "../types";
import { choose, integer } from "../foundations-1/shared";
import { draw as retry } from "../foundations-7/sentences";
import {
  FIGURES,
  FORMS,
  distributesTerm,
  draw,
  figureOf,
  isUniversal,
  premisesOf,
  regionsOf,
  relation,
  rulesKept,
  sentence,
  syllogism,
  vennVerdict,
  type Form,
  type Mood,
  type Prop,
  type Term,
} from "@/lib/assess/logic/categorical";

/** Classes of people: singular, plural, and the singular with its article. */
const CLASSES: Array<[string, string, string]> = [
  ["poet", "poets", "a poet"],
  ["dreamer", "dreamers", "a dreamer"],
  ["banker", "bankers", "a banker"],
  ["painter", "painters", "a painter"],
  ["sailor", "sailors", "a sailor"],
  ["doctor", "doctors", "a doctor"],
  ["singer", "singers", "a singer"],
  ["farmer", "farmers", "a farmer"],
  ["student", "students", "a student"],
  ["athlete", "athletes", "an athlete"],
  ["gardener", "gardeners", "a gardener"],
  ["writer", "writers", "a writer"],
  ["teacher", "teachers", "a teacher"],
  ["traveller", "travellers", "a traveller"],
  ["musician", "musicians", "a musician"],
  ["climber", "climbers", "a climber"],
  ["cook", "cooks", "a cook"],
  ["reader", "readers", "a reader"],
  ["voter", "voters", "a voter"],
  ["engineer", "engineers", "an engineer"],
];

type Rng = Parameters<Generator["make"]>[0];

/** Distinct classes, as many as asked for. */
function classes(rng: Rng, n: number) {
  return rng.shuffle([...CLASSES]).slice(0, n);
}

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

// ---------------------------------------------------------------------------
// Categorical propositions

export const FORM_OPTIONS: Record<Form, string> = {
  A: "A: all $S$ are $P$",
  E: "E: no $S$ are $P$",
  I: "I: some $S$ are $P$",
  O: "O: some $S$ are not $P$",
};

type Wording = (s: [string, string, string], p: [string, string, string]) => string;

/** Ordinary ways of saying each form, and the standard form each comes to. */
const WORDINGS: Record<Form, Array<{ say: Wording; note: string }>> = {
  A: [
    { say: (s, p) => `All ${s[1]} are ${p[1]}`, note: "It is already in standard form." },
    { say: (s, p) => `Every ${s[0]} is ${p[2]}`, note: '"Every" speaks of all of them.' },
    { say: (s, p) => `Each ${s[0]} is ${p[2]}`, note: '"Each" speaks of all of them.' },
    { say: (s, p) => `Only ${p[1]} are ${s[1]}`, note: '"Only" turns the sentence round.' },
  ],
  E: [
    { say: (s, p) => `No ${s[1]} are ${p[1]}`, note: "It is already in standard form." },
    { say: (s, p) => `No ${s[0]} is ${p[2]}`, note: '"No" with a singular says the same.' },
    {
      say: (s, p) => `Nothing that is ${s[2]} is ${p[2]}`,
      note: '"Nothing that is" denies it of every one of them.',
    },
  ],
  I: [
    { say: (s, p) => `Some ${s[1]} are ${p[1]}`, note: "It is already in standard form." },
    { say: (s, p) => `There are ${s[1]} who are ${p[1]}`, note: '"There are" means some.' },
    { say: (s, p) => `At least one ${s[0]} is ${p[2]}`, note: '"Some" means at least one.' },
  ],
  O: [
    { say: (s, p) => `Some ${s[1]} are not ${p[1]}`, note: "It is already in standard form." },
    {
      say: (s, p) => `Not every ${s[0]} is ${p[2]}`,
      note: '"Not every" denies the A, and the denial of an A is an O.',
    },
    {
      say: (s, p) => `Not all ${s[1]} are ${p[1]}`,
      note: '"Not all" denies the A, and the denial of an A is an O.',
    },
    {
      say: (s, p) => `There are ${s[1]} who are not ${p[1]}`,
      note: '"There are" means some.',
    },
  ],
};

export const DISTRIBUTION_OPTIONS = {
  subject: "The subject only",
  predicate: "The predicate only",
  both: "Both terms",
  neither: "Neither term",
};

const standard = (form: Form, s: string, p: string) =>
  sentence({ form, subject: "S", predicate: "P" }, { S: s, P: p, M: "" });

export const CATEGORICAL: Record<string, Generator> = {
  "f8.categorical.form": {
    version: "1",
    make(rng) {
      const form = rng.pick(FORMS);
      const [s, p] = classes(rng, 2);
      const w = rng.pick(WORDINGS[form]);
      const said = w.say(s, p);
      return {
        prompt: `Which form is "${said}" in standard form?`,
        answer: choose(Object.values(FORM_OPTIONS), FORM_OPTIONS[form]),
        hints: [
          "Put it in standard form first. Is it universal or particular, affirmative or negative?",
        ],
        solution: `**${form}**: ${lower(standard(form, s[1], p[1]))}. ${w.note}`,
        params: { form, s: s[1], p: p[1], said },
      };
    },
  },

  "f8.categorical.distribution": {
    version: "1",
    make(rng) {
      const { form, s, p } = retry(
        () => {
          const [s, p] = classes(rng, 2);
          return { form: rng.pick(FORMS), s, p };
        },
        (x) => !(x.form === "A" && x.s[1] === "poets" && x.p[1] === "dreamers"),
      );
      const said = standard(form, s[1], p[1]);
      const key = { A: "subject", E: "both", I: "neither", O: "predicate" }[form] as
        "subject" | "both" | "neither" | "predicate";
      const why = {
        A: `It is an A, which speaks of every one of the ${s[1]} but not of every one of the ${p[1]}.`,
        E: `It is an E, which shuts every one of the ${s[1]} out of the ${p[1]}, and every one of the ${p[1]} out of the ${s[1]}.`,
        I: `It is an I, which speaks of at least one of the ${s[1]}, and says nothing about all of either class.`,
        O: `It is an O, which says some of the ${s[1]} are shut out of the whole class of ${p[1]}, and says nothing about all of the ${s[1]}.`,
      }[form];
      return {
        prompt: `Which terms does "${said}" distribute?`,
        answer: choose(Object.values(DISTRIBUTION_OPTIONS), DISTRIBUTION_OPTIONS[key]),
        hints: ["Universals distribute their subject, and negatives their predicate."],
        solution: `**${DISTRIBUTION_OPTIONS[key]}.** ${why}`,
        params: { form, s: s[1], p: p[1] },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// The square of opposition

export const RELATION_OPTIONS = {
  contradictories: "Contradictories",
  contraries: "Contraries",
  subcontraries: "Subcontraries",
  subalterns: "Subalterns",
};

const RELATION_WHY = {
  contradictories: "They are negations of each other: exactly one is true.",
  contraries: "They cannot both be true, but they can both be false.",
  subcontraries: "They cannot both be false, but they can both be true.",
  subalterns:
    "If the universal is true, so is the particular below it; if the particular is false, so is the universal above it.",
};

export const CORNER_OPTIONS: Record<Form, string> = {
  A: "The A form",
  E: "The E form",
  I: "The I form",
  O: "The O form",
};

/** From each corner and value, the one other form whose value is sure to be the one asked about, and why. */
const SETTLED: Array<{ given: Form; value: boolean; asked: boolean; answer: Form; why: string }> = [
  {
    given: "A",
    value: true,
    asked: true,
    answer: "I",
    why: "A true A makes its subaltern, the I, true; the E and the O are false.",
  },
  {
    given: "E",
    value: true,
    asked: true,
    answer: "O",
    why: "A true E makes its subaltern, the O, true; the A and the I are false.",
  },
  {
    given: "I",
    value: true,
    asked: false,
    answer: "E",
    why: "A true I makes its contradictory, the E, false. The A and the O are undetermined.",
  },
  {
    given: "O",
    value: true,
    asked: false,
    answer: "A",
    why: "A true O makes its contradictory, the A, false. The E and the I are undetermined.",
  },
  {
    given: "A",
    value: false,
    asked: true,
    answer: "O",
    why: "A false A makes its contradictory, the O, true. The E and the I are undetermined.",
  },
  {
    given: "E",
    value: false,
    asked: true,
    answer: "I",
    why: "A false E makes its contradictory, the I, true. The A and the O are undetermined.",
  },
  {
    given: "I",
    value: false,
    asked: false,
    answer: "A",
    why: "A false I makes the E, its contradictory, true, and the O, the E's subaltern, true; the A, the O's contradictory, is false.",
  },
  {
    given: "O",
    value: false,
    asked: false,
    answer: "E",
    why: "A false O makes the A, its contradictory, true, and the I, the A's subaltern, true; the E, the I's contradictory, is false.",
  },
];

export const SQUARE: Record<string, Generator> = {
  "f8.square.relation": {
    version: "1",
    make(rng) {
      const { a, b, s, p } = retry(
        () => {
          const [a, b] = rng.shuffle([...FORMS]).slice(0, 2);
          const [s, p] = classes(rng, 2);
          return { a, b, s, p };
        },
        (x) => !(x.a === "A" && x.b === "E" && x.s[1] === "poets" && x.p[1] === "dreamers"),
      );
      const r = relation(a, b)!;
      return {
        prompt: `What relation do "${standard(a, s[1], p[1])}" and "${standard(b, s[1], p[1])}" stand in?`,
        answer: choose(Object.values(RELATION_OPTIONS), RELATION_OPTIONS[r]),
        hints: ["Name the form of each. Where do the two forms sit on the square?"],
        solution: `**${RELATION_OPTIONS[r]}**: an ${a} and an ${b}. ${RELATION_WHY[r]}`,
        params: { a, b, s: s[1], p: p[1] },
      };
    },
  },

  "f8.square.settled": {
    version: "1",
    make(rng) {
      const c = rng.pick(SETTLED);
      const [s, p] = classes(rng, 2);
      const v = c.value ? "true" : "false";
      const asked = c.asked ? "true" : "false";
      return {
        prompt: `If "${standard(c.given, s[1], p[1])}" is ${v}, which of the other three forms, with the same terms, is sure to be ${asked}?`,
        answer: choose(Object.values(CORNER_OPTIONS), CORNER_OPTIONS[c.answer]),
        hints: [
          `Start with the contradictory of the ${c.given}, then follow the sides of the square.`,
        ],
        solution: `**${CORNER_OPTIONS[c.answer]}**, "${lower(standard(c.answer, s[1], p[1]))}". ${c.why}`,
        params: { given: c.given, value: v, s: s[1], p: p[1] },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Syllogisms and Venn diagrams

const MOODS: Mood[] = FORMS.flatMap((a) =>
  FORMS.flatMap((b) => FORMS.map((c) => [a, b, c] as Mood)),
);

type Named = Record<Term, string>;

/** A syllogism written out with three classes, major premise first. */
function written(mood: Mood, figure: (typeof FIGURES)[number], names: Named) {
  const s = syllogism(mood, figure);
  return {
    s,
    text: `"${sentence(s.major, names)}. ${sentence(s.minor, names)}. So ${lower(sentence(s.conclusion, names))}."`,
  };
}

function names(rng: Rng): Named {
  const [s, p, m] = classes(rng, 3);
  return { S: s[1], P: p[1], M: m[1] };
}

export const FIGURE_OPTIONS = ["Figure 1", "Figure 2", "Figure 3", "Figure 4"];

const MIDDLE_PLACE = {
  1: "the subject of the major premise and the predicate of the minor",
  2: "the predicate of both premises",
  3: "the subject of both premises",
  4: "the predicate of the major premise and the subject of the minor",
};

export const VERDICT_OPTIONS = {
  valid: "Valid",
  middle: "Invalid, as the middle term is never distributed",
  illicit: "Invalid, as a term is distributed in the conclusion but not in its premise",
  negatives: "Invalid, as both premises are negative",
};

const verdictOf = (kept: boolean[]): keyof typeof VERDICT_OPTIONS | null => {
  const broken = kept.flatMap((k, i) => (k ? [] : [i]));
  if (broken.length === 0) return "valid";
  if (broken.length !== 1) return null;
  return (["middle", "illicit", "negatives"] as const)[broken[0]] ?? null;
};

export const VENN_OPTIONS = {
  valid: "Valid, as the conclusion is already drawn",
  open: "Invalid, as a region the conclusion needs shaded is left open",
  "on-line": "Invalid, as the cross the conclusion needs is on a line",
  "no-cross": "Invalid, as no cross is in the region the conclusion needs",
};

const VENN_WHY = {
  valid: "Drawing the premises, universals first, already draws the conclusion",
  open: "The premises leave part of the region the conclusion needs empty unshaded: room for a counterexample",
  "on-line":
    "The particular premise's cross falls on a line, so it may be on the wrong side of the region the conclusion needs",
  "no-cross": "Nothing in the premises puts a cross in the region the conclusion needs",
};

const say = (p: Prop, n: Named) => `"${sentence(p, n)}"`;

export const SYLLOGISMS: Record<string, Generator> = {
  "f8.syllogisms.figure": {
    version: "1",
    make(rng) {
      const mood = rng.pick(MOODS);
      const figure = rng.pick(FIGURES);
      const n = names(rng);
      const { s, text } = written(mood, figure, n);
      const f = figureOf(s);
      return {
        prompt: `${text} What is its figure?`,
        answer: choose(FIGURE_OPTIONS, `Figure ${f}`),
        hints: [
          "Find the middle term, the one not in the conclusion. Where does it stand in each premise?",
        ],
        solution: `**Figure ${f}.** The middle term, ${n.M}, is ${MIDDLE_PLACE[f]}. The form is ${mood.join("")}-${f}.`,
        params: { mood: mood.join(""), figure, ...n },
      };
    },
  },

  "f8.syllogisms.verdict": {
    version: "1",
    make(rng) {
      const want = rng.pick(Object.keys(VERDICT_OPTIONS) as Array<keyof typeof VERDICT_OPTIONS>);
      const { mood, figure } = retry(
        () => ({ mood: rng.pick(MOODS), figure: rng.pick(FIGURES) }),
        (x) => verdictOf(rulesKept(syllogism(x.mood, x.figure))) === want,
      );
      const n = names(rng);
      const { s, text } = written(mood, figure, n);
      const illicitMajor = distributesTerm(s.conclusion, "P") && !distributesTerm(s.major, "P");
      const why = {
        valid: `${mood.join("")}-${figure} keeps all five rules: the middle term, ${n.M}, is distributed, no term is distributed in the conclusion without being distributed in its premise, and the negatives match.`,
        middle: `The middle term, ${n.M}, is not distributed in ${say(s.major, n)} or in ${say(s.minor, n)}, so the premises may speak of different ${n.M}.`,
        illicit: illicitMajor
          ? `The conclusion distributes ${n.P}, but ${say(s.major, n)} does not: the illicit major. The conclusion says more about all ${n.P} than the premises did.`
          : `The conclusion distributes ${n.S}, but ${say(s.minor, n)} does not: the illicit minor. The conclusion says more about all ${n.S} than the premises did.`,
        negatives: `Both ${say(s.major, n)} and ${say(s.minor, n)} are negative, so neither links its class to the ${n.M}, and nothing links the ${n.S} to the ${n.P}.`,
      }[want];
      return {
        prompt: `${text} Is it valid?`,
        answer: choose(Object.values(VERDICT_OPTIONS), VERDICT_OPTIONS[want]),
        hints: [
          "Find the middle term and check whether either premise distributes it. Then check the conclusion's terms.",
        ],
        solution: `**${VERDICT_OPTIONS[want]}.** ${why}`,
        params: { mood: mood.join(""), figure, ...n },
      };
    },
  },
};

export const VENN: Record<string, Generator> = {
  "f8.venn.shaded": {
    version: "1",
    make(rng) {
      const n = names(rng);
      const { first, second } = retry(
        () => {
          const [a, b, c] = rng.shuffle(["S", "P", "M"] as Term[]);
          const one: Prop = { form: rng.pick(["A", "E"] as Form[]), subject: a, predicate: b };
          const other = rng.int(0, 1) ? ([a, c] as const) : ([c, a] as const);
          const two: Prop = {
            form: rng.pick(["A", "E"] as Form[]),
            subject: other[0],
            predicate: other[1],
          };
          return { first: one, second: two };
        },
        () => true,
      );
      const shaded = new Set([...regionsOf(first), ...regionsOf(second)]);
      const both = regionsOf(first).filter((r) => regionsOf(second).includes(r)).length;
      const draws = (p: Prop) =>
        p.form === "A"
          ? `shades the part of ${n[p.subject]} outside ${n[p.predicate]}`
          : `shades the overlap of ${n[p.subject]} and ${n[p.predicate]}`;
      return {
        prompt: `Three circles stand for ${n.S}, ${n.P} and ${n.M}. Once ${say(first, n)} and ${say(second, n)} are drawn, how many of the eight regions are shaded?`,
        answer: integer(shaded.size),
        hints: ["Each premise shades two regions. Do they shade any region twice?"],
        solution: `${say(first, n)} ${draws(first)}, and ${say(second, n)} ${draws(second)}: two regions each, split by the third circle. ${
          both
            ? `They share $${both}$ region, so $4 - ${both} = ${shaded.size}$ regions are shaded.`
            : `They share none, so $${shaded.size}$ regions are shaded.`
        }`,
        params: { first: sentence(first, n), second: sentence(second, n) },
      };
    },
  },

  "f8.venn.verdict": {
    version: "1",
    make(rng) {
      const want = rng.pick(Object.keys(VENN_OPTIONS) as Array<keyof typeof VENN_OPTIONS>);
      const { mood, figure } = retry(
        () => ({ mood: rng.pick(MOODS), figure: rng.pick(FIGURES) }),
        (x) => {
          const s = syllogism(x.mood, x.figure);
          return vennVerdict(draw(premisesOf(s)), s.conclusion) === want;
        },
      );
      const n = names(rng);
      const { s, text } = written(mood, figure, n);
      const universalFirst = isUniversal(s.major.form) || !isUniversal(s.minor.form);
      return {
        prompt: `${text} What does a Venn diagram of the premises show?`,
        answer: choose(Object.values(VENN_OPTIONS), VENN_OPTIONS[want]),
        hints: [
          `Draw ${universalFirst ? say(s.major, n) : say(s.minor, n)} first, then the other premise. Then look at the region the conclusion needs.`,
        ],
        solution: `**${VENN_OPTIONS[want]}.** ${VENN_WHY[want]}, for ${say(s.conclusion, n)}.`,
        params: { mood: mood.join(""), figure, ...n },
      };
    },
  },
};
