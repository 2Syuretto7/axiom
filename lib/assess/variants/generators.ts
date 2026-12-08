/**
 * Every code generator, by the id of the item template it varies. A template
 * with a generator never needs the AI for fresh variants.
 */
import { ADDITION, DIVISION, MULTIPLICATION, SUBTRACTION } from "./foundations-1/arithmetic";
import { COUNTING } from "./foundations-1/counting";
import { EVEN_ODD } from "./foundations-1/even-odd";
import { LOGIC_1 } from "./foundations-1/logic";
import { PLACE_VALUE } from "./foundations-1/place-value";
import { DISTRIBUTIVE, LAWS, ORDER, POWERS_2, SQUARES, ZERO_ONE } from "./foundations-2/arithmetic";
import { LOGIC_2 } from "./foundations-2/logic";
import {
  DIVISIBILITY,
  EUCLID,
  FACTORISATION,
  FACTORS,
  HCF,
  LCM,
  PRIMES,
} from "./foundations-3/numbers";
import { REASONING_3 } from "./foundations-3/reasoning";
import {
  ABSOLUTE_VALUE,
  ADDING,
  MULTIPLYING,
  NEGATIVES,
  NUMBER_LINE,
} from "./foundations-4/integers";
import { AMBIGUITY, ARGUMENT_MAPPING, EVIDENCE, USE_MENTION } from "./foundations-4/reading";
import {
  ADDING_FRACTIONS,
  COMPARING,
  EQUIVALENT,
  FRACTIONS,
  MULTIPLYING_FRACTIONS,
} from "./foundations-5/fractions";
import { DECIMALS, PERCENTAGES, RATIO, RATIONALS, REPEATING } from "./foundations-5/numbers";
import { INEQUALITIES, IRRATIONAL, MAGNITUDE, ROUNDING } from "./foundations-6/order";
import {
  BICONDITIONAL,
  CONDITIONAL,
  EQUIVALENCE,
  NEGATION,
  TABLE_TEST,
  TAUTOLOGIES,
  TRUTH_TABLES,
} from "./foundations-7/logic";
import { CONTRAPOSITIVE, SHORT_TABLE } from "./foundations-7/forms";
import {
  NECESSARY_SUFFICIENT,
  NEGATING_QUANTIFIERS,
  NESTED,
  PREDICATES,
  QUANTIFIERS,
} from "./foundations-7/quantifiers";
import { CONSTRUCTIVE, EXISTENCE, INDUCTION } from "./foundations-8/existence";
import {
  INDUCTION_ERRORS,
  RECURSIVE,
  STRONG_INDUCTION,
  WELL_ORDERING,
} from "./foundations-8/recursion";
import {
  CASES,
  CONTRADICTION,
  CONTRAPOSITIVE_PROOF,
  DIRECT_PROOF,
  DISPROOF,
} from "./foundations-8/techniques";
import { CATEGORICAL, SQUARE, SYLLOGISMS, VENN } from "./foundations-8/traditional";
import {
  POWER_SET,
  PRODUCTS,
  RUSSELL,
  SET_OPERATIONS,
  SETS,
  SUBSETS,
  VENN_COUNTING,
} from "./foundations-9/sets";
import {
  CONGRUENCE,
  EQUIVALENCE_CLASSES,
  ORDERS,
  PARTITIONS,
  PROPERTIES,
  RELATIONS,
} from "./foundations-9/relations";
import {
  BIJECTIVE,
  COMPOSITION,
  DOMAIN_RANGE,
  FUNCTIONS,
  IMAGES,
  INJECTIVE,
  INVERSES,
  SURJECTIVE,
} from "./foundations-10/functions";
import { COUNTABLE, DIAGONAL, FINITE, REALS } from "./foundations-10/size";
import { seeded } from "./random";
import type { Generator, VariantBody } from "./types";

export const GENERATORS: Record<string, Generator> = {
  ...COUNTING,
  ...ADDITION,
  ...PLACE_VALUE,
  ...SUBTRACTION,
  ...MULTIPLICATION,
  ...DIVISION,
  ...EVEN_ODD,
  ...LOGIC_1,
  ...LAWS,
  ...DISTRIBUTIVE,
  ...ORDER,
  ...POWERS_2,
  ...SQUARES,
  ...ZERO_ONE,
  ...LOGIC_2,
  ...FACTORS,
  ...PRIMES,
  ...DIVISIBILITY,
  ...FACTORISATION,
  ...HCF,
  ...LCM,
  ...EUCLID,
  ...REASONING_3,
  ...NEGATIVES,
  ...NUMBER_LINE,
  ...ADDING,
  ...MULTIPLYING,
  ...ABSOLUTE_VALUE,
  ...AMBIGUITY,
  ...USE_MENTION,
  ...ARGUMENT_MAPPING,
  ...EVIDENCE,
  ...FRACTIONS,
  ...EQUIVALENT,
  ...COMPARING,
  ...ADDING_FRACTIONS,
  ...MULTIPLYING_FRACTIONS,
  ...RATIONALS,
  ...DECIMALS,
  ...REPEATING,
  ...PERCENTAGES,
  ...RATIO,
  ...INEQUALITIES,
  ...ROUNDING,
  ...MAGNITUDE,
  ...IRRATIONAL,
  ...TRUTH_TABLES,
  ...CONDITIONAL,
  ...BICONDITIONAL,
  ...TAUTOLOGIES,
  ...TABLE_TEST,
  ...EQUIVALENCE,
  ...NEGATION,
  ...SHORT_TABLE,
  ...CONTRAPOSITIVE,
  ...NECESSARY_SUFFICIENT,
  ...PREDICATES,
  ...QUANTIFIERS,
  ...NESTED,
  ...NEGATING_QUANTIFIERS,
  ...DIRECT_PROOF,
  ...CONTRAPOSITIVE_PROOF,
  ...CONTRADICTION,
  ...CASES,
  ...DISPROOF,
  ...EXISTENCE,
  ...CONSTRUCTIVE,
  ...INDUCTION,
  ...RECURSIVE,
  ...STRONG_INDUCTION,
  ...WELL_ORDERING,
  ...INDUCTION_ERRORS,
  ...CATEGORICAL,
  ...SQUARE,
  ...SYLLOGISMS,
  ...VENN,
  ...SETS,
  ...SUBSETS,
  ...SET_OPERATIONS,
  ...VENN_COUNTING,
  ...POWER_SET,
  ...PRODUCTS,
  ...RUSSELL,
  ...RELATIONS,
  ...PROPERTIES,
  ...EQUIVALENCE_CLASSES,
  ...PARTITIONS,
  ...CONGRUENCE,
  ...ORDERS,
  ...FUNCTIONS,
  ...DOMAIN_RANGE,
  ...INJECTIVE,
  ...SURJECTIVE,
  ...BIJECTIVE,
  ...COMPOSITION,
  ...INVERSES,
  ...IMAGES,
  ...FINITE,
  ...COUNTABLE,
  ...DIAGONAL,
  ...REALS,
};

/** Generators every idea has on its quick (fluency) questions, unless it says below why not. */
export const MIN_GENERATORS = 2;

/**
 * Ideas with fewer generators than that, and why. Their quick questions
 * are about English passages, not numbers or formulas, so a fresh one needs
 * fresh sentences: the nightly variants write those, and an independent
 * pass checks each before it is served (lib/variants/).
 */
export const FEWER_GENERATORS: Record<string, string> = {
  "f1.arguments":
    "Picking out a premise or a conclusion is reading an English passage, and a fresh question needs a fresh passage.",
  "f2.analogy": "Every quick question weighs an analogy written in English.",
  "f2.best-explanation":
    "Every quick question weighs rival explanations of a situation described in English.",
  "f2.conditionals":
    "One generator, for truth tables. The other quick questions turn English conditionals into converses, contrapositives and 'only if' forms.",
  "f2.induction":
    "One generator, for estimating from a sample. The other quick questions pick out an inductive argument, or what refuted one, from sentences about the world.",
  "f2.soundness":
    "Every quick question asks whether the premises of an English argument are true of the world.",
  "f2.strength": "Every quick question weighs the evidence in an English argument.",
  "f3.begging": "Every quick question finds the circle in an argument written in English.",
  "f3.correlation":
    "One generator, for rhythms that coincide. The other quick questions name the rival explanation of a claim about the world.",
  "f3.equivocation":
    "Every quick question finds the word that shifts meaning in an English argument.",
  "f3.fallacies": "Every quick question names the flaw in an argument written in English.",
  "f3.false-dilemma":
    "One generator, for a dilemma that leaves out a remainder. The other quick questions sort English sentences into contraries and contradictories.",
  "f3.source": "Every quick question weighs who said something and why, in English.",
  "f3.straw-man": "Every quick question compares an argument with its English restatement.",
  "f4.argument-mapping":
    "One generator, for counting the reasons that survive when premises fall. The other quick questions read the structure of arguments written in English.",
  "f4.charity": "Every quick question chooses between readings of something said in English.",
  "f4.hidden-premises":
    "Every quick question finds the unstated premise of an argument written in English.",
  "f4.reconstruction": "Every quick question sorts the parts of a passage written in English.",
  "f5.philosophy":
    "Every quick question sorts questions written in English by their kind or their branch of philosophy.",
  "f5.analysis":
    "Every quick question tests an analysis of a concept against a case described in English.",
  "f5.thought-experiments":
    "Every quick question weighs an imagined case, described in English, against the claim it tests.",
  "f5.intuitions":
    "Every quick question weighs a judgement about a case, described in English, as evidence.",
  "f5.equilibrium":
    "Every quick question fits principles to judgements about cases written in English.",
  "f5.reading": "Every quick question reads the moves of a philosophical text written in English.",
  "f5.essay": "Every quick question judges the parts of a philosophical essay written in English.",
  "f6.trolley":
    "Every quick question weighs a case of saving some lives at the cost of others, described in English.",
  "f6.socrates": "Every quick question reads a step of a Socratic examination, written in English.",
  "f6.euthyphro":
    "Every quick question asks which way an explanation runs, between a fact and an approval described in English.",
  "f6.sorites":
    "Every quick question weighs a vague word, or a premise of the paradox, written in English.",
  "f6.theseus": "Every quick question reads a claim of sameness written in English.",
  "f6.zeno": "Every quick question reads a step of one of Zeno's arguments, written in English.",
  "f6.cave": "Every quick question reads Plato's story or his divided line, written in English.",
  "f6.dream": "Every quick question reads a step of Descartes's doubt, written in English.",
  "f7.symbolising":
    "Every quick question turns an English sentence into symbols, or reads symbols back into English.",
  "f7.math-english":
    "Every quick question reads a sentence of mathematical English for the quantifiers or the arrow it carries, written or hidden.",
};

export const hasGenerator = (templateId: string) => templateId in GENERATORS;

/** The variant a seed gives. The same seed always gives the same variant. */
export function generate(templateId: string, seed: number): VariantBody {
  const g = GENERATORS[templateId];
  if (!g) throw new Error(`No generator for ${templateId}`);
  return g.make(seeded(seed));
}
