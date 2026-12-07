/**
 * Traditional logic: the four categorical forms, which terms they
 * distribute, the square of opposition, syllogisms by mood and figure and
 * the rules that pick out the valid ones, and the Venn diagram test. Shared
 * by the figures and the question generators; the unit tests check every
 * part against brute force over every way three classes can be filled.
 */

export type Form = "A" | "E" | "I" | "O";
export const FORMS: Form[] = ["A", "E", "I", "O"];

export type Term = "S" | "P" | "M";
export type Prop = { form: Form; subject: Term; predicate: Term };

export const isUniversal = (f: Form) => f === "A" || f === "E";
export const isNegative = (f: Form) => f === "E" || f === "O";

/** Universals distribute their subject, and negatives distribute their predicate. */
export function distributes(f: Form) {
  return { subject: isUniversal(f), predicate: isNegative(f) };
}

/** True when the proposition distributes the term. */
export function distributesTerm(p: Prop, t: Term) {
  const d = distributes(p.form);
  return (p.subject === t && d.subject) || (p.predicate === t && d.predicate);
}

/** "All poets are dreamers", with the plural names of the terms. */
export function sentence(p: Prop, names: Record<Term, string>) {
  const [s, q] = [names[p.subject], names[p.predicate]];
  switch (p.form) {
    case "A":
      return `All ${s} are ${q}`;
    case "E":
      return `No ${s} are ${q}`;
    case "I":
      return `Some ${s} are ${q}`;
    default:
      return `Some ${s} are not ${q}`;
  }
}

// ---------------------------------------------------------------------------
// The square of opposition

export type Relation = "contradictories" | "contraries" | "subcontraries" | "subalterns";

export function relation(a: Form, b: Form): Relation | null {
  if (a === b) return null;
  const pair = [a, b].sort().join("");
  if (pair === "AO" || pair === "EI") return "contradictories";
  if (pair === "AE") return "contraries";
  if (pair === "IO") return "subcontraries";
  return "subalterns";
}

export const contradictory = (f: Form): Form => ({ A: "O", E: "I", I: "E", O: "A" })[f] as Form;

/** Whether a form is true of two classes, given which of S-and-P and S-not-P have members. */
function holds(f: Form, sp: boolean, sNotP: boolean) {
  return f === "A" ? !sNotP : f === "E" ? !sp : f === "I" ? sp : sNotP;
}

export type Value = "true" | "false" | "undetermined";

/**
 * What the square settles about each form when one is given as true or
 * false. Worked out from every way the two classes can be filled, with S
 * kept non-empty when existential import is assumed.
 */
export function squareFrom(given: Form, value: boolean, existentialImport: boolean) {
  const models: Array<[boolean, boolean]> = [];
  for (const sp of [false, true])
    for (const sNotP of [false, true]) {
      if (existentialImport && !sp && !sNotP) continue;
      if (holds(given, sp, sNotP) === value) models.push([sp, sNotP]);
    }
  const out = {} as Record<Form, Value>;
  for (const f of FORMS) {
    const vs = models.map(([sp, sNotP]) => holds(f, sp, sNotP));
    out[f] = vs.every(Boolean) ? "true" : vs.every((v) => !v) ? "false" : "undetermined";
  }
  return out;
}

const word = (v: boolean) => (v ? "true" : "false");

/** One step along the square from a form with a known value, if the relation settles it. */
function stepAlong(from: Form, v: boolean, to: Form): boolean | null {
  const r = relation(from, to);
  if (r === "contradictories") return !v;
  if (r === "contraries") return v ? false : null;
  if (r === "subcontraries") return v ? null : true;
  if (r === "subalterns") {
    if (isUniversal(from)) return v ? true : null;
    return v ? null : false;
  }
  return null;
}

const STEP_WORDS: Record<Relation, string> = {
  contradictories: "the contradictory of",
  contraries: "a contrary of",
  subcontraries: "a subcontrary of",
  subalterns: "a subaltern of",
};

/** Why a form has the value the square gives it, in a sentence fragment. */
export function squareReason(
  given: Form,
  value: boolean,
  target: Form,
  existentialImport: boolean,
): string {
  const usable = (from: Form, to: Form) =>
    existentialImport || relation(from, to) === "contradictories";
  const direct = usable(given, target) ? stepAlong(given, value, target) : null;
  if (direct !== null)
    return `${word(direct)}, as ${STEP_WORDS[relation(given, target)!]} a ${word(value)} ${given}`;
  const c = contradictory(given);
  const via = usable(c, target) ? stepAlong(c, !value, target) : null;
  if (via !== null)
    return `${word(via)}, as ${STEP_WORDS[relation(c, target)!]} the ${c}, which is ${word(!value)}`;
  return existentialImport
    ? "undetermined: it may be true or false"
    : "undetermined: without existential import only the contradictory is settled";
}

// ---------------------------------------------------------------------------
// Syllogisms

export type Figure = 1 | 2 | 3 | 4;
export const FIGURES: Figure[] = [1, 2, 3, 4];
export type Mood = [Form, Form, Form];

export type Syllogism = { major: Prop; minor: Prop; conclusion: Prop };

/** The syllogism of a mood in a figure, in the letters S, P and M. */
export function syllogism([a, b, c]: Mood, figure: Figure): Syllogism {
  const majorFlip = figure === 2 || figure === 4;
  const minorFlip = figure === 3 || figure === 4;
  return {
    major: majorFlip
      ? { form: a, subject: "P", predicate: "M" }
      : { form: a, subject: "M", predicate: "P" },
    minor: minorFlip
      ? { form: b, subject: "M", predicate: "S" }
      : { form: b, subject: "S", predicate: "M" },
    conclusion: { form: c, subject: "S", predicate: "P" },
  };
}

/** The figure of a syllogism, from where its middle term stands. */
export function figureOf(s: Syllogism): Figure {
  const majorSubject = s.major.subject === "M";
  const minorSubject = s.minor.subject === "M";
  if (majorSubject && !minorSubject) return 1;
  if (!majorSubject && !minorSubject) return 2;
  if (majorSubject && minorSubject) return 3;
  return 4;
}

export const RULES = [
  "The middle term is distributed at least once",
  "No term is distributed in the conclusion that is not distributed in its premise",
  "Not both premises are negative",
  "A negative premise goes with a negative conclusion, and only with one",
  "Two universal premises do not give a particular conclusion",
] as const;

/** Which of the five rules the syllogism keeps, in order. */
export function rulesKept(s: Syllogism): boolean[] {
  const { major, minor, conclusion } = s;
  const middle = distributesTerm(major, "M") || distributesTerm(minor, "M");
  const majorOk = !distributesTerm(conclusion, "P") || distributesTerm(major, "P");
  const minorOk = !distributesTerm(conclusion, "S") || distributesTerm(minor, "S");
  const negatives = [major, minor].filter((p) => isNegative(p.form)).length;
  return [
    middle,
    majorOk && minorOk,
    negatives < 2,
    negatives > 0 === isNegative(conclusion.form),
    !(isUniversal(major.form) && isUniversal(minor.form) && !isUniversal(conclusion.form)),
  ];
}

/** The fifteen forms valid outright, by their medieval names. */
export const VALID_NAMES: Record<string, string> = {
  "AAA-1": "Barbara",
  "EAE-1": "Celarent",
  "AII-1": "Darii",
  "EIO-1": "Ferio",
  "EAE-2": "Cesare",
  "AEE-2": "Camestres",
  "EIO-2": "Festino",
  "AOO-2": "Baroco",
  "IAI-3": "Disamis",
  "AII-3": "Datisi",
  "OAO-3": "Bocardo",
  "EIO-3": "Ferison",
  "AEE-4": "Camenes",
  "IAI-4": "Dimaris",
  "EIO-4": "Fresison",
};

/** The nine more forms that are valid when every class has members. */
export const IMPORT_NAMES: Record<string, string> = {
  "AAI-1": "Barbari",
  "EAO-1": "Celaront",
  "EAO-2": "Cesaro",
  "AEO-2": "Camestros",
  "AAI-3": "Darapti",
  "EAO-3": "Felapton",
  "AAI-4": "Bramantip",
  "AEO-4": "Camenos",
  "EAO-4": "Fesapo",
};

export const formName = (mood: Mood, figure: Figure) => `${mood.join("")}-${figure}`;

// ---------------------------------------------------------------------------
// Venn diagrams

/** A region of three circles: bit 4 for S, 2 for P and 1 for M. */
export type Region = number;
export const REGIONS: Region[] = [7, 6, 5, 4, 3, 2, 1, 0];
const BIT: Record<Term, number> = { S: 4, P: 2, M: 1 };

export const inside = (r: Region, t: Term) => (r & BIT[t]) !== 0;

/** "S and P, not M", for a region. */
export function regionName(r: Region) {
  const ins = (["S", "P", "M"] as Term[]).filter((t) => inside(r, t));
  const outs = (["S", "P", "M"] as Term[]).filter((t) => !inside(r, t));
  if (ins.length === 0) return "outside all three";
  const list = (ts: Term[]) =>
    ts.length === 1 ? ts[0] : `${ts.slice(0, -1).join(", ")} and ${ts.at(-1)}`;
  return outs.length ? `${list(ins)}, not ${outs.join(" or ")}` : "all three";
}

/** The two regions a proposition speaks of: those it says are empty (A, E) or not (I, O). */
export function regionsOf(p: Prop): Region[] {
  const wantPredicate = p.form === "E" || p.form === "I";
  return REGIONS.filter((r) => inside(r, p.subject) && inside(r, p.predicate) === wantPredicate);
}

/** A cross in one region, or on the line between two. */
export type Cross = Region[];

export type Drawing = { order: Prop[]; shaded: Region[]; crosses: Cross[] };

/** Draws the premises, universals first, as the lesson's rules say. */
export function draw(premises: Prop[], upTo = premises.length): Drawing {
  const order = [
    ...premises.filter((p) => isUniversal(p.form)),
    ...premises.filter((p) => !isUniversal(p.form)),
  ];
  const shaded = new Set<Region>();
  const crosses: Cross[] = [];
  for (const p of order.slice(0, upTo)) {
    if (isUniversal(p.form)) regionsOf(p).forEach((r) => shaded.add(r));
    else crosses.push(regionsOf(p).filter((r) => !shaded.has(r)));
  }
  return { order, shaded: REGIONS.filter((r) => shaded.has(r)), crosses };
}

export type VennVerdict = "valid" | "open" | "on-line" | "no-cross";

/** Whether the drawing of the premises already shows the conclusion, and if not, why not. */
export function vennVerdict(d: Drawing, conclusion: Prop): VennVerdict {
  const need = regionsOf(conclusion);
  if (isUniversal(conclusion.form))
    return need.every((r) => d.shaded.includes(r)) ? "valid" : "open";
  if (d.crosses.some((c) => c.length > 0 && c.every((r) => need.includes(r)))) return "valid";
  if (d.crosses.some((c) => c.some((r) => need.includes(r)))) return "on-line";
  return "no-cross";
}

/** The premises of a syllogism, major first. */
export const premisesOf = (s: Syllogism) => [s.major, s.minor];
