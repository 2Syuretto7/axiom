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
  "C1.2": [
    {
      id: "U1.2.1",
      title: "Functions and graphs",
      lessons: [
        { id: "L1.2.1.1", title: "Review of functions" },
        { id: "L1.2.1.2", title: "Basic classes of functions" },
        { id: "L1.2.1.3", title: "Trigonometric functions" },
        { id: "L1.2.1.4", title: "Inverse functions" },
        { id: "L1.2.1.5", title: "Exponential and logarithmic functions" },
      ],
    },
    {
      id: "U1.2.2",
      title: "Limits",
      lessons: [
        { id: "L1.2.2.1", title: "A preview of calculus" },
        { id: "L1.2.2.2", title: "The limit of a function" },
        { id: "L1.2.2.3", title: "The limit laws" },
        { id: "L1.2.2.4", title: "Continuity" },
        { id: "L1.2.2.5", title: "The precise definition of a limit" },
      ],
    },
    {
      id: "U1.2.3",
      title: "Derivatives",
      lessons: [
        { id: "L1.2.3.1", title: "Defining the derivative" },
        { id: "L1.2.3.2", title: "The derivative as a function" },
        { id: "L1.2.3.3", title: "Differentiation rules" },
        { id: "L1.2.3.4", title: "Derivatives as rates of change" },
        { id: "L1.2.3.5", title: "Derivatives of trigonometric functions" },
        { id: "L1.2.3.6", title: "The chain rule" },
        { id: "L1.2.3.7", title: "Derivatives of inverse functions" },
        { id: "L1.2.3.8", title: "Implicit differentiation" },
        { id: "L1.2.3.9", title: "Derivatives of exponential and logarithmic functions" },
      ],
    },
    {
      id: "U1.2.4",
      title: "Applications of derivatives",
      lessons: [
        { id: "L1.2.4.1", title: "Related rates" },
        { id: "L1.2.4.2", title: "Linear approximations and differentials" },
        { id: "L1.2.4.3", title: "Maxima and minima" },
        { id: "L1.2.4.4", title: "The mean value theorem" },
        { id: "L1.2.4.5", title: "Derivatives and the shape of a graph" },
        { id: "L1.2.4.6", title: "Limits at infinity and asymptotes" },
        { id: "L1.2.4.7", title: "Applied optimisation problems" },
        { id: "L1.2.4.8", title: "L'Hôpital's rule" },
        { id: "L1.2.4.9", title: "Newton's method" },
        { id: "L1.2.4.10", title: "Antiderivatives" },
      ],
    },
    {
      id: "U1.2.5",
      title: "Integration",
      lessons: [
        { id: "L1.2.5.1", title: "Approximating areas" },
        { id: "L1.2.5.2", title: "The definite integral" },
        { id: "L1.2.5.3", title: "The fundamental theorem of calculus" },
        { id: "L1.2.5.4", title: "Integration formulas and the net change theorem" },
        { id: "L1.2.5.5", title: "Substitution" },
        { id: "L1.2.5.6", title: "Integrals of exponential and logarithmic functions" },
        { id: "L1.2.5.7", title: "Integrals giving inverse trigonometric functions" },
      ],
    },
    {
      id: "U1.2.6",
      title: "Applications of integration",
      lessons: [
        { id: "L1.2.6.1", title: "Areas between curves" },
        { id: "L1.2.6.2", title: "Volumes by slicing" },
        { id: "L1.2.6.3", title: "Volumes by cylindrical shells" },
        { id: "L1.2.6.4", title: "Arc length and surface area" },
        { id: "L1.2.6.5", title: "Physical applications" },
        { id: "L1.2.6.6", title: "Moments and centres of mass" },
        { id: "L1.2.6.7", title: "Integrals, exponentials and logarithms" },
        { id: "L1.2.6.8", title: "Exponential growth and decay" },
        { id: "L1.2.6.9", title: "Calculus of the hyperbolic functions" },
      ],
    },
    {
      id: "U1.2.7",
      title: "Techniques of integration",
      lessons: [
        { id: "L1.2.7.1", title: "Integration by parts" },
        { id: "L1.2.7.2", title: "Trigonometric integrals" },
        { id: "L1.2.7.3", title: "Trigonometric substitution" },
        { id: "L1.2.7.4", title: "Partial fractions" },
        { id: "L1.2.7.5", title: "Other strategies for integration" },
        { id: "L1.2.7.6", title: "Numerical integration" },
        { id: "L1.2.7.7", title: "Improper integrals" },
      ],
    },
    {
      id: "U1.2.8",
      title: "Differential equations",
      lessons: [
        { id: "L1.2.8.1", title: "Basics of differential equations" },
        { id: "L1.2.8.2", title: "Direction fields and numerical methods" },
        { id: "L1.2.8.3", title: "Separable equations" },
        { id: "L1.2.8.4", title: "The logistic equation" },
        { id: "L1.2.8.5", title: "First-order linear equations" },
      ],
    },
    {
      id: "U1.2.9",
      title: "Sequences and series",
      lessons: [
        { id: "L1.2.9.1", title: "Sequences" },
        { id: "L1.2.9.2", title: "Infinite series" },
        { id: "L1.2.9.3", title: "The divergence and integral tests" },
        { id: "L1.2.9.4", title: "Comparison tests" },
        { id: "L1.2.9.5", title: "Alternating series" },
        { id: "L1.2.9.6", title: "Ratio and root tests" },
      ],
    },
    {
      id: "U1.2.10",
      title: "Power series",
      lessons: [
        { id: "L1.2.10.1", title: "Power series and functions" },
        { id: "L1.2.10.2", title: "Properties of power series" },
        { id: "L1.2.10.3", title: "Taylor and Maclaurin series" },
        { id: "L1.2.10.4", title: "Working with Taylor series" },
      ],
    },
    {
      id: "U1.2.11",
      title: "Parametric equations and polar coordinates",
      lessons: [
        { id: "L1.2.11.1", title: "Parametric equations" },
        { id: "L1.2.11.2", title: "Calculus of parametric curves" },
        { id: "L1.2.11.3", title: "Polar coordinates" },
        { id: "L1.2.11.4", title: "Area and arc length in polar coordinates" },
        { id: "L1.2.11.5", title: "Conic sections" },
      ],
    },
    {
      id: "U1.2.12",
      title: "Vectors in space",
      lessons: [
        { id: "L1.2.12.1", title: "Vectors in the plane" },
        { id: "L1.2.12.2", title: "Vectors in three dimensions" },
        { id: "L1.2.12.3", title: "The dot product" },
        { id: "L1.2.12.4", title: "The cross product" },
        { id: "L1.2.12.5", title: "Lines and planes in space" },
        { id: "L1.2.12.6", title: "Quadric surfaces" },
        { id: "L1.2.12.7", title: "Cylindrical and spherical coordinates" },
      ],
    },
    {
      id: "U1.2.13",
      title: "Vector-valued functions",
      lessons: [
        { id: "L1.2.13.1", title: "Vector-valued functions and space curves" },
        { id: "L1.2.13.2", title: "Calculus of vector-valued functions" },
        { id: "L1.2.13.3", title: "Arc length and curvature" },
        { id: "L1.2.13.4", title: "Motion in space" },
      ],
    },
    {
      id: "U1.2.14",
      title: "Differentiation of functions of several variables",
      lessons: [
        { id: "L1.2.14.1", title: "Functions of several variables" },
        { id: "L1.2.14.2", title: "Limits and continuity" },
        { id: "L1.2.14.3", title: "Partial derivatives" },
        { id: "L1.2.14.4", title: "Tangent planes and linear approximations" },
        { id: "L1.2.14.5", title: "The chain rule in several variables" },
        { id: "L1.2.14.6", title: "Directional derivatives and the gradient" },
        { id: "L1.2.14.7", title: "Maxima and minima in several variables" },
        { id: "L1.2.14.8", title: "Lagrange multipliers" },
      ],
    },
    {
      id: "U1.2.15",
      title: "Multiple integration",
      lessons: [
        { id: "L1.2.15.1", title: "Double integrals over rectangles" },
        { id: "L1.2.15.2", title: "Double integrals over general regions" },
        { id: "L1.2.15.3", title: "Double integrals in polar coordinates" },
        { id: "L1.2.15.4", title: "Triple integrals" },
        { id: "L1.2.15.5", title: "Triple integrals in cylindrical and spherical coordinates" },
        { id: "L1.2.15.6", title: "Centres of mass and moments of inertia" },
        { id: "L1.2.15.7", title: "Change of variables in multiple integrals" },
      ],
    },
    {
      id: "U1.2.16",
      title: "Vector calculus",
      lessons: [
        { id: "L1.2.16.1", title: "Vector fields" },
        { id: "L1.2.16.2", title: "Line integrals" },
        { id: "L1.2.16.3", title: "Conservative vector fields" },
        { id: "L1.2.16.4", title: "Green's theorem" },
        { id: "L1.2.16.5", title: "Divergence and curl" },
        { id: "L1.2.16.6", title: "Surface integrals" },
        { id: "L1.2.16.7", title: "Stokes' theorem" },
        { id: "L1.2.16.8", title: "The divergence theorem" },
      ],
    },
    {
      id: "U1.2.17",
      title: "Second-order differential equations",
      lessons: [
        { id: "L1.2.17.1", title: "Second-order linear equations" },
        { id: "L1.2.17.2", title: "Nonhomogeneous linear equations" },
        { id: "L1.2.17.3", title: "Applications of second-order equations" },
        { id: "L1.2.17.4", title: "Series solutions of differential equations" },
      ],
    },
  ],
};

/** How a course uses its textbooks: what it follows, and anything left to other courses. */
export const courseNotes: Record<string, string> = {
  "C1.2":
    "Lessons follow Strang and Herman's Calculus (OpenStax), Volumes 1 to 3, section by section, and each ends with a choice of exercises from its section, numbered as in the book. Where the volumes overlap, each section is taught once: Volume 1 chapters 5 and 6 are the same as Volume 2 chapters 1 and 2 (units 5 and 6 here), and Volume 2 chapter 7 is the same as Volume 3 chapter 1 (unit 11). Exercise numbers in those units are Volume 1's and Volume 2's. Unit 1 reviews C0.4 at the book's pace, so it moves quickly.",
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
