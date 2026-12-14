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
