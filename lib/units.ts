// Units and lessons for each course that has been laid out. Sizes follow the material:
// a unit has as many lessons as its ideas need, and no count is fixed in advance. A lesson listed here but
// without a file in content/lessons/<course>/ is planned and not yet written.

export type PlannedLesson = { id: string; title: string };
export type Unit = { id: string; title: string; lessons: PlannedLesson[] };

export const units: Record<string, Unit[]> = {
  "C0.1": [
    {
      id: "U0.1.1",
      title: "Numbers and the four operations",
      lessons: [
        { id: "L0.1.1.1", title: "Counting and place value" },
        { id: "L0.1.1.2", title: "Addition and subtraction" },
        { id: "L0.1.1.3", title: "Multiplication and division" },
        { id: "L0.1.1.4", title: "Negative numbers and the integers" },
        { id: "L0.1.1.5", title: "Order of operations and the distributive law" },
      ],
    },
    {
      id: "U0.1.2",
      title: "Fractions, decimals, ratios and percentages",
      lessons: [
        { id: "L0.1.2.1", title: "Fractions as numbers" },
        { id: "L0.1.2.2", title: "Factors, primes and common divisors" },
        { id: "L0.1.2.3", title: "Equivalent fractions and lowest terms" },
        { id: "L0.1.2.4", title: "Arithmetic of fractions" },
        { id: "L0.1.2.5", title: "Decimals" },
        { id: "L0.1.2.6", title: "Ratio, rate and proportion" },
        { id: "L0.1.2.7", title: "Percentages" },
      ],
    },
    {
      id: "U0.1.3",
      title: "Powers and roots",
      lessons: [
        { id: "L0.1.3.1", title: "Powers and the laws of exponents" },
        { id: "L0.1.3.2", title: "Roots and fractional exponents" },
        { id: "L0.1.3.3", title: "Irrational numbers" },
        { id: "L0.1.3.4", title: "Scientific notation and estimation" },
      ],
    },
  ],
  "C0.2": [
    {
      id: "U0.2.1",
      title: "Expressions and identities",
      lessons: [
        { id: "L0.2.1.1", title: "Letters for numbers" },
        { id: "L0.2.1.2", title: "Simplifying and expanding" },
        { id: "L0.2.1.3", title: "Identities and special products" },
        { id: "L0.2.1.4", title: "Factorising" },
        { id: "L0.2.1.5", title: "Algebraic fractions" },
      ],
    },
    {
      id: "U0.2.2",
      title: "Linear and quadratic equations",
      lessons: [
        { id: "L0.2.2.1", title: "Solving linear equations" },
        { id: "L0.2.2.2", title: "Rearranging formulas and setting up equations" },
        { id: "L0.2.2.3", title: "Simultaneous linear equations" },
        { id: "L0.2.2.4", title: "Quadratic equations by factorising" },
        { id: "L0.2.2.5", title: "Completing the square and the quadratic formula" },
        { id: "L0.2.2.6", title: "Equations that reduce to quadratics" },
      ],
    },
    {
      id: "U0.2.3",
      title: "Inequalities",
      lessons: [
        { id: "L0.2.3.1", title: "The rules of order" },
        { id: "L0.2.3.2", title: "Linear inequalities and intervals" },
        { id: "L0.2.3.3", title: "Quadratic inequalities" },
        { id: "L0.2.3.4", title: "Absolute value" },
        { id: "L0.2.3.5", title: "Proving inequalities" },
      ],
    },
    {
      id: "U0.2.4",
      title: "Polynomials",
      lessons: [
        { id: "L0.2.4.1", title: "Polynomials and their arithmetic" },
        { id: "L0.2.4.2", title: "Dividing polynomials" },
        { id: "L0.2.4.3", title: "The remainder and factor theorems" },
        { id: "L0.2.4.4", title: "Finding roots" },
        { id: "L0.2.4.5", title: "The binomial theorem" },
      ],
    },
  ],
  "C0.3": [
    {
      id: "U0.3.1",
      title: "Axioms, congruence and parallels",
      lessons: [
        { id: "L0.3.1.1", title: "Points, lines and distance" },
        { id: "L0.3.1.2", title: "Angles" },
        { id: "L0.3.1.3", title: "Congruent triangles" },
        { id: "L0.3.1.4", title: "Inequalities in triangles" },
        { id: "L0.3.1.5", title: "Parallel lines" },
        { id: "L0.3.1.6", title: "Quadrilaterals and polygons" },
      ],
    },
    {
      id: "U0.3.2",
      title: "Similarity and Pythagoras",
      lessons: [
        { id: "L0.3.2.1", title: "Area" },
        { id: "L0.3.2.2", title: "Pythagoras' theorem" },
        { id: "L0.3.2.3", title: "The proportionality theorem" },
        { id: "L0.3.2.4", title: "Similar triangles" },
        { id: "L0.3.2.5", title: "Using similarity" },
      ],
    },
    {
      id: "U0.3.3",
      title: "Circles",
      lessons: [
        { id: "L0.3.3.1", title: "Chords and tangents" },
        { id: "L0.3.3.2", title: "Angles in circles" },
        { id: "L0.3.3.3", title: "The power of a point" },
        { id: "L0.3.3.4", title: "The centres of a triangle" },
        { id: "L0.3.3.5", title: "The length and area of a circle" },
      ],
    },
    {
      id: "U0.3.4",
      title: "Coordinates",
      lessons: [
        { id: "L0.3.4.1", title: "Coordinates and distance" },
        { id: "L0.3.4.2", title: "Straight lines" },
        { id: "L0.3.4.3", title: "Circles in coordinates" },
        { id: "L0.3.4.4", title: "Proofs with coordinates" },
        { id: "L0.3.4.5", title: "Transformations" },
      ],
    },
  ],
  "C0.4": [
    {
      id: "U0.4.1",
      title: "Functions and graphs",
      lessons: [
        { id: "L0.4.1.1", title: "Functions" },
        { id: "L0.4.1.2", title: "Graphs" },
        { id: "L0.4.1.3", title: "Quadratic functions" },
        { id: "L0.4.1.4", title: "Transforming graphs" },
        { id: "L0.4.1.5", title: "Composition and inverse functions" },
        { id: "L0.4.1.6", title: "Polynomial and rational functions" },
      ],
    },
    {
      id: "U0.4.2",
      title: "Exponentials and logarithms",
      lessons: [
        { id: "L0.4.2.1", title: "Exponential functions" },
        { id: "L0.4.2.2", title: "Growth and decay" },
        { id: "L0.4.2.3", title: "Logarithms" },
        { id: "L0.4.2.4", title: "Exponential and logarithmic equations" },
        { id: "L0.4.2.5", title: "The number e" },
      ],
    },
    {
      id: "U0.4.3",
      title: "Trigonometry",
      lessons: [
        { id: "L0.4.3.1", title: "Sine, cosine and tangent" },
        { id: "L0.4.3.2", title: "Radians and the unit circle" },
        { id: "L0.4.3.3", title: "Trigonometric graphs and equations" },
        { id: "L0.4.3.4", title: "Trigonometric identities" },
        { id: "L0.4.3.5", title: "Solving triangles" },
      ],
    },
    {
      id: "U0.4.4",
      title: "Sequences and series",
      lessons: [
        { id: "L0.4.4.1", title: "Sequences" },
        { id: "L0.4.4.2", title: "Arithmetic and geometric series" },
        { id: "L0.4.4.3", title: "Sigma notation and sums" },
        { id: "L0.4.4.4", title: "Limits of sequences" },
        { id: "L0.4.4.5", title: "Infinite series" },
      ],
    },
  ],
  "C1.1": [
    {
      id: "U1.1.1",
      title: "Sentential logic",
      lessons: [
        { id: "L1.1.1.1", title: "What a proof is" },
        { id: "L1.1.1.2", title: "Arguments and connectives" },
        { id: "L1.1.1.3", title: "Truth tables" },
        { id: "L1.1.1.4", title: "Variables and sets" },
        { id: "L1.1.1.5", title: "Operations on sets" },
        { id: "L1.1.1.6", title: "If and only if" },
      ],
    },
    {
      id: "U1.1.2",
      title: "Quantificational logic",
      lessons: [
        { id: "L1.1.2.1", title: "Quantifiers" },
        { id: "L1.1.2.2", title: "Equivalences with quantifiers" },
        { id: "L1.1.2.3", title: "Families of sets" },
      ],
    },
    {
      id: "U1.1.3",
      title: "Proofs",
      lessons: [
        { id: "L1.1.3.1", title: "Proof strategies" },
        { id: "L1.1.3.2", title: "Negations and conditionals" },
        { id: "L1.1.3.3", title: "Proofs with quantifiers" },
        { id: "L1.1.3.4", title: "Conjunctions and biconditionals" },
        { id: "L1.1.3.5", title: "Disjunctions and cases" },
        { id: "L1.1.3.6", title: "Existence and uniqueness" },
        { id: "L1.1.3.7", title: "Putting the strategies together" },
        { id: "L1.1.3.8", title: "Disproof" },
      ],
    },
    {
      id: "U1.1.4",
      title: "Relations",
      lessons: [
        { id: "L1.1.4.1", title: "Ordered pairs and Cartesian products" },
        { id: "L1.1.4.2", title: "Relations" },
        { id: "L1.1.4.3", title: "Properties of relations" },
        { id: "L1.1.4.4", title: "Orderings" },
        { id: "L1.1.4.5", title: "Closures" },
        { id: "L1.1.4.6", title: "Equivalence relations and partitions" },
        { id: "L1.1.4.7", title: "Arithmetic modulo m" },
      ],
    },
    {
      id: "U1.1.5",
      title: "Functions",
      lessons: [
        { id: "L1.1.5.1", title: "Functions as sets of pairs" },
        { id: "L1.1.5.2", title: "One-to-one and onto" },
        { id: "L1.1.5.3", title: "Inverses of functions" },
        { id: "L1.1.5.4", title: "Images and inverse images" },
      ],
    },
    {
      id: "U1.1.6",
      title: "Mathematical induction",
      lessons: [
        { id: "L1.1.6.1", title: "Proof by induction" },
        { id: "L1.1.6.2", title: "More induction" },
        { id: "L1.1.6.3", title: "Recursion" },
        { id: "L1.1.6.4", title: "Strong induction" },
        { id: "L1.1.6.5", title: "Closures again" },
      ],
    },
    {
      id: "U1.1.7",
      title: "Infinite sets",
      lessons: [
        { id: "L1.1.7.1", title: "Equinumerous sets" },
        { id: "L1.1.7.2", title: "Countable and uncountable sets" },
        { id: "L1.1.7.3", title: "The Cantor–Schröder–Bernstein theorem" },
      ],
    },
  ],
};

/** How a course uses its textbooks: what it follows, and anything left to other courses. */
export const courseNotes: Record<string, string> = {
  "C1.1":
    "Lessons follow Velleman, How to Prove It (second edition), section by section from the Introduction to section 7.3, and each ends with every exercise of its Velleman section. Hammack, Book of Proof (third edition), adds a choice of its exercises on the same ideas. Two of Hammack's chapters belong to later courses: chapter 3, on counting, to C1.5, and chapter 13, on proofs in calculus, to C1.3.",
};

export function findLesson(course: string, lessonId: string) {
  for (const unit of units[course] ?? []) {
    const index = unit.lessons.findIndex((l) => l.id === lessonId);
    if (index >= 0) return { unit, lesson: unit.lessons[index], index };
  }
  return undefined;
}

export function lessonSequence(course: string): PlannedLesson[] {
  return (units[course] ?? []).flatMap((u) => u.lessons);
}
