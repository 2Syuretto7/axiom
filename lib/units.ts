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
