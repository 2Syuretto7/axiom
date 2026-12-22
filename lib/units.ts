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
  "C1.3": [
    {
      id: "U1.3.1",
      title: "Numbers",
      lessons: [
        { id: "L1.3.1.1", title: "The basic properties of numbers" },
        { id: "L1.3.1.2", title: "Order and inequalities" },
        { id: "L1.3.1.3", title: "Absolute value and the triangle inequality" },
        { id: "L1.3.1.4", title: "Induction and the natural numbers" },
        { id: "L1.3.1.5", title: "Rational and irrational numbers" },
      ],
    },
    {
      id: "U1.3.2",
      title: "Functions and graphs",
      lessons: [
        { id: "L1.3.2.1", title: "Functions" },
        { id: "L1.3.2.2", title: "Graphs" },
      ],
    },
    {
      id: "U1.3.3",
      title: "Limits",
      lessons: [
        { id: "L1.3.3.1", title: "The definition of a limit" },
        { id: "L1.3.3.2", title: "The limit theorems" },
        { id: "L1.3.3.3", title: "One-sided limits and limits at infinity" },
      ],
    },
    {
      id: "U1.3.4",
      title: "Continuity and completeness",
      lessons: [
        { id: "L1.3.4.1", title: "Continuous functions" },
        { id: "L1.3.4.2", title: "Three hard theorems" },
        { id: "L1.3.4.3", title: "Least upper bounds" },
        { id: "L1.3.4.4", title: "Proofs of the three hard theorems" },
        { id: "L1.3.4.5", title: "Uniform continuity" },
      ],
    },
    {
      id: "U1.3.5",
      title: "Derivatives",
      lessons: [
        { id: "L1.3.5.1", title: "The derivative" },
        { id: "L1.3.5.2", title: "Differentiation rules and their proofs" },
        { id: "L1.3.5.3", title: "The chain rule" },
      ],
    },
    {
      id: "U1.3.6",
      title: "Significance of the derivative",
      lessons: [
        { id: "L1.3.6.1", title: "Maxima, minima and Rolle's theorem" },
        { id: "L1.3.6.2", title: "The mean value theorem and its consequences" },
        { id: "L1.3.6.3", title: "Cauchy's mean value theorem and l'Hôpital's rule" },
        { id: "L1.3.6.4", title: "Convexity" },
      ],
    },
    {
      id: "U1.3.7",
      title: "Inverse functions",
      lessons: [
        { id: "L1.3.7.1", title: "Inverse functions and continuity" },
        { id: "L1.3.7.2", title: "Derivatives of inverse functions" },
      ],
    },
    {
      id: "U1.3.8",
      title: "Integrals",
      lessons: [
        { id: "L1.3.8.1", title: "Upper and lower sums" },
        { id: "L1.3.8.2", title: "Integrable functions" },
        { id: "L1.3.8.3", title: "Properties of the integral" },
      ],
    },
    {
      id: "U1.3.9",
      title: "The fundamental theorem of calculus",
      lessons: [
        { id: "L1.3.9.1", title: "The first fundamental theorem" },
        { id: "L1.3.9.2", title: "The second fundamental theorem and improper integrals" },
      ],
    },
    {
      id: "U1.3.10",
      title: "The trigonometric functions",
      lessons: [
        { id: "L1.3.10.1", title: "Defining sine and cosine" },
        { id: "L1.3.10.2", title: "The inverse trigonometric functions" },
        { id: "L1.3.10.3", title: "π is irrational" },
      ],
    },
    {
      id: "U1.3.11",
      title: "The logarithm and exponential functions",
      lessons: [
        { id: "L1.3.11.1", title: "The logarithm" },
        { id: "L1.3.11.2", title: "The exponential function" },
        { id: "L1.3.11.3", title: "How fast log and exp grow" },
      ],
    },
    {
      id: "U1.3.12",
      title: "Integration in elementary terms",
      lessons: [
        { id: "L1.3.12.1", title: "Substitution and integration by parts" },
        { id: "L1.3.12.2", title: "Rational functions and partial fractions" },
        { id: "L1.3.12.3", title: "Reducing integrals to rational functions" },
      ],
    },
    {
      id: "U1.3.13",
      title: "Approximation by polynomials",
      lessons: [
        { id: "L1.3.13.1", title: "Taylor polynomials" },
        { id: "L1.3.13.2", title: "Taylor's theorem and the remainder" },
        { id: "L1.3.13.3", title: "e is irrational and transcendental" },
      ],
    },
    {
      id: "U1.3.14",
      title: "Infinite sequences",
      lessons: [
        { id: "L1.3.14.1", title: "Convergence of sequences" },
        { id: "L1.3.14.2", title: "Bolzano–Weierstrass and Cauchy sequences" },
      ],
    },
    {
      id: "U1.3.15",
      title: "Infinite series",
      lessons: [
        { id: "L1.3.15.1", title: "Convergence tests" },
        { id: "L1.3.15.2", title: "Absolute convergence and rearrangements" },
      ],
    },
    {
      id: "U1.3.16",
      title: "Uniform convergence and power series",
      lessons: [
        { id: "L1.3.16.1", title: "Pointwise and uniform convergence" },
        { id: "L1.3.16.2", title: "Uniform limits, integrals and derivatives" },
        { id: "L1.3.16.3", title: "Power series" },
      ],
    },
    {
      id: "U1.3.17",
      title: "Complex numbers",
      lessons: [
        { id: "L1.3.17.1", title: "Complex numbers" },
        { id: "L1.3.17.2", title: "Complex functions" },
        { id: "L1.3.17.3", title: "Complex power series" },
      ],
    },
    {
      id: "U1.3.18",
      title: "The real numbers",
      lessons: [
        { id: "L1.3.18.1", title: "Fields" },
        { id: "L1.3.18.2", title: "Construction of the real numbers" },
        { id: "L1.3.18.3", title: "Uniqueness of the real numbers" },
      ],
    },
    {
      id: "U1.3.19",
      title: "Differential calculus of scalar and vector fields",
      lessons: [
        { id: "L1.3.19.1", title: "Open sets, limits and continuity in n-space" },
        { id: "L1.3.19.2", title: "Directional derivatives and the total derivative" },
        { id: "L1.3.19.3", title: "The chain rule and the Jacobian matrix" },
        { id: "L1.3.19.4", title: "Conditions for differentiability and mixed partials" },
        { id: "L1.3.19.5", title: "First-order partial differential equations" },
        { id: "L1.3.19.6", title: "The wave equation and the Laplacian" },
      ],
    },
    {
      id: "U1.3.20",
      title: "Applications of the differential calculus",
      lessons: [
        { id: "L1.3.20.1", title: "Implicit functions" },
        { id: "L1.3.20.2", title: "Extrema and the second-derivative test" },
        { id: "L1.3.20.3", title: "Extrema with constraints" },
      ],
    },
    {
      id: "U1.3.21",
      title: "Line integrals",
      lessons: [
        { id: "L1.3.21.1", title: "Line integrals and work" },
        { id: "L1.3.21.2", title: "Gradients and path independence" },
        { id: "L1.3.21.3", title: "When a vector field is a gradient" },
      ],
    },
    {
      id: "U1.3.22",
      title: "Multiple integrals",
      lessons: [
        { id: "L1.3.22.1", title: "Double integrals" },
        { id: "L1.3.22.2", title: "Iterated integrals and regions" },
        { id: "L1.3.22.3", title: "Green's theorem" },
        { id: "L1.3.22.4", title: "Change of variables" },
      ],
    },
    {
      id: "U1.3.23",
      title: "Surface integrals",
      lessons: [
        { id: "L1.3.23.1", title: "Surfaces and surface area" },
        { id: "L1.3.23.2", title: "Surface integrals" },
        { id: "L1.3.23.3", title: "Stokes' theorem" },
        { id: "L1.3.23.4", title: "The divergence theorem" },
        { id: "L1.3.23.5", title: "Fields that are curls, and extensions of Stokes' theorem" },
      ],
    },
  ],
  "C1.4": [
    {
      id: "U1.4.1",
      title: "Preliminaries",
      lessons: [
        { id: "L1.4.1.1", title: "Induction and well-ordering" },
        { id: "L1.4.1.2", title: "The binomial theorem" },
      ],
    },
    {
      id: "U1.4.2",
      title: "Divisibility",
      lessons: [
        { id: "L1.4.2.1", title: "The division algorithm" },
        { id: "L1.4.2.2", title: "The greatest common divisor" },
        { id: "L1.4.2.3", title: "The Euclidean algorithm" },
        { id: "L1.4.2.4", title: "The equation ax + by = c" },
      ],
    },
    {
      id: "U1.4.3",
      title: "Primes and their distribution",
      lessons: [
        { id: "L1.4.3.1", title: "The fundamental theorem of arithmetic" },
        { id: "L1.4.3.2", title: "The sieve of Eratosthenes and the infinitude of primes" },
        { id: "L1.4.3.3", title: "The Goldbach conjecture and primes in progressions" },
      ],
    },
    {
      id: "U1.4.4",
      title: "Congruences",
      lessons: [
        { id: "L1.4.4.1", title: "Basic properties of congruence" },
        { id: "L1.4.4.2", title: "Number bases and divisibility tests" },
        { id: "L1.4.4.3", title: "Linear congruences and the Chinese remainder theorem" },
      ],
    },
    {
      id: "U1.4.5",
      title: "Fermat's theorem",
      lessons: [
        { id: "L1.4.5.1", title: "Fermat's little theorem and pseudoprimes" },
        { id: "L1.4.5.2", title: "Wilson's theorem" },
        { id: "L1.4.5.3", title: "The Fermat–Kraitchik factorization method" },
      ],
    },
    {
      id: "U1.4.6",
      title: "Number-theoretic functions",
      lessons: [
        { id: "L1.4.6.1", title: "The number and sum of divisors" },
        { id: "L1.4.6.2", title: "The Möbius inversion formula" },
        { id: "L1.4.6.3", title: "The greatest integer function" },
        { id: "L1.4.6.4", title: "An application to the calendar" },
      ],
    },
    {
      id: "U1.4.7",
      title: "Euler's generalization of Fermat's theorem",
      lessons: [
        { id: "L1.4.7.1", title: "Euler's phi-function" },
        { id: "L1.4.7.2", title: "Euler's theorem" },
        { id: "L1.4.7.3", title: "Some properties of the phi-function" },
      ],
    },
    {
      id: "U1.4.8",
      title: "Primitive roots and indices",
      lessons: [
        { id: "L1.4.8.1", title: "The order of an integer modulo n" },
        { id: "L1.4.8.2", title: "Primitive roots for primes" },
        { id: "L1.4.8.3", title: "Composite numbers having primitive roots" },
        { id: "L1.4.8.4", title: "The theory of indices" },
      ],
    },
    {
      id: "U1.4.9",
      title: "Quadratic reciprocity",
      lessons: [
        { id: "L1.4.9.1", title: "Euler's criterion" },
        { id: "L1.4.9.2", title: "The Legendre symbol" },
        { id: "L1.4.9.3", title: "Quadratic reciprocity" },
        { id: "L1.4.9.4", title: "Quadratic congruences with composite moduli" },
        { id: "L1.4.9.5", title: "The Jacobi symbol" },
      ],
    },
    {
      id: "U1.4.10",
      title: "Cryptography",
      lessons: [
        { id: "L1.4.10.1", title: "From Caesar cipher to public-key cryptography" },
        { id: "L1.4.10.2", title: "The knapsack cryptosystem" },
        { id: "L1.4.10.3", title: "The ElGamal cryptosystem" },
      ],
    },
    {
      id: "U1.4.11",
      title: "Numbers of special form",
      lessons: [
        { id: "L1.4.11.1", title: "Perfect numbers" },
        { id: "L1.4.11.2", title: "Mersenne primes and amicable numbers" },
        { id: "L1.4.11.3", title: "Fermat numbers" },
      ],
    },
    {
      id: "U1.4.12",
      title: "Nonlinear Diophantine equations",
      lessons: [
        { id: "L1.4.12.1", title: "Pythagorean triples" },
        { id: "L1.4.12.2", title: "Fermat's last theorem" },
      ],
    },
    {
      id: "U1.4.13",
      title: "Sums of squares",
      lessons: [
        { id: "L1.4.13.1", title: "Sums of two squares" },
        { id: "L1.4.13.2", title: "Sums of more than two squares" },
      ],
    },
    {
      id: "U1.4.14",
      title: "Fibonacci numbers",
      lessons: [
        { id: "L1.4.14.1", title: "The Fibonacci sequence" },
        { id: "L1.4.14.2", title: "Identities involving Fibonacci numbers" },
      ],
    },
    {
      id: "U1.4.15",
      title: "Continued fractions",
      lessons: [
        { id: "L1.4.15.1", title: "Finite continued fractions" },
        { id: "L1.4.15.2", title: "Infinite continued fractions" },
        { id: "L1.4.15.3", title: "Pell's equation" },
      ],
    },
    {
      id: "U1.4.16",
      title: "Farey fractions and rational approximation",
      lessons: [
        { id: "L1.4.16.1", title: "Farey sequences" },
        { id: "L1.4.16.2", title: "Rational approximation" },
      ],
    },
    {
      id: "U1.4.17",
      title: "Primes in the twentieth century",
      lessons: [
        { id: "L1.4.17.1", title: "Primality testing and factorization" },
        { id: "L1.4.17.2", title: "Remote coin flipping" },
        { id: "L1.4.17.3", title: "The prime number theorem and the zeta function" },
      ],
    },
  ],
  "C1.5": [
    {
      id: "U1.5.1",
      title: "Recurrent problems",
      lessons: [
        { id: "L1.5.1.1", title: "The Tower of Hanoi" },
        { id: "L1.5.1.2", title: "Lines in the plane" },
        { id: "L1.5.1.3", title: "The Josephus problem" },
      ],
    },
    {
      id: "U1.5.2",
      title: "Sums",
      lessons: [
        { id: "L1.5.2.1", title: "Sequences and sigma notation" },
        { id: "L1.5.2.2", title: "Sums and recurrences" },
        { id: "L1.5.2.3", title: "Manipulating sums" },
        { id: "L1.5.2.4", title: "Multiple sums" },
        { id: "L1.5.2.5", title: "General methods" },
        { id: "L1.5.2.6", title: "Finite calculus" },
        { id: "L1.5.2.7", title: "Infinite sums" },
      ],
    },
    {
      id: "U1.5.3",
      title: "Integer functions",
      lessons: [
        { id: "L1.5.3.1", title: "Floors and ceilings" },
        { id: "L1.5.3.2", title: "Floor and ceiling applications" },
        { id: "L1.5.3.3", title: "Floor and ceiling recurrences" },
        { id: "L1.5.3.4", title: "Mod: the binary operation" },
        { id: "L1.5.3.5", title: "Floor and ceiling sums" },
      ],
    },
    {
      id: "U1.5.4",
      title: "Algorithms and their growth",
      lessons: [
        { id: "L1.5.4.1", title: "Algorithms" },
        { id: "L1.5.4.2", title: "The growth of functions" },
        { id: "L1.5.4.3", title: "Manipulating O" },
        { id: "L1.5.4.4", title: "The complexity of algorithms" },
      ],
    },
    {
      id: "U1.5.5",
      title: "Recursion",
      lessons: [
        { id: "L1.5.5.1", title: "Recursive definitions and structural induction" },
        { id: "L1.5.5.2", title: "Recursive algorithms" },
        { id: "L1.5.5.3", title: "Program correctness" },
      ],
    },
    {
      id: "U1.5.6",
      title: "Counting",
      lessons: [
        { id: "L1.5.6.1", title: "The sum and product rules" },
        { id: "L1.5.6.2", title: "Subsets and sequences" },
        { id: "L1.5.6.3", title: "Permutations and combinations" },
        { id: "L1.5.6.4", title: "The pigeonhole principle" },
        { id: "L1.5.6.5", title: "Estimating: factorials, logarithms and the twin paradox" },
      ],
    },
    {
      id: "U1.5.7",
      title: "Binomial coefficients",
      lessons: [
        { id: "L1.5.7.1", title: "The binomial theorem" },
        { id: "L1.5.7.2", title: "Identities in Pascal's triangle" },
        { id: "L1.5.7.3", title: "The shape of Pascal's triangle" },
        { id: "L1.5.7.4", title: "Binomial identities in practice" },
        { id: "L1.5.7.5", title: "Tricks of the trade" },
      ],
    },
    {
      id: "U1.5.8",
      title: "Counting with repetition",
      lessons: [
        { id: "L1.5.8.1", title: "Anagrams, presents and money" },
        { id: "L1.5.8.2", title: "Generating permutations and combinations" },
      ],
    },
    {
      id: "U1.5.9",
      title: "Discrete probability",
      lessons: [
        { id: "L1.5.9.1", title: "Events and probabilities" },
        { id: "L1.5.9.2", title: "Conditional probability and independence" },
        { id: "L1.5.9.3", title: "Bayes' theorem" },
        { id: "L1.5.9.4", title: "Expected value" },
        { id: "L1.5.9.5", title: "Variance and the laws of large numbers" },
      ],
    },
    {
      id: "U1.5.10",
      title: "Recurrence relations",
      lessons: [
        { id: "L1.5.10.1", title: "Modelling with recurrences" },
        { id: "L1.5.10.2", title: "Fibonacci's exercise" },
        { id: "L1.5.10.3", title: "Linear homogeneous recurrences" },
        { id: "L1.5.10.4", title: "Nonhomogeneous recurrences" },
        { id: "L1.5.10.5", title: "Divide and conquer" },
      ],
    },
    {
      id: "U1.5.11",
      title: "Generating functions",
      lessons: [
        { id: "L1.5.11.1", title: "Generating functions for counting" },
        { id: "L1.5.11.2", title: "Domino theory and change" },
        { id: "L1.5.11.3", title: "Basic manoeuvres" },
        { id: "L1.5.11.4", title: "Solving recurrences" },
        { id: "L1.5.11.5", title: "Special generating functions and convolutions" },
        { id: "L1.5.11.6", title: "Exponential generating functions" },
        { id: "L1.5.11.7", title: "Binomial identities and generalised series" },
        { id: "L1.5.11.8", title: "Dirichlet generating functions" },
      ],
    },
    {
      id: "U1.5.12",
      title: "Special numbers",
      lessons: [
        { id: "L1.5.12.1", title: "Stirling numbers" },
        { id: "L1.5.12.2", title: "Eulerian numbers" },
        { id: "L1.5.12.3", title: "Harmonic numbers" },
        { id: "L1.5.12.4", title: "Harmonic summation" },
        { id: "L1.5.12.5", title: "Bernoulli numbers" },
        { id: "L1.5.12.6", title: "Fibonacci numbers again" },
      ],
    },
    {
      id: "U1.5.13",
      title: "Inclusion and exclusion",
      lessons: [
        { id: "L1.5.13.1", title: "The principle of inclusion and exclusion" },
        { id: "L1.5.13.2", title: "Applications of inclusion and exclusion" },
      ],
    },
    {
      id: "U1.5.14",
      title: "Relations",
      lessons: [
        { id: "L1.5.14.1", title: "Relations and databases" },
        { id: "L1.5.14.2", title: "Representing relations and their closures" },
        { id: "L1.5.14.3", title: "Equivalence relations" },
        { id: "L1.5.14.4", title: "Partial orderings" },
      ],
    },
    {
      id: "U1.5.15",
      title: "Graphs",
      lessons: [
        { id: "L1.5.15.1", title: "Graphs and graph models" },
        { id: "L1.5.15.2", title: "Degrees and special graphs" },
        { id: "L1.5.15.3", title: "Representing graphs and isomorphism" },
      ],
    },
    {
      id: "U1.5.16",
      title: "Paths and connectivity",
      lessons: [
        { id: "L1.5.16.1", title: "Connectivity" },
        { id: "L1.5.16.2", title: "Euler and Hamilton paths" },
        { id: "L1.5.16.3", title: "Shortest paths and the travelling salesman" },
      ],
    },
    {
      id: "U1.5.17",
      title: "Trees",
      lessons: [
        { id: "L1.5.17.1", title: "Trees" },
        { id: "L1.5.17.2", title: "Counting trees" },
        { id: "L1.5.17.3", title: "Applications of trees" },
        { id: "L1.5.17.4", title: "Tree traversal" },
        { id: "L1.5.17.5", title: "Spanning trees" },
        { id: "L1.5.17.6", title: "Minimum spanning trees" },
      ],
    },
    {
      id: "U1.5.18",
      title: "Matchings",
      lessons: [
        { id: "L1.5.18.1", title: "Matchings and Hall's theorem" },
        { id: "L1.5.18.2", title: "Finding a perfect matching" },
      ],
    },
    {
      id: "U1.5.19",
      title: "Planar graphs and colouring",
      lessons: [
        { id: "L1.5.19.1", title: "Combinatorics in geometry" },
        { id: "L1.5.19.2", title: "Planar graphs and Euler's formula" },
        { id: "L1.5.19.3", title: "Graph colouring" },
        { id: "L1.5.19.4", title: "Map colouring and the four colour theorem" },
      ],
    },
    {
      id: "U1.5.20",
      title: "Finite geometries, designs and codes",
      lessons: [
        { id: "L1.5.20.1", title: "Small exotic worlds" },
        { id: "L1.5.20.2", title: "Finite affine and projective planes" },
        { id: "L1.5.20.3", title: "Block designs and Steiner systems" },
        { id: "L1.5.20.4", title: "Latin squares" },
        { id: "L1.5.20.5", title: "Codes" },
      ],
    },
    {
      id: "U1.5.21",
      title: "Boolean algebra",
      lessons: [
        { id: "L1.5.21.1", title: "Boolean functions" },
        { id: "L1.5.21.2", title: "Representing Boolean functions" },
        { id: "L1.5.21.3", title: "Logic gates" },
        { id: "L1.5.21.4", title: "Minimizing circuits" },
      ],
    },
    {
      id: "U1.5.22",
      title: "Modelling computation",
      lessons: [
        { id: "L1.5.22.1", title: "Languages and grammars" },
        { id: "L1.5.22.2", title: "Finite-state machines with output" },
        { id: "L1.5.22.3", title: "Finite automata" },
        { id: "L1.5.22.4", title: "Language recognition" },
        { id: "L1.5.22.5", title: "Turing machines" },
        { id: "L1.5.22.6", title: "Complexity and cryptography" },
      ],
    },
  ],
  "C2.1": [
    {
      id: "U2.1.1",
      title: "Linear equations",
      lessons: [
        { id: "L2.1.1.1", title: "Vectors and linear combinations" },
        { id: "L2.1.1.2", title: "The geometry of linear equations" },
        { id: "L2.1.1.3", title: "Gaussian elimination" },
        { id: "L2.1.1.4", title: "Matrix notation and Ax = b" },
      ],
    },
    {
      id: "U2.1.2",
      title: "Matrices and their factors",
      lessons: [
        { id: "L2.1.2.1", title: "Matrix multiplication" },
        { id: "L2.1.2.2", title: "Triangular factors: A = LU" },
        { id: "L2.1.2.3", title: "Row exchanges and PA = LU" },
        { id: "L2.1.2.4", title: "Inverses" },
        { id: "L2.1.2.5", title: "Transposes and symmetric matrices" },
        { id: "L2.1.2.6", title: "Special matrices and applications" },
      ],
    },
    {
      id: "U2.1.3",
      title: "Vector spaces",
      lessons: [
        { id: "L2.1.3.1", title: "Vector spaces and subspaces" },
        { id: "L2.1.3.2", title: "The column space and the nullspace" },
        { id: "L2.1.3.3", title: "Echelon forms and Ax = 0" },
        { id: "L2.1.3.4", title: "The complete solution of Ax = b" },
        { id: "L2.1.3.5", title: "Linear independence" },
        { id: "L2.1.3.6", title: "Basis and dimension" },
        { id: "L2.1.3.7", title: "Coordinate systems" },
        { id: "L2.1.3.8", title: "Sums, intersections and products of spaces" },
      ],
    },
    {
      id: "U2.1.4",
      title: "The four subspaces and linear transformations",
      lessons: [
        { id: "L2.1.4.1", title: "The four fundamental subspaces" },
        { id: "L2.1.4.2", title: "Rank and the invertible matrix theorem" },
        { id: "L2.1.4.3", title: "Graphs and networks" },
        { id: "L2.1.4.4", title: "Linear transformations" },
        { id: "L2.1.4.5", title: "The matrix of a linear transformation" },
        { id: "L2.1.4.6", title: "Change of basis" },
        { id: "L2.1.4.7", title: "Computer graphics" },
      ],
    },
    {
      id: "U2.1.5",
      title: "Orthogonality",
      lessons: [
        { id: "L2.1.5.1", title: "Lengths, dot products and orthogonal vectors" },
        { id: "L2.1.5.2", title: "Orthogonal subspaces and complements" },
        { id: "L2.1.5.3", title: "Cosines and projections onto lines" },
        { id: "L2.1.5.4", title: "Projections onto subspaces" },
        { id: "L2.1.5.5", title: "Least squares" },
        { id: "L2.1.5.6", title: "Orthonormal bases and orthogonal matrices" },
        { id: "L2.1.5.7", title: "Gram–Schmidt and A = QR" },
        { id: "L2.1.5.8", title: "Inner product spaces and Fourier series" },
        { id: "L2.1.5.9", title: "The fast Fourier transform" },
      ],
    },
    {
      id: "U2.1.6",
      title: "Determinants",
      lessons: [
        { id: "L2.1.6.1", title: "What a determinant must do" },
        { id: "L2.1.6.2", title: "The properties of the determinant" },
        { id: "L2.1.6.3", title: "Formulas for the determinant" },
        { id: "L2.1.6.4", title: "Cofactors, minors and rank" },
        { id: "L2.1.6.5", title: "Cramer's rule, inverses and volume" },
      ],
    },
    {
      id: "U2.1.7",
      title: "Eigenvalues and eigenvectors",
      lessons: [
        { id: "L2.1.7.1", title: "Eigenvalues and eigenvectors" },
        { id: "L2.1.7.2", title: "The characteristic polynomial" },
        { id: "L2.1.7.3", title: "Diagonalization" },
        { id: "L2.1.7.4", title: "Eigenvectors and linear transformations" },
        { id: "L2.1.7.5", title: "Complex eigenvalues" },
      ],
    },
    {
      id: "U2.1.8",
      title: "Eigenvalues in motion",
      lessons: [
        { id: "L2.1.8.1", title: "Difference equations and powers of a matrix" },
        { id: "L2.1.8.2", title: "Markov chains" },
        { id: "L2.1.8.3", title: "Discrete dynamical systems" },
        { id: "L2.1.8.4", title: "Differential equations" },
        { id: "L2.1.8.5", title: "The exponential of a matrix" },
      ],
    },
    {
      id: "U2.1.9",
      title: "Complex matrices and similarity",
      lessons: [
        { id: "L2.1.9.1", title: "Complex vectors and Hermitian matrices" },
        { id: "L2.1.9.2", title: "Adjoints and unitary matrices" },
        { id: "L2.1.9.3", title: "Similarity transformations" },
        { id: "L2.1.9.4", title: "Schur's theorem and the spectral theorem" },
        { id: "L2.1.9.5", title: "Orthogonal matrices and rigid motions" },
      ],
    },
    {
      id: "U2.1.10",
      title: "Positive definite matrices and quadratic forms",
      lessons: [
        { id: "L2.1.10.1", title: "Minima, maxima and saddle points" },
        { id: "L2.1.10.2", title: "Tests for positive definiteness" },
        { id: "L2.1.10.3", title: "Quadratic forms and principal axes" },
        { id: "L2.1.10.4", title: "Sylvester's law of inertia" },
        { id: "L2.1.10.5", title: "Constrained optimization and the minimax principle" },
      ],
    },
    {
      id: "U2.1.11",
      title: "The singular value decomposition",
      lessons: [
        { id: "L2.1.11.1", title: "The singular value decomposition" },
        { id: "L2.1.11.2", title: "The polar decomposition and the pseudoinverse" },
        { id: "L2.1.11.3", title: "Applications of the SVD" },
      ],
    },
    {
      id: "U2.1.12",
      title: "Minimum principles and finite elements",
      lessons: [
        { id: "L2.1.12.1", title: "Minimum principles" },
        { id: "L2.1.12.2", title: "The finite element method" },
      ],
    },
    {
      id: "U2.1.13",
      title: "Computations with matrices",
      lessons: [
        { id: "L2.1.13.1", title: "Matrix norm and condition number" },
        { id: "L2.1.13.2", title: "Computing eigenvalues" },
        { id: "L2.1.13.3", title: "Iterative methods for Ax = b" },
      ],
    },
    {
      id: "U2.1.14",
      title: "The geometry of vector spaces",
      lessons: [
        { id: "L2.1.14.1", title: "Affine combinations and affine independence" },
        { id: "L2.1.14.2", title: "Convex combinations and hyperplanes" },
        { id: "L2.1.14.3", title: "Polytopes" },
        { id: "L2.1.14.4", title: "Curves and surfaces" },
      ],
    },
    {
      id: "U2.1.15",
      title: "Linear programming and game theory",
      lessons: [
        { id: "L2.1.15.1", title: "Linear inequalities" },
        { id: "L2.1.15.2", title: "The simplex method" },
        { id: "L2.1.15.3", title: "The dual problem" },
        { id: "L2.1.15.4", title: "Network models" },
        { id: "L2.1.15.5", title: "Game theory" },
      ],
    },
  ],
  "C2.2": [
    {
      id: "U2.2.1",
      title: "Vector spaces and dimension",
      lessons: [
        { id: "L2.2.1.1", title: "Fields and vector spaces" },
        { id: "L2.2.1.2", title: "Subspaces, sums and direct sums" },
        { id: "L2.2.1.3", title: "Span and linear independence" },
        { id: "L2.2.1.4", title: "Bases and dimension" },
      ],
    },
    {
      id: "U2.2.2",
      title: "Linear maps",
      lessons: [
        { id: "L2.2.2.1", title: "The vector space of linear maps" },
        { id: "L2.2.2.2", title: "Null spaces, ranges and the fundamental theorem" },
        { id: "L2.2.2.3", title: "The matrix of a linear map" },
        { id: "L2.2.2.4", title: "Invertibility and isomorphisms" },
        { id: "L2.2.2.5", title: "Change of basis and similarity" },
      ],
    },
    {
      id: "U2.2.3",
      title: "Products, quotients and duality",
      lessons: [
        { id: "L2.2.3.1", title: "Products of vector spaces" },
        { id: "L2.2.3.2", title: "Quotient spaces" },
        { id: "L2.2.3.3", title: "Dual spaces and dual bases" },
        { id: "L2.2.3.4", title: "Annihilators and the double dual" },
        { id: "L2.2.3.5", title: "The dual map and the transpose" },
      ],
    },
    {
      id: "U2.2.4",
      title: "Polynomials",
      lessons: [
        { id: "L2.2.4.1", title: "The algebra of polynomials" },
        { id: "L2.2.4.2", title: "Lagrange interpolation" },
        { id: "L2.2.4.3", title: "Polynomial ideals and greatest common divisors" },
        { id: "L2.2.4.4", title: "Factorisation of polynomials" },
      ],
    },
    {
      id: "U2.2.5",
      title: "Eigenvalues and the minimal polynomial",
      lessons: [
        { id: "L2.2.5.1", title: "Invariant subspaces and eigenvalues" },
        { id: "L2.2.5.2", title: "Polynomials applied to operators" },
        { id: "L2.2.5.3", title: "The existence of eigenvalues" },
        { id: "L2.2.5.4", title: "The minimal polynomial" },
        { id: "L2.2.5.5", title: "The characteristic polynomial and the Cayley–Hamilton theorem" },
      ],
    },
    {
      id: "U2.2.6",
      title: "Triangular and diagonal operators",
      lessons: [
        { id: "L2.2.6.1", title: "Upper-triangular matrices" },
        { id: "L2.2.6.2", title: "Diagonalisable operators" },
        { id: "L2.2.6.3", title: "Commuting operators and simultaneous triangulation" },
        { id: "L2.2.6.4", title: "Direct-sum decompositions and projections" },
        { id: "L2.2.6.5", title: "The primary decomposition theorem" },
      ],
    },
    {
      id: "U2.2.7",
      title: "Inner product spaces",
      lessons: [
        { id: "L2.2.7.1", title: "Inner products and norms" },
        { id: "L2.2.7.2", title: "Orthonormal bases and Gram–Schmidt" },
        { id: "L2.2.7.3", title: "Linear functionals and the Riesz representation theorem" },
        { id: "L2.2.7.4", title: "Orthogonal complements and minimisation" },
        { id: "L2.2.7.5", title: "The pseudoinverse" },
      ],
    },
    {
      id: "U2.2.8",
      title: "Operators on inner product spaces",
      lessons: [
        { id: "L2.2.8.1", title: "Adjoints" },
        { id: "L2.2.8.2", title: "Self-adjoint and normal operators" },
        { id: "L2.2.8.3", title: "The spectral theorem" },
        { id: "L2.2.8.4", title: "Positive operators" },
        { id: "L2.2.8.5", title: "Isometries and unitary operators" },
        { id: "L2.2.8.6", title: "QR and Cholesky factorisations" },
      ],
    },
    {
      id: "U2.2.9",
      title: "The singular value decomposition",
      lessons: [
        { id: "L2.2.9.1", title: "Singular values and the SVD" },
        { id: "L2.2.9.2", title: "Norms of linear maps and low-rank approximation" },
        { id: "L2.2.9.3", title: "The polar decomposition" },
        { id: "L2.2.9.4", title: "Ellipsoids, volume and eigenvalues" },
      ],
    },
    {
      id: "U2.2.10",
      title: "Generalised eigenspaces and the Jordan form",
      lessons: [
        { id: "L2.2.10.1", title: "Generalised eigenvectors" },
        { id: "L2.2.10.2", title: "Nilpotent operators" },
        { id: "L2.2.10.3", title: "The generalised eigenspace decomposition" },
        { id: "L2.2.10.4", title: "Multiplicity and block diagonal matrices" },
        { id: "L2.2.10.5", title: "Square roots of operators" },
        { id: "L2.2.10.6", title: "The Jordan form" },
        { id: "L2.2.10.7", title: "Trace" },
      ],
    },
    {
      id: "U2.2.11",
      title: "Cyclic decomposition and the rational form",
      lessons: [
        { id: "L2.2.11.1", title: "Cyclic subspaces and annihilators" },
        { id: "L2.2.11.2", title: "The cyclic decomposition theorem" },
        { id: "L2.2.11.3", title: "The rational canonical form" },
        { id: "L2.2.11.4", title: "Computing invariant factors" },
        { id: "L2.2.11.5", title: "Semi-simple operators" },
      ],
    },
    {
      id: "U2.2.12",
      title: "Bilinear and quadratic forms",
      lessons: [
        { id: "L2.2.12.1", title: "Bilinear forms" },
        { id: "L2.2.12.2", title: "Symmetric bilinear forms" },
        { id: "L2.2.12.3", title: "Quadratic forms" },
        { id: "L2.2.12.4", title: "Skew-symmetric bilinear forms" },
        { id: "L2.2.12.5", title: "Groups preserving bilinear forms" },
        { id: "L2.2.12.6", title: "Forms on inner product spaces" },
      ],
    },
    {
      id: "U2.2.13",
      title: "Multilinear algebra and determinants",
      lessons: [
        { id: "L2.2.13.1", title: "Multilinear forms" },
        { id: "L2.2.13.2", title: "Alternating forms and permutations" },
        { id: "L2.2.13.3", title: "The determinant of an operator" },
        { id: "L2.2.13.4", title: "Properties of determinants" },
        { id: "L2.2.13.5", title: "Determinants over commutative rings" },
        { id: "L2.2.13.6", title: "The Grassman ring" },
      ],
    },
    {
      id: "U2.2.14",
      title: "Tensor products",
      lessons: [
        { id: "L2.2.14.1", title: "The tensor product of two vector spaces" },
        { id: "L2.2.14.2", title: "Tensor products of inner product spaces and of several spaces" },
        { id: "L2.2.14.3", title: "Tensor products of linear maps" },
      ],
    },
    {
      id: "U2.2.15",
      title: "Analysis in finite-dimensional spaces",
      lessons: [
        { id: "L2.2.15.1", title: "Convergence and norms" },
        { id: "L2.2.15.2", title: "The minimax principle" },
        { id: "L2.2.15.3", title: "The ergodic theorem" },
        { id: "L2.2.15.4", title: "Power series and functions of operators" },
        { id: "L2.2.15.5", title: "Spectral theory of normal operators" },
      ],
    },
  ],
  "C2.3": [
    {
      id: "U2.3.1",
      title: "The real numbers",
      lessons: [
        { id: "L2.3.1.1", title: "Why the rationals are not enough" },
        { id: "L2.3.1.2", title: "Sets, functions and induction" },
        { id: "L2.3.1.3", title: "The algebraic and order properties of R" },
        { id: "L2.3.1.4", title: "The axiom of completeness" },
        { id: "L2.3.1.5", title: "The Archimedean property and density" },
        { id: "L2.3.1.6", title: "Intervals, nested intervals and decimals" },
        { id: "L2.3.1.7", title: "Constructing R from Q by cuts" },
      ],
    },
    {
      id: "U2.3.2",
      title: "Cardinality",
      lessons: [
        { id: "L2.3.2.1", title: "Finite and infinite sets" },
        { id: "L2.3.2.2", title: "Countable sets" },
        { id: "L2.3.2.3", title: "Uncountable sets and the diagonal argument" },
        { id: "L2.3.2.4", title: "Power sets and the Schröder–Bernstein theorem" },
      ],
    },
    {
      id: "U2.3.3",
      title: "Sequences and their limits",
      lessons: [
        { id: "L2.3.3.1", title: "Rearrangements: a warning" },
        { id: "L2.3.3.2", title: "The limit of a sequence" },
        { id: "L2.3.3.3", title: "The algebraic and order limit theorems" },
        { id: "L2.3.3.4", title: "Standard limits and the squeeze theorem" },
      ],
    },
    {
      id: "U2.3.4",
      title: "Completeness and sequences",
      lessons: [
        { id: "L2.3.4.1", title: "The monotone convergence theorem" },
        { id: "L2.3.4.2", title: "Subsequences and the Bolzano–Weierstrass theorem" },
        { id: "L2.3.4.3", title: "Limit superior and limit inferior" },
        { id: "L2.3.4.4", title: "The Cauchy criterion" },
        { id: "L2.3.4.5", title: "Contractive and properly divergent sequences" },
      ],
    },
    {
      id: "U2.3.5",
      title: "Infinite series",
      lessons: [
        { id: "L2.3.5.1", title: "Series, the Cauchy criterion and comparison" },
        { id: "L2.3.5.2", title: "Tests for absolute convergence" },
        { id: "L2.3.5.3", title: "Conditional convergence" },
        { id: "L2.3.5.4", title: "Rearrangements of series" },
        { id: "L2.3.5.5", title: "Double sums and products of series" },
      ],
    },
    {
      id: "U2.3.6",
      title: "The topology of R",
      lessons: [
        { id: "L2.3.6.1", title: "The Cantor set" },
        { id: "L2.3.6.2", title: "Open and closed sets" },
        { id: "L2.3.6.3", title: "Limit points and closure" },
        { id: "L2.3.6.4", title: "Compact sets" },
        { id: "L2.3.6.5", title: "Open covers and the Heine–Borel theorem" },
        { id: "L2.3.6.6", title: "Perfect sets and connected sets" },
        { id: "L2.3.6.7", title: "Baire's theorem" },
      ],
    },
    {
      id: "U2.3.7",
      title: "Functional limits",
      lessons: [
        { id: "L2.3.7.1", title: "The functions of Dirichlet and Thomae" },
        { id: "L2.3.7.2", title: "The limit of a function" },
        { id: "L2.3.7.3", title: "Limit theorems for functions" },
        { id: "L2.3.7.4", title: "One-sided and infinite limits" },
      ],
    },
    {
      id: "U2.3.8",
      title: "Continuity",
      lessons: [
        { id: "L2.3.8.1", title: "Continuous functions" },
        { id: "L2.3.8.2", title: "Continuity and compactness" },
        { id: "L2.3.8.3", title: "Uniform continuity" },
        { id: "L2.3.8.4", title: "The intermediate value theorem" },
        { id: "L2.3.8.5", title: "Monotone and inverse functions" },
        { id: "L2.3.8.6", title: "Sets of discontinuity" },
      ],
    },
    {
      id: "U2.3.9",
      title: "The derivative",
      lessons: [
        { id: "L2.3.9.1", title: "The derivative and Carathéodory's theorem" },
        { id: "L2.3.9.2", title: "Darboux's theorem" },
        { id: "L2.3.9.3", title: "The mean value theorems" },
        { id: "L2.3.9.4", title: "L'Hôpital's rules" },
        { id: "L2.3.9.5", title: "Taylor's theorem" },
        { id: "L2.3.9.6", title: "Convexity and Newton's method" },
        { id: "L2.3.9.7", title: "A continuous nowhere-differentiable function" },
      ],
    },
    {
      id: "U2.3.10",
      title: "The Riemann integral",
      lessons: [
        { id: "L2.3.10.1", title: "Upper and lower sums" },
        { id: "L2.3.10.2", title: "Riemann sums and integrability" },
        { id: "L2.3.10.3", title: "Integrating functions with discontinuities" },
        { id: "L2.3.10.4", title: "Properties of the integral" },
        { id: "L2.3.10.5", title: "The fundamental theorem of calculus" },
        { id: "L2.3.10.6", title: "Substitution, parts and the integral remainder" },
        { id: "L2.3.10.7", title: "Lebesgue's criterion for integrability" },
        { id: "L2.3.10.8", title: "Approximate integration" },
      ],
    },
    {
      id: "U2.3.11",
      title: "The generalised Riemann integral",
      lessons: [
        { id: "L2.3.11.1", title: "Gauges and Cousin's lemma" },
        { id: "L2.3.11.2", title: "The generalised Riemann integral" },
        { id: "L2.3.11.3", title: "Every derivative is integrable" },
        { id: "L2.3.11.4", title: "Improper integrals and infinite intervals" },
      ],
    },
  ],
  "C2.4": [
    {
      id: "U2.4.1",
      title: "Metric spaces",
      lessons: [
        { id: "L2.4.1.1", title: "Distance in general: metric spaces" },
        { id: "L2.4.1.2", title: "Normed spaces and Euclidean space" },
        { id: "L2.4.1.3", title: "Sequences in a metric space" },
        { id: "L2.4.1.4", title: "Open sets, closed sets and limit points" },
        { id: "L2.4.1.5", title: "Closure, interior, boundary and density" },
        { id: "L2.4.1.6", title: "Subspaces and products" },
      ],
    },
    {
      id: "U2.4.2",
      title: "Compactness",
      lessons: [
        { id: "L2.4.2.1", title: "Open covers and compact sets" },
        { id: "L2.4.2.2", title: "The Heine–Borel theorem in Euclidean space" },
        { id: "L2.4.2.3", title: "Sequential compactness" },
        { id: "L2.4.2.4", title: "Total boundedness and the Lebesgue number" },
        { id: "L2.4.2.5", title: "Perfect sets and Cantor sets" },
      ],
    },
    {
      id: "U2.4.3",
      title: "Completeness and connectedness",
      lessons: [
        { id: "L2.4.3.1", title: "Cauchy sequences and complete spaces" },
        { id: "L2.4.3.2", title: "The completion of a metric space" },
        { id: "L2.4.3.3", title: "The Baire category theorem" },
        { id: "L2.4.3.4", title: "Connected sets" },
        { id: "L2.4.3.5", title: "Path-connected sets" },
      ],
    },
    {
      id: "U2.4.4",
      title: "Continuity on metric spaces",
      lessons: [
        { id: "L2.4.4.1", title: "Limits and continuity between metric spaces" },
        { id: "L2.4.4.2", title: "Continuity, open sets and homeomorphisms" },
        { id: "L2.4.4.3", title: "Continuity and compactness" },
        { id: "L2.4.4.4", title: "Continuity and connectedness" },
        { id: "L2.4.4.5", title: "The contraction mapping principle" },
      ],
    },
    {
      id: "U2.4.5",
      title: "Series, products and summability",
      lessons: [
        { id: "L2.4.5.1", title: "Complex series on the unit circle" },
        { id: "L2.4.5.2", title: "Double sequences and double series" },
        { id: "L2.4.5.3", title: "Cesàro summability" },
        { id: "L2.4.5.4", title: "Infinite products and Euler's product" },
      ],
    },
    {
      id: "U2.4.6",
      title: "Bounded variation and arc length",
      lessons: [
        { id: "L2.4.6.1", title: "Functions of bounded variation" },
        { id: "L2.4.6.2", title: "Total variation and the Jordan decomposition" },
        { id: "L2.4.6.3", title: "Rectifiable curves and arc length" },
      ],
    },
    {
      id: "U2.4.7",
      title: "The Riemann–Stieltjes integral",
      lessons: [
        { id: "L2.4.7.1", title: "Integrating against an integrator" },
        { id: "L2.4.7.2", title: "Which functions are integrable" },
        { id: "L2.4.7.3", title: "Properties, step integrators and sums" },
        { id: "L2.4.7.4", title: "Euler's summation formula" },
        { id: "L2.4.7.5", title: "Integration, differentiation and integration by parts" },
        { id: "L2.4.7.6", title: "Vector-valued integrals and integrals with a parameter" },
      ],
    },
    {
      id: "U2.4.8",
      title: "Uniform convergence",
      lessons: [
        { id: "L2.4.8.1", title: "Pointwise limits: what goes wrong" },
        { id: "L2.4.8.2", title: "Uniform convergence and the Weierstrass M-test" },
        { id: "L2.4.8.3", title: "Uniform convergence and continuity" },
        { id: "L2.4.8.4", title: "Uniform convergence and integration" },
        { id: "L2.4.8.5", title: "Uniform convergence and differentiation" },
        { id: "L2.4.8.6", title: "A space-filling curve" },
      ],
    },
    {
      id: "U2.4.9",
      title: "Compactness and approximation in function spaces",
      lessons: [
        { id: "L2.4.9.1", title: "Equicontinuous families" },
        { id: "L2.4.9.2", title: "The Arzelà–Ascoli theorem" },
        { id: "L2.4.9.3", title: "The Weierstrass approximation theorem" },
        { id: "L2.4.9.4", title: "The Stone–Weierstrass theorem" },
        { id: "L2.4.9.5", title: "Picard's theorem: contractions and differential equations" },
        { id: "L2.4.9.6", title: "Peano's existence theorem" },
        { id: "L2.4.9.7", title: "The typical continuous function" },
      ],
    },
    {
      id: "U2.4.10",
      title: "Power series and the elementary functions",
      lessons: [
        { id: "L2.4.10.1", title: "Power series and uniform convergence" },
        { id: "L2.4.10.2", title: "Abel's theorem and Tauber's theorem" },
        { id: "L2.4.10.3", title: "Analytic functions and the identity theorem" },
        { id: "L2.4.10.4", title: "Taylor series, Bernstein's theorem and the binomial series" },
        { id: "L2.4.10.5", title: "The exponential and the logarithm" },
        { id: "L2.4.10.6", title: "The trigonometric functions and π" },
        { id: "L2.4.10.7", title: "The fundamental theorem of algebra" },
      ],
    },
    {
      id: "U2.4.11",
      title: "Fourier series",
      lessons: [
        { id: "L2.4.11.1", title: "Orthonormal systems and Bessel's inequality" },
        { id: "L2.4.11.2", title: "The Dirichlet kernel and localisation" },
        { id: "L2.4.11.3", title: "Pointwise convergence of Fourier series" },
        { id: "L2.4.11.4", title: "Fejér's theorem" },
        { id: "L2.4.11.5", title: "Parseval's theorem and Euler's sums" },
        { id: "L2.4.11.6", title: "The Fourier integral and Poisson summation" },
      ],
    },
    {
      id: "U2.4.12",
      title: "The gamma function",
      lessons: [
        { id: "L2.4.12.1", title: "The gamma function and the Bohr–Mollerup theorem" },
        { id: "L2.4.12.2", title: "The beta function and Stirling's formula" },
      ],
    },
  ],
  "C2.5": [
    {
      id: "U2.5.1",
      title: "Groups",
      lessons: [
        { id: "L2.5.1.1", title: "Binary operations and the group axioms" },
        { id: "L2.5.1.2", title: "First consequences and the order of an element" },
        { id: "L2.5.1.3", title: "Dihedral groups" },
        { id: "L2.5.1.4", title: "Symmetric groups and cycle notation" },
        { id: "L2.5.1.5", title: "Matrix groups and the quaternion group" },
      ],
    },
    {
      id: "U2.5.2",
      title: "Homomorphisms, actions and subgroups",
      lessons: [
        { id: "L2.5.2.1", title: "Homomorphisms and isomorphisms" },
        { id: "L2.5.2.2", title: "Group actions" },
        { id: "L2.5.2.3", title: "Subgroups" },
        { id: "L2.5.2.4", title: "Centralisers, normalisers, stabilisers and kernels" },
      ],
    },
    {
      id: "U2.5.3",
      title: "Cyclic groups and generators",
      lessons: [
        { id: "L2.5.3.1", title: "Subgroups of the integers" },
        { id: "L2.5.3.2", title: "Cyclic groups and their subgroups" },
        { id: "L2.5.3.3", title: "Subgroups generated by a subset" },
        { id: "L2.5.3.4", title: "The lattice of subgroups" },
      ],
    },
    {
      id: "U2.5.4",
      title: "Cosets and quotient groups",
      lessons: [
        { id: "L2.5.4.1", title: "Cosets and Lagrange's theorem" },
        { id: "L2.5.4.2", title: "Normal subgroups" },
        { id: "L2.5.4.3", title: "Quotient groups" },
        { id: "L2.5.4.4", title: "Products of subgroups and a counting principle" },
      ],
    },
    {
      id: "U2.5.5",
      title: "The isomorphism theorems",
      lessons: [
        { id: "L2.5.5.1", title: "The first isomorphism theorem" },
        { id: "L2.5.5.2", title: "The second and third isomorphism theorems and the correspondence theorem" },
        { id: "L2.5.5.3", title: "Composition series and the Hölder program" },
        { id: "L2.5.5.4", title: "Transpositions and the alternating group" },
      ],
    },
    {
      id: "U2.5.6",
      title: "Group actions",
      lessons: [
        { id: "L2.5.6.1", title: "Orbits, stabilisers and permutation representations" },
        { id: "L2.5.6.2", title: "Actions on cosets and Cayley's theorem" },
        { id: "L2.5.6.3", title: "Conjugation and the class equation" },
        { id: "L2.5.6.4", title: "Conjugacy in the symmetric group" },
        { id: "L2.5.6.5", title: "Automorphisms" },
        { id: "L2.5.6.6", title: "Counting orbits" },
      ],
    },
    {
      id: "U2.5.7",
      title: "Symmetry",
      lessons: [
        { id: "L2.5.7.1", title: "Isometries of the plane" },
        { id: "L2.5.7.2", title: "Finite groups of plane symmetries" },
        { id: "L2.5.7.3", title: "Discrete groups and the plane crystallographic groups" },
        { id: "L2.5.7.4", title: "Finite rotation groups in space" },
      ],
    },
    {
      id: "U2.5.8",
      title: "The Sylow theorems",
      lessons: [
        { id: "L2.5.8.1", title: "p-groups" },
        { id: "L2.5.8.2", title: "The Sylow theorems" },
        { id: "L2.5.8.3", title: "Using the Sylow theorems" },
        { id: "L2.5.8.4", title: "Groups of order 12" },
        { id: "L2.5.8.5", title: "The simplicity of the alternating groups" },
      ],
    },
    {
      id: "U2.5.9",
      title: "Direct products and abelian groups",
      lessons: [
        { id: "L2.5.9.1", title: "Direct products" },
        { id: "L2.5.9.2", title: "Finitely generated abelian groups" },
        { id: "L2.5.9.3", title: "Recognising direct products" },
      ],
    },
    {
      id: "U2.5.10",
      title: "Semidirect products",
      lessons: [
        { id: "L2.5.10.1", title: "Semidirect products" },
        { id: "L2.5.10.2", title: "Classifying groups with semidirect products" },
        { id: "L2.5.10.3", title: "The groups of small order" },
      ],
    },
    {
      id: "U2.5.11",
      title: "Nilpotent and solvable groups",
      lessons: [
        { id: "L2.5.11.1", title: "Nilpotent groups" },
        { id: "L2.5.11.2", title: "Solvable groups" },
        { id: "L2.5.11.3", title: "Groups of medium order" },
      ],
    },
    {
      id: "U2.5.12",
      title: "Free groups and presentations",
      lessons: [
        { id: "L2.5.12.1", title: "Free groups" },
        { id: "L2.5.12.2", title: "Generators and relations" },
        { id: "L2.5.12.3", title: "The Todd–Coxeter algorithm" },
      ],
    },
    {
      id: "U2.5.13",
      title: "Rings",
      lessons: [
        { id: "L2.5.13.1", title: "Rings: definitions and first examples" },
        { id: "L2.5.13.2", title: "Integral domains, division rings and fields" },
        { id: "L2.5.13.3", title: "Polynomial rings" },
        { id: "L2.5.13.4", title: "Matrix rings and group rings" },
      ],
    },
    {
      id: "U2.5.14",
      title: "Ideals and quotient rings",
      lessons: [
        { id: "L2.5.14.1", title: "Ring homomorphisms and ideals" },
        { id: "L2.5.14.2", title: "Quotient rings and the isomorphism theorems" },
        { id: "L2.5.14.3", title: "Adjoining elements" },
        { id: "L2.5.14.4", title: "Sums, products and generators of ideals" },
        { id: "L2.5.14.5", title: "Prime and maximal ideals" },
      ],
    },
    {
      id: "U2.5.15",
      title: "Fractions, products and the Chinese remainder theorem",
      lessons: [
        { id: "L2.5.15.1", title: "Rings of fractions" },
        { id: "L2.5.15.2", title: "Product rings and the Chinese remainder theorem" },
        { id: "L2.5.15.3", title: "Ideals and points: a first look at algebraic geometry" },
      ],
    },
    {
      id: "U2.5.16",
      title: "Euclidean domains, PIDs and UFDs",
      lessons: [
        { id: "L2.5.16.1", title: "Euclidean domains" },
        { id: "L2.5.16.2", title: "Principal ideal domains" },
        { id: "L2.5.16.3", title: "Unique factorisation domains" },
        { id: "L2.5.16.4", title: "The Gaussian integers and sums of two squares" },
      ],
    },
    {
      id: "U2.5.17",
      title: "Polynomial rings",
      lessons: [
        { id: "L2.5.17.1", title: "Polynomials over a field" },
        { id: "L2.5.17.2", title: "Gauss's lemma and polynomials over a UFD" },
        { id: "L2.5.17.3", title: "Irreducibility criteria" },
        { id: "L2.5.17.4", title: "Quotients of polynomial rings over a field" },
        { id: "L2.5.17.5", title: "Polynomials in several variables and Gröbner bases" },
      ],
    },
    {
      id: "U2.5.18",
      title: "Two theorems on division rings",
      lessons: [
        { id: "L2.5.18.1", title: "Wedderburn's theorem on finite division rings" },
        { id: "L2.5.18.2", title: "Integral quaternions and the four-square theorem" },
      ],
    },
  ],
  "C2.6": [
    {
      id: "U2.6.1",
      title: "Euclidean space",
      lessons: [
        { id: "L2.6.1.1", title: "Vectors, matrices and the sup norm" },
        { id: "L2.6.1.2", title: "Matrix inversion and determinants" },
        { id: "L2.6.1.3", title: "Topology of Euclidean space" },
      ],
    },
    {
      id: "U2.6.2",
      title: "The derivative",
      lessons: [
        { id: "L2.6.2.1", title: "The derivative as a linear map" },
        { id: "L2.6.2.2", title: "Partial derivatives and the Jacobian matrix" },
        { id: "L2.6.2.3", title: "Continuously differentiable functions" },
        { id: "L2.6.2.4", title: "The chain rule" },
        { id: "L2.6.2.5", title: "The mean value theorem in several variables" },
      ],
    },
    {
      id: "U2.6.3",
      title: "Higher derivatives and Taylor's theorem",
      lessons: [
        { id: "L2.6.3.1", title: "Higher derivatives and mixed partials" },
        { id: "L2.6.3.2", title: "Taylor polynomials in several variables" },
        { id: "L2.6.3.3", title: "Quadratic forms" },
        { id: "L2.6.3.4", title: "Classifying critical points" },
      ],
    },
    {
      id: "U2.6.4",
      title: "Solving nonlinear equations",
      lessons: [
        { id: "L2.6.4.1", title: "Newton's method and Kantorovich's theorem" },
        { id: "L2.6.4.2", title: "Superconvergence" },
        { id: "L2.6.4.3", title: "The inverse function theorem" },
        { id: "L2.6.4.4", title: "The implicit function theorem" },
        { id: "L2.6.4.5", title: "Inverse functions with bounds, and the rank theorem" },
      ],
    },
    {
      id: "U2.6.5",
      title: "Manifolds and constrained extrema",
      lessons: [
        { id: "L2.6.5.1", title: "Smooth curves and surfaces" },
        { id: "L2.6.5.2", title: "Manifolds as graphs, level sets and images" },
        { id: "L2.6.5.3", title: "Lagrange multipliers" },
        { id: "L2.6.5.4", title: "Curvature of curves and surfaces" },
      ],
    },
    {
      id: "U2.6.6",
      title: "The integral over a rectangle",
      lessons: [
        { id: "L2.6.6.1", title: "Partitions and the integral over a rectangle" },
        { id: "L2.6.6.2", title: "Sets of measure zero" },
        { id: "L2.6.6.3", title: "Lebesgue's criterion for integrability" },
        { id: "L2.6.6.4", title: "Fubini's theorem" },
      ],
    },
    {
      id: "U2.6.7",
      title: "Integrals over bounded sets",
      lessons: [
        { id: "L2.6.7.1", title: "Integrating over a bounded set" },
        { id: "L2.6.7.2", title: "Rectifiable sets and volume" },
        { id: "L2.6.7.3", title: "Improper integrals" },
        { id: "L2.6.7.4", title: "Probability and numerical integration" },
      ],
    },
    {
      id: "U2.6.8",
      title: "Change of variables",
      lessons: [
        { id: "L2.6.8.1", title: "Partitions of unity" },
        { id: "L2.6.8.2", title: "The change of variables theorem" },
        { id: "L2.6.8.3", title: "Diffeomorphisms built from primitive ones" },
        { id: "L2.6.8.4", title: "Proof of the change of variables theorem" },
        { id: "L2.6.8.5", title: "Applications of change of variables" },
      ],
    },
    {
      id: "U2.6.9",
      title: "Volume and manifolds",
      lessons: [
        { id: "L2.6.9.1", title: "The volume of a parallelepiped" },
        { id: "L2.6.9.2", title: "The volume of a parametrised manifold" },
        { id: "L2.6.9.3", title: "Manifolds in Euclidean space" },
        { id: "L2.6.9.4", title: "The boundary of a manifold" },
        { id: "L2.6.9.5", title: "Integrating a scalar function over a manifold" },
      ],
    },
    {
      id: "U2.6.10",
      title: "Multilinear algebra",
      lessons: [
        { id: "L2.6.10.1", title: "Tensors" },
        { id: "L2.6.10.2", title: "Alternating tensors" },
        { id: "L2.6.10.3", title: "The wedge product" },
      ],
    },
    {
      id: "U2.6.11",
      title: "Differential forms",
      lessons: [
        { id: "L2.6.11.1", title: "Tangent vectors and differential forms" },
        { id: "L2.6.11.2", title: "The exterior derivative" },
        { id: "L2.6.11.3", title: "Forms and vector fields" },
        { id: "L2.6.11.4", title: "Pullbacks" },
      ],
    },
    {
      id: "U2.6.12",
      title: "Integrating forms",
      lessons: [
        { id: "L2.6.12.1", title: "Integrating forms over parametrised manifolds" },
        { id: "L2.6.12.2", title: "Cubes, chains and boundaries" },
        { id: "L2.6.12.3", title: "Stokes' theorem for chains" },
      ],
    },
    {
      id: "U2.6.13",
      title: "Orientation",
      lessons: [
        { id: "L2.6.13.1", title: "Orientable manifolds" },
        { id: "L2.6.13.2", title: "The induced orientation of a boundary" },
        { id: "L2.6.13.3", title: "Integrating forms over oriented manifolds" },
        { id: "L2.6.13.4", title: "What forms and their integrals measure" },
      ],
    },
    {
      id: "U2.6.14",
      title: "Stokes' theorem",
      lessons: [
        { id: "L2.6.14.1", title: "The generalised Stokes theorem" },
        { id: "L2.6.14.2", title: "Green, Gauss and Stokes" },
      ],
    },
    {
      id: "U2.6.15",
      title: "Closed forms and exact forms",
      lessons: [
        { id: "L2.6.15.1", title: "Closed forms, exact forms and potentials" },
        { id: "L2.6.15.2", title: "The Poincaré lemma" },
        { id: "L2.6.15.3", title: "The de Rham groups of punctured Euclidean space" },
        { id: "L2.6.15.4", title: "Winding numbers, retractions and Brouwer's fixed point theorem" },
      ],
    },
    {
      id: "U2.6.16",
      title: "Beyond Euclidean space",
      lessons: [{ id: "L2.6.16.1", title: "Abstract manifolds and Riemannian manifolds" }],
    },
  ],
  "C2.7": [
    {
      id: "U2.7.1",
      title: "First-order equations",
      lessons: [
        { id: "L2.7.1.1", title: "Evolution, phase space and the simplest equation" },
        { id: "L2.7.1.2", title: "Flows on the line: fixed points and stability" },
        { id: "L2.7.1.3", title: "Existence, uniqueness and why a line flow cannot oscillate" },
        { id: "L2.7.1.4", title: "The logistic model and harvesting" },
        { id: "L2.7.1.5", title: "Periodic harvesting and the Poincaré map" },
        { id: "L2.7.1.6", title: "Solving equations on the computer" },
      ],
    },
    {
      id: "U2.7.2",
      title: "Integrating equations by hand",
      lessons: [
        { id: "L2.7.2.1", title: "Direct products and separable variables" },
        { id: "L2.7.2.2", title: "First-order linear equations and the influence function" },
        { id: "L2.7.2.3", title: "Phase flows and changes of variables" },
        { id: "L2.7.2.4", title: "Symmetries, homogeneous and quasi-homogeneous equations" },
      ],
    },
    {
      id: "U2.7.3",
      title: "Bifurcations on the line",
      lessons: [
        { id: "L2.7.3.1", title: "The saddle-node bifurcation" },
        { id: "L2.7.3.2", title: "Transcritical and pitchfork bifurcations" },
        { id: "L2.7.3.3", title: "Imperfect bifurcations, catastrophes and insect outbreaks" },
      ],
    },
    {
      id: "U2.7.4",
      title: "Flows on the circle",
      lessons: [
        { id: "L2.7.4.1", title: "Uniform and nonuniform oscillators" },
        { id: "L2.7.4.2", title: "Phase locking: the overdamped pendulum and fireflies" },
      ],
    },
    {
      id: "U2.7.5",
      title: "Planar linear systems",
      lessons: [
        { id: "L2.7.5.1", title: "Planar systems and the linearity principle" },
        { id: "L2.7.5.2", title: "Phase portraits: real, complex and repeated eigenvalues" },
        { id: "L2.7.5.3", title: "Canonical forms by changing coordinates" },
        { id: "L2.7.5.4", title: "The trace–determinant plane" },
        { id: "L2.7.5.5", title: "Conjugacy and the dynamical classification" },
      ],
    },
    {
      id: "U2.7.6",
      title: "The exponential of an operator",
      lessons: [
        { id: "L2.7.6.1", title: "Operator norms and the exponential series" },
        { id: "L2.7.6.2", title: "One-parameter groups and the fundamental theorem" },
        { id: "L2.7.6.3", title: "The determinant of an exponential" },
        { id: "L2.7.6.4", title: "Complexification and computing the exponential" },
      ],
    },
    {
      id: "U2.7.7",
      title: "Higher-dimensional linear systems",
      lessons: [
        { id: "L2.7.7.1", title: "Distinct eigenvalues, harmonic oscillators and genericity" },
        { id: "L2.7.7.2", title: "Repeated eigenvalues, quasi-polynomials and resonance" },
        { id: "L2.7.7.3", title: "Stability and the topological classification of linear flows" },
        { id: "L2.7.7.4", title: "Purely imaginary eigenvalues and flows on tori" },
      ],
    },
    {
      id: "U2.7.8",
      title: "Nonautonomous linear equations",
      lessons: [
        { id: "L2.7.8.1", title: "The space of solutions, the Wronskian and Liouville's theorem" },
        { id: "L2.7.8.2", title: "Sturm's theorems on zeros" },
        { id: "L2.7.8.3", title: "Periodic coefficients and parametric resonance" },
        { id: "L2.7.8.4", title: "Variation of constants" },
      ],
    },
    {
      id: "U2.7.9",
      title: "Existence, uniqueness and the flow",
      lessons: [
        { id: "L2.7.9.1", title: "Dynamical systems and the existence theorem" },
        { id: "L2.7.9.2", title: "Contraction mappings and Picard's proof" },
        { id: "L2.7.9.3", title: "Continuous dependence and extending solutions" },
        { id: "L2.7.9.4", title: "The variational equation and the smoothness of the flow" },
        { id: "L2.7.9.5", title: "The rectification theorem and equations of higher order" },
      ],
    },
    {
      id: "U2.7.10",
      title: "Phase curves and first integrals",
      lessons: [
        { id: "L2.7.10.1", title: "Phase curves of autonomous systems" },
        { id: "L2.7.10.2", title: "Derivatives along a vector field and first integrals" },
        { id: "L2.7.10.3", title: "First-order partial differential equations" },
        { id: "L2.7.10.4", title: "Conservative systems with one degree of freedom" },
      ],
    },
    {
      id: "U2.7.11",
      title: "Equilibria of nonlinear systems",
      lessons: [
        { id: "L2.7.11.1", title: "Phase portraits and linearisation" },
        { id: "L2.7.11.2", title: "Nonlinear sinks and sources" },
        { id: "L2.7.11.3", title: "Saddles and the stable manifold theorem" },
        { id: "L2.7.11.4", title: "Stability, and rabbits versus sheep" },
        { id: "L2.7.11.5", title: "Bifurcations of equilibria in the plane" },
      ],
    },
    {
      id: "U2.7.12",
      title: "Global techniques",
      lessons: [
        { id: "L2.7.12.1", title: "Nullclines" },
        { id: "L2.7.12.2", title: "Lyapunov functions" },
        { id: "L2.7.12.3", title: "Gradient systems" },
        { id: "L2.7.12.4", title: "Hamiltonian, conservative and reversible systems" },
        { id: "L2.7.12.5", title: "The pendulum" },
        { id: "L2.7.12.6", title: "Index theory" },
      ],
    },
    {
      id: "U2.7.13",
      title: "Closed orbits and limit sets",
      lessons: [
        { id: "L2.7.13.1", title: "Limit sets" },
        { id: "L2.7.13.2", title: "Local sections and flow boxes" },
        { id: "L2.7.13.3", title: "The Poincaré–Bendixson theorem" },
        { id: "L2.7.13.4", title: "Ruling out closed orbits, and finding them" },
      ],
    },
    {
      id: "U2.7.14",
      title: "Oscillators",
      lessons: [
        { id: "L2.7.14.1", title: "Circuits and Liénard systems" },
        { id: "L2.7.14.2", title: "The van der Pol equation" },
        { id: "L2.7.14.3", title: "Relaxation oscillations" },
        { id: "L2.7.14.4", title: "Weakly nonlinear oscillators and two-timing" },
      ],
    },
    {
      id: "U2.7.15",
      title: "Bifurcations in the plane",
      lessons: [
        { id: "L2.7.15.1", title: "Hopf bifurcations" },
        { id: "L2.7.15.2", title: "Oscillating chemical reactions" },
        { id: "L2.7.15.3", title: "Global bifurcations of cycles and hysteresis" },
        { id: "L2.7.15.4", title: "Coupled oscillators and quasiperiodicity" },
        { id: "L2.7.15.5", title: "Poincaré maps" },
      ],
    },
    {
      id: "U2.7.16",
      title: "Models from biology",
      lessons: [
        { id: "L2.7.16.1", title: "Infectious diseases" },
        { id: "L2.7.16.2", title: "Predators and prey" },
        { id: "L2.7.16.3", title: "Competing species" },
      ],
    },
    {
      id: "U2.7.17",
      title: "Mechanics",
      lessons: [
        { id: "L2.7.17.1", title: "Newton's second law and central forces" },
        { id: "L2.7.17.2", title: "Kepler's first law and the two-body problem" },
        { id: "L2.7.17.3", title: "Blowing up the singularity" },
      ],
    },
    {
      id: "U2.7.18",
      title: "The Lorenz system",
      lessons: [
        { id: "L2.7.18.1", title: "A chaotic waterwheel" },
        { id: "L2.7.18.2", title: "Simple properties of the Lorenz equations" },
        { id: "L2.7.18.3", title: "Chaos on a strange attractor" },
        { id: "L2.7.18.4", title: "The Lorenz map and a geometric model" },
        { id: "L2.7.18.5", title: "Exploring parameter space, and synchronised chaos" },
      ],
    },
    {
      id: "U2.7.19",
      title: "One-dimensional maps",
      lessons: [
        { id: "L2.7.19.1", title: "Fixed points, cobwebs and bifurcations of maps" },
        { id: "L2.7.19.2", title: "The logistic map" },
        { id: "L2.7.19.3", title: "Symbolic dynamics, the shift and the Cantor set" },
        { id: "L2.7.19.4", title: "Liapunov exponents" },
        { id: "L2.7.19.5", title: "Universality and renormalisation" },
      ],
    },
    {
      id: "U2.7.20",
      title: "Fractals and strange attractors",
      lessons: [
        { id: "L2.7.20.1", title: "Self-similar fractals and their dimension" },
        { id: "L2.7.20.2", title: "Box, pointwise and correlation dimensions" },
        { id: "L2.7.20.3", title: "The baker's map and the Hénon map" },
        { id: "L2.7.20.4", title: "The Rössler system, chemical chaos and the forced double well" },
      ],
    },
    {
      id: "U2.7.21",
      title: "Homoclinic phenomena",
      lessons: [
        { id: "L2.7.21.1", title: "The Shilnikov system" },
        { id: "L2.7.21.2", title: "The horseshoe map" },
        { id: "L2.7.21.3", title: "The double scroll, homoclinic bifurcations and the Chua circuit" },
      ],
    },
    {
      id: "U2.7.22",
      title: "Differential equations on manifolds",
      lessons: [
        { id: "L2.7.22.1", title: "Manifolds, tangent bundles and vector fields" },
        { id: "L2.7.22.2", title: "The phase flow on a compact manifold" },
        { id: "L2.7.22.3", title: "The sum of the indices on a sphere" },
      ],
    },
  ],
  "C2.8": [
    {
      id: "U2.8.1",
      title: "Probability and counting",
      lessons: [
        { id: "L2.8.1.1", title: "Sample spaces, events and equally likely outcomes" },
        { id: "L2.8.1.2", title: "Counting for probability" },
        { id: "L2.8.1.3", title: "The axioms of probability" },
        { id: "L2.8.1.4", title: "Infinite sample spaces and continuity" },
      ],
    },
    {
      id: "U2.8.2",
      title: "Conditional probability",
      lessons: [
        { id: "L2.8.2.1", title: "Conditional probability and the multiplication rule" },
        { id: "L2.8.2.2", title: "Bayes' rule and the law of total probability" },
        { id: "L2.8.2.3", title: "Independence and conditional independence" },
        { id: "L2.8.2.4", title: "Conditioning as a strategy: the gambler's ruin" },
        { id: "L2.8.2.5", title: "Pitfalls and paradoxes" },
      ],
    },
    {
      id: "U2.8.3",
      title: "Random variables and their distributions",
      lessons: [
        { id: "L2.8.3.1", title: "Random variables and probability mass functions" },
        { id: "L2.8.3.2", title: "Bernoulli, binomial and hypergeometric" },
        { id: "L2.8.3.3", title: "Distribution functions and functions of random variables" },
        { id: "L2.8.3.4", title: "Independent random variables" },
      ],
    },
    {
      id: "U2.8.4",
      title: "Expectation",
      lessons: [
        { id: "L2.8.4.1", title: "Expectation and its linearity" },
        { id: "L2.8.4.2", title: "Geometric and negative binomial" },
        { id: "L2.8.4.3", title: "Indicators and the fundamental bridge" },
        { id: "L2.8.4.4", title: "Functions of random variables, and variance" },
        { id: "L2.8.4.5", title: "The Poisson distribution" },
        { id: "L2.8.4.6", title: "Probability as a tool for proving existence" },
      ],
    },
    {
      id: "U2.8.5",
      title: "Continuous random variables",
      lessons: [
        { id: "L2.8.5.1", title: "Densities" },
        { id: "L2.8.5.2", title: "The uniform distribution and its universality" },
        { id: "L2.8.5.3", title: "The normal distribution" },
        { id: "L2.8.5.4", title: "The exponential distribution and hazard rates" },
        { id: "L2.8.5.5", title: "Poisson arrivals, and symmetry among continuous variables" },
      ],
    },
    {
      id: "U2.8.6",
      title: "Moments",
      lessons: [
        { id: "L2.8.6.1", title: "Summaries of a distribution" },
        { id: "L2.8.6.2", title: "Moment generating functions" },
        { id: "L2.8.6.3", title: "Probability generating functions, coin patterns and hashing" },
      ],
    },
    {
      id: "U2.8.7",
      title: "Joint distributions",
      lessons: [
        { id: "L2.8.7.1", title: "Joint, marginal and conditional: the discrete case" },
        { id: "L2.8.7.2", title: "Joint densities" },
        { id: "L2.8.7.3", title: "Covariance and correlation" },
        { id: "L2.8.7.4", title: "The multinomial distribution" },
        { id: "L2.8.7.5", title: "The multivariate normal distribution" },
      ],
    },
    {
      id: "U2.8.8",
      title: "Transformations",
      lessons: [
        { id: "L2.8.8.1", title: "Change of variables" },
        { id: "L2.8.8.2", title: "Convolutions" },
        { id: "L2.8.8.3", title: "The beta distribution" },
        { id: "L2.8.8.4", title: "The gamma distribution and the bank–post office story" },
        { id: "L2.8.8.5", title: "Order statistics and exchangeable variables" },
      ],
    },
    {
      id: "U2.8.9",
      title: "Conditional expectation",
      lessons: [
        { id: "L2.8.9.1", title: "Conditional expectation given an event" },
        { id: "L2.8.9.2", title: "Conditional expectation given a random variable" },
        { id: "L2.8.9.3", title: "Conditional variance and Eve's law" },
        { id: "L2.8.9.4", title: "Projection and prediction" },
      ],
    },
    {
      id: "U2.8.10",
      title: "Inequalities and limit theorems",
      lessons: [
        { id: "L2.8.10.1", title: "Inequalities" },
        { id: "L2.8.10.2", title: "The laws of large numbers" },
        { id: "L2.8.10.3", title: "The central limit theorem" },
        { id: "L2.8.10.4", title: "Chi-square and Student's t" },
      ],
    },
    {
      id: "U2.8.11",
      title: "Entropy and coding",
      lessons: [
        { id: "L2.8.11.1", title: "Surprise and entropy" },
        { id: "L2.8.11.2", title: "Coding and noisy channels" },
      ],
    },
    {
      id: "U2.8.12",
      title: "Markov chains",
      lessons: [
        { id: "L2.8.12.1", title: "The Markov property and the transition matrix" },
        { id: "L2.8.12.2", title: "Classifying states" },
        { id: "L2.8.12.3", title: "Recurrence and random walks" },
        { id: "L2.8.12.4", title: "Stationary distributions and convergence" },
        { id: "L2.8.12.5", title: "Reversibility" },
      ],
    },
    {
      id: "U2.8.13",
      title: "Simulation and Markov chain Monte Carlo",
      lessons: [
        { id: "L2.8.13.1", title: "Simulating random variables" },
        { id: "L2.8.13.2", title: "Reducing the variance" },
        { id: "L2.8.13.3", title: "The Metropolis–Hastings algorithm" },
        { id: "L2.8.13.4", title: "Gibbs sampling" },
      ],
    },
    {
      id: "U2.8.14",
      title: "Poisson processes",
      lessons: [
        { id: "L2.8.14.1", title: "Poisson processes in one dimension" },
        { id: "L2.8.14.2", title: "Conditioning, superposition and thinning" },
        { id: "L2.8.14.3", title: "Poisson processes in the plane" },
      ],
    },
    {
      id: "U2.8.15",
      title: "The measure behind probability",
      lessons: [
        { id: "L2.8.15.1", title: "Events that cannot be measured, and probability spaces" },
        { id: "L2.8.15.2", title: "Random variables and expected value" },
        { id: "L2.8.15.3", title: "Almost sure convergence" },
        { id: "L2.8.15.4", title: "Convergence in probability and in distribution" },
        { id: "L2.8.15.5", title: "The strong law and the ergodic theorem" },
      ],
    },
    {
      id: "U2.8.16",
      title: "Coupling and Stein's method",
      lessons: [
        { id: "L2.8.16.1", title: "Coupling and Le Cam's theorem" },
        { id: "L2.8.16.2", title: "The Stein–Chen method" },
        { id: "L2.8.16.3", title: "Stein's method for the geometric and exponential" },
        { id: "L2.8.16.4", title: "Stein's method for the normal" },
      ],
    },
    {
      id: "U2.8.17",
      title: "Martingales",
      lessons: [
        { id: "L2.8.17.1", title: "Conditional expectation given a sigma-field" },
        { id: "L2.8.17.2", title: "Martingales and the stopping theorem" },
        { id: "L2.8.17.3", title: "Patterns, ruin and other applications of stopping" },
        { id: "L2.8.17.4", title: "The Hoeffding–Azuma inequality" },
        { id: "L2.8.17.5", title: "Submartingales and the convergence theorem" },
      ],
    },
    {
      id: "U2.8.18",
      title: "Bounding probabilities and expectations",
      lessons: [
        { id: "L2.8.18.1", title: "Importance sampling and Chernoff bounds" },
        { id: "L2.8.18.2", title: "Second moments and the maximum" },
        { id: "L2.8.18.3", title: "Stochastic orderings" },
      ],
    },
    {
      id: "U2.8.19",
      title: "Renewal theory",
      lessons: [
        { id: "L2.8.19.1", title: "Renewal processes and Wald's equation" },
        { id: "L2.8.19.2", title: "Renewal rewards and the inspection paradox" },
        { id: "L2.8.19.3", title: "Queues and Blackwell's theorem" },
      ],
    },
    {
      id: "U2.8.20",
      title: "Brownian motion",
      lessons: [
        { id: "L2.8.20.1", title: "Brownian motion and its martingales" },
        { id: "L2.8.20.2", title: "Constructing Brownian motion" },
        { id: "L2.8.20.3", title: "Embedding, and the central limit theorem again" },
      ],
    },
  ],
  "C3.1": [
    {
      id: "U3.1.1",
      title: "Field extensions",
      lessons: [
        { id: "L3.1.1.1", title: "Fields, characteristic and prime subfields" },
        { id: "L3.1.1.2", title: "Extensions and adjoining a root" },
        { id: "L3.1.1.3", title: "Algebraic elements and minimal polynomials" },
        { id: "L3.1.1.4", title: "The tower law" },
        { id: "L3.1.1.5", title: "Algebraic extensions and composites" },
      ],
    },
    {
      id: "U3.1.2",
      title: "Ruler and compass",
      lessons: [
        { id: "L3.1.2.1", title: "Constructible numbers" },
        { id: "L3.1.2.2", title: "Three impossible constructions" },
      ],
    },
    {
      id: "U3.1.3",
      title: "Splitting fields and algebraic closure",
      lessons: [
        { id: "L3.1.3.1", title: "Splitting fields" },
        { id: "L3.1.3.2", title: "Extending isomorphisms" },
        { id: "L3.1.3.3", title: "Algebraic closures" },
        { id: "L3.1.3.4", title: "Normal extensions" },
      ],
    },
    {
      id: "U3.1.4",
      title: "Separability",
      lessons: [
        { id: "L3.1.4.1", title: "Repeated roots and the derivative" },
        { id: "L3.1.4.2", title: "The Frobenius map, perfect fields and finite fields" },
        { id: "L3.1.4.3", title: "Separable extensions and the separable degree" },
        { id: "L3.1.4.4", title: "Purely inseparable extensions" },
      ],
    },
    {
      id: "U3.1.5",
      title: "Cyclotomic polynomials",
      lessons: [
        { id: "L3.1.5.1", title: "Roots of unity and cyclotomic polynomials" },
        { id: "L3.1.5.2", title: "The irreducibility of the cyclotomic polynomials" },
      ],
    },
    {
      id: "U3.1.6",
      title: "The fundamental theorem of Galois theory",
      lessons: [
        { id: "L3.1.6.1", title: "Automorphisms and fixed fields" },
        { id: "L3.1.6.2", title: "Characters and Artin's theorem" },
        { id: "L3.1.6.3", title: "Galois extensions" },
        { id: "L3.1.6.4", title: "The fundamental theorem" },
        { id: "L3.1.6.5", title: "Lattices of fields: worked examples" },
        { id: "L3.1.6.6", title: "Composites and natural irrationalities" },
        { id: "L3.1.6.7", title: "Primitive elements" },
        { id: "L3.1.6.8", title: "The fundamental theorem of algebra" },
      ],
    },
    {
      id: "U3.1.7",
      title: "Finite fields",
      lessons: [
        { id: "L3.1.7.1", title: "The Galois theory of finite fields" },
        { id: "L3.1.7.2", title: "Irreducible polynomials over finite fields" },
        { id: "L3.1.7.3", title: "Berlekamp's algorithm" },
      ],
    },
    {
      id: "U3.1.8",
      title: "Cyclotomic fields",
      lessons: [
        { id: "L3.1.8.1", title: "The Galois group of a cyclotomic field" },
        { id: "L3.1.8.2", title: "Gaussian periods and regular polygons" },
        { id: "L3.1.8.3", title: "Gauss sums and quadratic reciprocity" },
        { id: "L3.1.8.4", title: "Abelian extensions of the rationals" },
      ],
    },
    {
      id: "U3.1.9",
      title: "Galois groups of polynomials",
      lessons: [
        { id: "L3.1.9.1", title: "Symmetric functions and the general polynomial" },
        { id: "L3.1.9.2", title: "Discriminants and resultants" },
        { id: "L3.1.9.3", title: "The Galois group of a cubic" },
        { id: "L3.1.9.4", title: "The Galois group of a quartic" },
      ],
    },
    {
      id: "U3.1.10",
      title: "Norms, traces and cohomology",
      lessons: [
        { id: "L3.1.10.1", title: "Norm and trace" },
        { id: "L3.1.10.2", title: "Cyclic extensions and Hilbert's Theorem 90" },
        { id: "L3.1.10.3", title: "Kummer theory" },
        { id: "L3.1.10.4", title: "The normal basis theorem" },
        { id: "L3.1.10.5", title: "Factor sets and crossed products" },
        { id: "L3.1.10.6", title: "Frobenius's theorem on real division algebras" },
      ],
    },
    {
      id: "U3.1.11",
      title: "Solving equations by radicals",
      lessons: [
        { id: "L3.1.11.1", title: "Radical extensions and solvable groups" },
        { id: "L3.1.11.2", title: "The insolvability of the quintic" },
        { id: "L3.1.11.3", title: "Cubics and quartics: Cardano and Ferrari" },
        { id: "L3.1.11.4", title: "Real roots and real radicals" },
        { id: "L3.1.11.5", title: "Equations of prime degree" },
      ],
    },
    {
      id: "U3.1.12",
      title: "Computing Galois groups",
      lessons: [
        { id: "L3.1.12.1", title: "Reduction modulo a prime" },
        { id: "L3.1.12.2", title: "Resolvents and the quintic" },
        { id: "L3.1.12.3", title: "The inverse problem" },
      ],
    },
    {
      id: "U3.1.13",
      title: "The transcendence of e and π",
      lessons: [
        { id: "L3.1.13.1", title: "The transcendence of e and π" },
        { id: "L3.1.13.2", title: "The Lindemann–Weierstrass theorem" },
      ],
    },
    {
      id: "U3.1.14",
      title: "Infinite Galois theory",
      lessons: [
        { id: "L3.1.14.1", title: "The Krull topology" },
        { id: "L3.1.14.2", title: "The fundamental theorem for infinite extensions" },
        { id: "L3.1.14.3", title: "Some infinite Galois extensions" },
      ],
    },
    {
      id: "U3.1.15",
      title: "Transcendental extensions",
      lessons: [
        { id: "L3.1.15.1", title: "Algebraic independence and transcendence bases" },
        { id: "L3.1.15.2", title: "Rational function fields and Lüroth's theorem" },
        { id: "L3.1.15.3", title: "Linear disjointness and separability" },
      ],
    },
    {
      id: "U3.1.16",
      title: "Function fields and varieties",
      lessons: [
        { id: "L3.1.16.1", title: "Varieties and the Nullstellensatz" },
        { id: "L3.1.16.2", title: "Function fields and dimension" },
        { id: "L3.1.16.3", title: "Rational curves" },
        { id: "L3.1.16.4", title: "Derivations and differentials" },
        { id: "L3.1.16.5", title: "Tangent spaces and singular points" },
      ],
    },
  ],
  "C3.2": [
    {
      id: "U3.2.1",
      title: "The complex plane",
      lessons: [
        { id: "L3.2.1.1", title: "Complex numbers, from the cubic to Euler" },
        { id: "L3.2.1.2", title: "Geometry by complex algebra" },
        { id: "L3.2.1.3", title: "Motions and similarities of the plane" },
        { id: "L3.2.1.4", title: "Limits, compact sets and regions" },
        { id: "L3.2.1.5", title: "The Riemann sphere" },
      ],
    },
    {
      id: "U3.2.2",
      title: "Complex functions as mappings",
      lessons: [
        { id: "L3.2.2.1", title: "Powers, polynomials and Cassinian curves" },
        { id: "L3.2.2.2", title: "Power series and the disc of convergence" },
        { id: "L3.2.2.3", title: "The exponential, sine and cosine as mappings" },
        { id: "L3.2.2.4", title: "Multifunctions and branch points" },
        { id: "L3.2.2.5", title: "Averages over circles" },
      ],
    },
    {
      id: "U3.2.3",
      title: "The complex derivative",
      lessons: [
        { id: "L3.2.3.1", title: "Holomorphic functions" },
        { id: "L3.2.3.2", title: "The Cauchy–Riemann equations" },
        { id: "L3.2.3.3", title: "The amplitwist and conformality" },
        { id: "L3.2.3.4", title: "Differentiating by pictures" },
        { id: "L3.2.3.5", title: "Curvature and planetary orbits" },
      ],
    },
    {
      id: "U3.2.4",
      title: "Inversion and Möbius transformations",
      lessons: [
        { id: "L3.2.4.1", title: "Inversion in a circle" },
        { id: "L3.2.4.2", title: "Inversion at work" },
        { id: "L3.2.4.3", title: "Möbius transformations and the cross-ratio" },
        { id: "L3.2.4.4", title: "Fixed points, matrices and classification" },
        { id: "L3.2.4.5", title: "Reflections, and the maps of the disc and the half-plane" },
      ],
    },
    {
      id: "U3.2.5",
      title: "Integration along curves",
      lessons: [
        { id: "L3.2.5.1", title: "The integral along a curve" },
        { id: "L3.2.5.2", title: "Integrals as sums: a geometric view" },
        { id: "L3.2.5.3", title: "Primitives" },
      ],
    },
    {
      id: "U3.2.6",
      title: "Cauchy's theorem and Cauchy's formula",
      lessons: [
        { id: "L3.2.6.1", title: "Goursat's theorem" },
        { id: "L3.2.6.2", title: "Cauchy's theorem in a disc and for toy contours" },
        { id: "L3.2.6.3", title: "Evaluating some real integrals" },
        { id: "L3.2.6.4", title: "Cauchy's integral formula" },
        { id: "L3.2.6.5", title: "Taylor series and Cauchy's inequalities" },
        { id: "L3.2.6.6", title: "Liouville's theorem and the roots of polynomials" },
        { id: "L3.2.6.7", title: "Newton's method in the complex plane" },
      ],
    },
    {
      id: "U3.2.7",
      title: "The rigidity of holomorphic functions",
      lessons: [
        { id: "L3.2.7.1", title: "The uniqueness theorem and analytic continuation" },
        { id: "L3.2.7.2", title: "Morera's theorem, limits and integrals of holomorphic functions" },
        { id: "L3.2.7.3", title: "The maximum modulus principle and saddle points" },
        { id: "L3.2.7.4", title: "The reflection principle" },
        { id: "L3.2.7.5", title: "Runge's theorem" },
      ],
    },
    {
      id: "U3.2.8",
      title: "Singularities and residues",
      lessons: [
        { id: "L3.2.8.1", title: "Zeros and poles" },
        { id: "L3.2.8.2", title: "Laurent series" },
        { id: "L3.2.8.3", title: "The residue formula" },
        { id: "L3.2.8.4", title: "Removable and essential singularities" },
        { id: "L3.2.8.5", title: "Meromorphic functions and partial fractions" },
      ],
    },
    {
      id: "U3.2.9",
      title: "Residues at work",
      lessons: [
        { id: "L3.2.9.1", title: "Real integrals by residues" },
        { id: "L3.2.9.2", title: "Branch cuts and keyhole contours" },
        { id: "L3.2.9.3", title: "Sums of series by residues" },
        { id: "L3.2.9.4", title: "Moving the contour" },
      ],
    },
    {
      id: "U3.2.10",
      title: "Winding numbers and the argument principle",
      lessons: [
        { id: "L3.2.10.1", title: "Winding numbers" },
        { id: "L3.2.10.2", title: "The argument principle and Rouché's theorem" },
        { id: "L3.2.10.3", title: "Open mappings and Hurwitz's theorem" },
        { id: "L3.2.10.4", title: "The topology of mappings" },
      ],
    },
    {
      id: "U3.2.11",
      title: "Simple connectivity and the logarithm",
      lessons: [
        { id: "L3.2.11.1", title: "Homotopy and simply connected regions" },
        { id: "L3.2.11.2", title: "The complex logarithm" },
        { id: "L3.2.11.3", title: "Three descriptions of simple connectivity" },
        { id: "L3.2.11.4", title: "The Jordan curve theorem" },
      ],
    },
    {
      id: "U3.2.12",
      title: "Harmonic functions",
      lessons: [
        { id: "L3.2.12.1", title: "Harmonic functions and Fourier series" },
        { id: "L3.2.12.2", title: "Poisson's formula and the Dirichlet problem" },
        { id: "L3.2.12.3", title: "Real parts of entire functions" },
      ],
    },
    {
      id: "U3.2.13",
      title: "Vector fields and flows",
      lessons: [
        { id: "L3.2.13.1", title: "Complex functions as vector fields" },
        { id: "L3.2.13.2", title: "Flux, work and the Pólya vector field" },
        { id: "L3.2.13.3", title: "The complex potential" },
      ],
    },
    {
      id: "U3.2.14",
      title: "The Fourier transform",
      lessons: [
        { id: "L3.2.14.1", title: "Fourier inversion by contour integration" },
        { id: "L3.2.14.2", title: "The Poisson summation formula" },
        { id: "L3.2.14.3", title: "The Phragmén–Lindelöf principle" },
        { id: "L3.2.14.4", title: "The Paley–Wiener theorem" },
      ],
    },
    {
      id: "U3.2.15",
      title: "Entire functions",
      lessons: [
        { id: "L3.2.15.1", title: "Jensen's formula" },
        { id: "L3.2.15.2", title: "Functions of finite order" },
        { id: "L3.2.15.3", title: "Infinite products and the sine" },
        { id: "L3.2.15.4", title: "Weierstrass products" },
        { id: "L3.2.15.5", title: "Hadamard's factorisation theorem" },
      ],
    },
    {
      id: "U3.2.16",
      title: "The gamma and zeta functions",
      lessons: [
        { id: "L3.2.16.1", title: "The gamma function in the complex plane" },
        { id: "L3.2.16.2", title: "The symmetry and the product of the gamma function" },
        { id: "L3.2.16.3", title: "The functional equation of the zeta function" },
        { id: "L3.2.16.4", title: "The growth of the zeta function" },
        { id: "L3.2.16.5", title: "Analytic continuation and natural boundaries" },
        { id: "L3.2.16.6", title: "Dirichlet series" },
      ],
    },
    {
      id: "U3.2.17",
      title: "The prime number theorem",
      lessons: [
        { id: "L3.2.17.1", title: "Zeta has no zeros on the line Re s = 1" },
        { id: "L3.2.17.2", title: "From zeta to the primes" },
        { id: "L3.2.17.3", title: "The proof of the prime number theorem" },
        { id: "L3.2.17.4", title: "Newman's short proof" },
      ],
    },
    {
      id: "U3.2.18",
      title: "Conformal mappings",
      lessons: [
        { id: "L3.2.18.1", title: "Conformal equivalence" },
        { id: "L3.2.18.2", title: "A catalogue of conformal maps" },
        { id: "L3.2.18.3", title: "Schwarz's lemma and automorphisms" },
        { id: "L3.2.18.4", title: "The Dirichlet problem by conformal mapping" },
        { id: "L3.2.18.5", title: "Flows round obstacles" },
      ],
    },
    {
      id: "U3.2.19",
      title: "Non-Euclidean geometry",
      lessons: [
        { id: "L3.2.19.1", title: "Geometry on the sphere" },
        { id: "L3.2.19.2", title: "The hyperbolic plane" },
        { id: "L3.2.19.3", title: "Motions of the hyperbolic plane" },
        { id: "L3.2.19.4", title: "The Poincaré disc and Pick's theorem" },
      ],
    },
    {
      id: "U3.2.20",
      title: "The Riemann mapping theorem",
      lessons: [
        { id: "L3.2.20.1", title: "Normal families and Montel's theorem" },
        { id: "L3.2.20.2", title: "The proof of the Riemann mapping theorem" },
        { id: "L3.2.20.3", title: "Green's function and the physics of the mapping theorem" },
        { id: "L3.2.20.4", title: "Holomorphic maps on closed regions" },
      ],
    },
    {
      id: "U3.2.21",
      title: "Conformal maps onto polygons",
      lessons: [
        { id: "L3.2.21.1", title: "The Schwarz–Christoffel integral" },
        { id: "L3.2.21.2", title: "Conformal maps at the boundary" },
        { id: "L3.2.21.3", title: "The mapping formula and elliptic integrals" },
      ],
    },
    {
      id: "U3.2.22",
      title: "Elliptic functions",
      lessons: [
        { id: "L3.2.22.1", title: "Doubly periodic functions" },
        { id: "L3.2.22.2", title: "The Weierstrass ℘ function" },
        { id: "L3.2.22.3", title: "Eisenstein series and divisor sums" },
      ],
    },
    {
      id: "U3.2.23",
      title: "Theta functions and sums of squares",
      lessons: [
        { id: "L3.2.23.1", title: "The product formula for the theta function" },
        { id: "L3.2.23.2", title: "How theta changes under modular maps" },
        { id: "L3.2.23.3", title: "Partitions and Euler's pentagonal numbers" },
        { id: "L3.2.23.4", title: "The two-squares theorem" },
        { id: "L3.2.23.5", title: "The four-squares theorem" },
      ],
    },
    {
      id: "U3.2.24",
      title: "Asymptotics",
      lessons: [
        { id: "L3.2.24.1", title: "Laplace's method and Stirling's formula" },
        { id: "L3.2.24.2", title: "Bessel and Airy functions" },
        { id: "L3.2.24.3", title: "How many partitions?" },
      ],
    },
    {
      id: "U3.2.25",
      title: "Complex analysis at work",
      lessons: [
        { id: "L3.2.25.1", title: "Extremal and uniqueness problems" },
        { id: "L3.2.25.2", title: "Generating functions in number theory" },
      ],
    },
  ],
  "C3.3": [
    {
      id: "U3.3.1",
      title: "What topology is about",
      lessons: [
        { id: "L3.3.1.1", title: "Euler's formula and rubber geometry" },
        { id: "L3.3.1.2", title: "Surfaces and the search for invariants" },
      ],
    },
    {
      id: "U3.3.2",
      title: "Set theory for topology",
      lessons: [
        { id: "L3.3.2.1", title: "Infinite products and recursive definitions" },
        { id: "L3.3.2.2", title: "The axiom of choice and the sizes of sets" },
        { id: "L3.3.2.3", title: "Well-ordered sets and the first uncountable ordinal" },
        { id: "L3.3.2.4", title: "Zorn's lemma and the maximum principle" },
      ],
    },
    {
      id: "U3.3.3",
      title: "Topological spaces",
      lessons: [
        { id: "L3.3.3.1", title: "Topologies and open sets" },
        { id: "L3.3.3.2", title: "Neighbourhoods" },
        { id: "L3.3.3.3", title: "Closure, interior and boundary" },
        { id: "L3.3.3.4", title: "Bases and subbases" },
        { id: "L3.3.3.5", title: "Order topologies" },
        { id: "L3.3.3.6", title: "Subspaces" },
        { id: "L3.3.3.7", title: "Limit points, T₁ spaces and Hausdorff spaces" },
      ],
    },
    {
      id: "U3.3.4",
      title: "Continuous maps and products",
      lessons: [
        { id: "L3.3.4.1", title: "Continuous maps" },
        { id: "L3.3.4.2", title: "Homeomorphisms and embeddings" },
        { id: "L3.3.4.3", title: "The product topology" },
        { id: "L3.3.4.4", title: "Weak topologies and the embedding lemma" },
        { id: "L3.3.4.5", title: "Metrizable spaces" },
        { id: "L3.3.4.6", title: "Sequences, and where they fail" },
      ],
    },
    {
      id: "U3.3.5",
      title: "Quotient spaces and topological groups",
      lessons: [
        { id: "L3.3.5.1", title: "The quotient topology" },
        { id: "L3.3.5.2", title: "Gluing: cones, surfaces and attached spaces" },
        { id: "L3.3.5.3", title: "Decompositions and closed maps" },
        { id: "L3.3.5.4", title: "Topological groups" },
        { id: "L3.3.5.5", title: "Group actions and orbit spaces" },
      ],
    },
    {
      id: "U3.3.6",
      title: "Connectedness",
      lessons: [
        { id: "L3.3.6.1", title: "Connected spaces" },
        { id: "L3.3.6.2", title: "Connected sets in ordered spaces" },
        { id: "L3.3.6.3", title: "Paths" },
        { id: "L3.3.6.4", title: "Components and local connectedness" },
      ],
    },
    {
      id: "U3.3.7",
      title: "Compactness",
      lessons: [
        { id: "L3.3.7.1", title: "Compact spaces" },
        { id: "L3.3.7.2", title: "The tube lemma and finite products" },
        { id: "L3.3.7.3", title: "Compact sets in ordered and metric spaces" },
        { id: "L3.3.7.4", title: "Compactness by points and sequences" },
        { id: "L3.3.7.5", title: "Local compactness and the point at infinity" },
      ],
    },
    {
      id: "U3.3.8",
      title: "Convergence in general spaces",
      lessons: [
        { id: "L3.3.8.1", title: "Nets" },
        { id: "L3.3.8.2", title: "Filters and ultrafilters" },
      ],
    },
    {
      id: "U3.3.9",
      title: "Countability and separation",
      lessons: [
        { id: "L3.3.9.1", title: "The countability axioms" },
        { id: "L3.3.9.2", title: "Hausdorff and regular spaces" },
        { id: "L3.3.9.3", title: "Normal spaces" },
        { id: "L3.3.9.4", title: "Urysohn's lemma" },
        { id: "L3.3.9.5", title: "Completely regular spaces" },
        { id: "L3.3.9.6", title: "Urysohn's metrization theorem" },
        { id: "L3.3.9.7", title: "Tietze's extension theorem" },
        { id: "L3.3.9.8", title: "Partitions of unity and manifolds" },
      ],
    },
    {
      id: "U3.3.10",
      title: "Tychonoff's theorem and compactification",
      lessons: [
        { id: "L3.3.10.1", title: "Tychonoff's theorem" },
        { id: "L3.3.10.2", title: "Compactifications" },
        { id: "L3.3.10.3", title: "The Stone–Čech compactification" },
        { id: "L3.3.10.4", title: "Relatives of compactness" },
      ],
    },
    {
      id: "U3.3.11",
      title: "Paracompactness and metrization",
      lessons: [
        { id: "L3.3.11.1", title: "Locally finite families" },
        { id: "L3.3.11.2", title: "The Nagata–Smirnov metrization theorem" },
        { id: "L3.3.11.3", title: "Paracompact spaces" },
        { id: "L3.3.11.4", title: "Star refinements, developments and Smirnov's theorem" },
        { id: "L3.3.11.5", title: "Products of normal spaces" },
      ],
    },
    {
      id: "U3.3.12",
      title: "Complete spaces and function spaces",
      lessons: [
        { id: "L3.3.12.1", title: "Completeness in function spaces" },
        { id: "L3.3.12.2", title: "Completely metrizable spaces" },
        { id: "L3.3.12.3", title: "A curve that fills the square" },
        { id: "L3.3.12.4", title: "Compactness in metric spaces and Ascoli's theorem" },
        { id: "L3.3.12.5", title: "Pointwise and compact convergence" },
        { id: "L3.3.12.6", title: "The compact-open topology" },
        { id: "L3.3.12.7", title: "Ascoli's theorem in general" },
        { id: "L3.3.12.8", title: "The Stone–Weierstrass theorem on compact spaces" },
      ],
    },
    {
      id: "U3.3.13",
      title: "Baire spaces and dimension",
      lessons: [
        { id: "L3.3.13.1", title: "Baire spaces" },
        { id: "L3.3.13.2", title: "Covering dimension" },
        { id: "L3.3.13.3", title: "Embedding in Euclidean space" },
      ],
    },
    {
      id: "U3.3.14",
      title: "Continua, Cantor sets and Peano spaces",
      lessons: [
        { id: "L3.3.14.1", title: "Continua and cut points" },
        { id: "L3.3.14.2", title: "The arc and the circle characterised" },
        { id: "L3.3.14.3", title: "Totally disconnected and zero-dimensional spaces" },
        { id: "L3.3.14.4", title: "Inverse limits" },
        { id: "L3.3.14.5", title: "The Cantor set characterised" },
        { id: "L3.3.14.6", title: "Peano spaces" },
      ],
    },
    {
      id: "U3.3.15",
      title: "Uniform spaces and proximities",
      lessons: [
        { id: "L3.3.15.1", title: "Uniformities" },
        { id: "L3.3.15.2", title: "Uniform covers" },
        { id: "L3.3.15.3", title: "Uniformizable and metrizable uniform spaces" },
        { id: "L3.3.15.4", title: "Complete uniform spaces" },
        { id: "L3.3.15.5", title: "Proximity spaces" },
        { id: "L3.3.15.6", title: "Proximities and compactifications" },
      ],
    },
    {
      id: "U3.3.16",
      title: "The fundamental group",
      lessons: [
        { id: "L3.3.16.1", title: "Homotopy" },
        { id: "L3.3.16.2", title: "The fundamental group" },
        { id: "L3.3.16.3", title: "Covering spaces" },
        { id: "L3.3.16.4", title: "The fundamental group of the circle" },
        { id: "L3.3.16.5", title: "Retractions and fixed points" },
        { id: "L3.3.16.6", title: "Roots of polynomials and antipodal points" },
        { id: "L3.3.16.7", title: "Homotopy type" },
        { id: "L3.3.16.8", title: "Spheres, projective planes and products" },
        { id: "L3.3.16.9", title: "Loops of loops: topological groups and higher homotopy groups" },
      ],
    },
    {
      id: "U3.3.17",
      title: "Separation in the plane",
      lessons: [
        { id: "L3.3.17.1", title: "The Jordan separation theorem" },
        { id: "L3.3.17.2", title: "Invariance of domain" },
        { id: "L3.3.17.3", title: "The Jordan curve theorem" },
        { id: "L3.3.17.4", title: "Graphs in the plane" },
        { id: "L3.3.17.5", title: "The winding number of a simple closed curve" },
      ],
    },
    {
      id: "U3.3.18",
      title: "The Seifert–van Kampen theorem",
      lessons: [
        { id: "L3.3.18.1", title: "Direct sums and free abelian groups" },
        { id: "L3.3.18.2", title: "Free products of groups" },
        { id: "L3.3.18.3", title: "Free groups, generators and relations" },
        { id: "L3.3.18.4", title: "The theorem of Seifert and van Kampen" },
        { id: "L3.3.18.5", title: "Wedges of circles" },
        { id: "L3.3.18.6", title: "Attaching a disc" },
      ],
    },
    {
      id: "U3.3.19",
      title: "Triangulations",
      lessons: [
        { id: "L3.3.19.1", title: "Simplicial complexes" },
        { id: "L3.3.19.2", title: "Simplicial approximation" },
        { id: "L3.3.19.3", title: "The edge group" },
        { id: "L3.3.19.4", title: "Orbit spaces and infinite complexes" },
      ],
    },
    {
      id: "U3.3.20",
      title: "The classification of surfaces",
      lessons: [
        { id: "L3.3.20.1", title: "Surfaces from polygons" },
        { id: "L3.3.20.2", title: "Telling surfaces apart" },
        { id: "L3.3.20.3", title: "Cutting and pasting" },
        { id: "L3.3.20.4", title: "The classification theorem" },
        { id: "L3.3.20.5", title: "From triangles to polygons" },
        { id: "L3.3.20.6", title: "Orientation and Euler characteristic" },
        { id: "L3.3.20.7", title: "Surgery" },
      ],
    },
    {
      id: "U3.3.21",
      title: "The classification of covering spaces",
      lessons: [
        { id: "L3.3.21.1", title: "Lifting maps" },
        { id: "L3.3.21.2", title: "The universal covering space" },
        { id: "L3.3.21.3", title: "Covering transformations" },
        { id: "L3.3.21.4", title: "Which covering spaces exist" },
      ],
    },
    {
      id: "U3.3.22",
      title: "Graphs and free groups",
      lessons: [
        { id: "L3.3.22.1", title: "Coverings of graphs" },
        { id: "L3.3.22.2", title: "The fundamental group of a graph" },
        { id: "L3.3.22.3", title: "Subgroups of free groups" },
      ],
    },
    {
      id: "U3.3.23",
      title: "Knots",
      lessons: [
        { id: "L3.3.23.1", title: "Knots and their projections" },
        { id: "L3.3.23.2", title: "The knot group" },
        { id: "L3.3.23.3", title: "Seifert surfaces and genus" },
      ],
    },
  ],
};

/** How a course uses its textbooks: what it follows, and anything left to other courses. */
export const courseNotes: Record<string, string> = {
  "C3.3":
    "Lessons weave three books together. Munkres, Topology (second edition), gives the backbone, and all fourteen of its chapters are taught in full: chapter 1 in unit 2, chapter 2 in units 3 to 5, chapters 3 and 4 in units 6, 7 and 9, chapters 5 to 8 in units 10 to 13, and its second half, on the fundamental group, in units 16 to 18 and 20 to 22. Willard, General Topology, runs alongside through all of its forty-four sections. It supplies the neighbourhood spaces and the many example spaces of units 3 and 4, weak topologies, decomposition spaces, nets and filters (unit 8), compactification (unit 10), metrization (unit 11), continua, Cantor sets and Peano spaces (unit 14), and uniform and proximity spaces (unit 15). Armstrong, Basic Topology, opens the course with the theorem of Euler in unit 1 and leads the geometric lessons: identification spaces, topological groups and orbit spaces (unit 5), homotopy and its first applications (unit 16), triangulations (unit 19), the classification of surfaces (unit 20) and knots (unit 23). Every lesson ends with exercises and full solutions, drawn from the ideas of the exercises in all three books and written in Axiom's own words; the source is named after each one. Parts of the books are taught elsewhere: metric spaces, completion, the Stone–Weierstrass theorem and a first space-filling curve in C2.4, recalled here and then extended to general spaces; free groups by reduced words and group actions in C2.5; and simplicial homology, the degree of a map and the Lefschetz number (Armstrong chapters 8 and 9), with the Alexander polynomial (his section 10.5), in C4.7.",
  "C3.2":
    "Lessons weave three books together. Stein and Shakarchi, Complex Analysis, gives the backbone: its chapters 1 to 3 (units 1 to 11), 4 (unit 14), 5 (unit 15), 6 and 7 (units 16 and 17), 8 (units 18, 20 and 21), 9 and 10 (units 22 and 23) and both appendices (units 11 and 24). Needham, Visual Complex Analysis, supplies the geometry: mappings, the amplitwist, Möbius transformations and winding numbers (its chapters 1 to 5 and 7 to 9, in units 1 to 10), non-Euclidean geometry (chapter 6, unit 19), and vector fields, flows and harmonic functions (chapters 10 to 12, units 12, 13, 18 and 20). Bak and Newman, Complex Analysis (third edition), adds the uniqueness theorem and modulus principles, simple connectivity, Newton's method, contour techniques, maximum modulus theorems for unbounded regions, the Dirichlet problem, infinite products, analytic continuation and the applications of its chapter 19 (units 6 to 12, 14 to 18, 20, 21 and 25). Every lesson ends with exercises and full solutions, drawn from the ideas of the exercises in all three books and written in Axiom's own words; the source is named after each one.",
  "C3.1":
    "Lessons follow Dummit and Foote, Abstract Algebra (third edition), section by section through chapters 13 and 14, which are units 1 to 9, 11 and 12, and each ends with a choice of their exercises, numbered as in the book, with exercises from the other two books on the same ideas. Their section 14.9, a survey without proofs, is taught in full in units 4, 14 and 15. Morandi, Field and Galois Theory, runs alongside throughout and leads the lessons on normal, separable and purely inseparable extensions in units 3 and 4 (its sections 3 and 4), unit 10, on norms and traces, cyclic extensions, Hilbert's Theorem 90, group cohomology and Kummer extensions (its sections 8 to 11), unit 13, on the transcendence of e and π (its section 14), unit 14, on infinite Galois extensions (its sections 17 and 18), and units 15 and 16, on transcendence bases, linear disjointness, varieties, function fields and derivations (its sections 19 to 23), where the Nullstellensatz and the theorem that the dimension of a variety is a transcendence degree, which Morandi quotes, are proved. Garling, A Course in Galois Theory, runs alongside throughout, with its own short proofs, and leads the lessons on natural irrationalities, primitive elements, the normal basis theorem, equations of prime degree and Lüroth's theorem (its sections 11.5, 13, 19.2, 17 and 20, and 18.5). Two lessons take up what C2.5 left to this course from Herstein, Topics in Algebra: the finite fields of his section 7.1, in unit 7, and Frobenius's theorem of his section 7.3, in unit 10. Parts of the books are taught elsewhere: groups, rings, ideals and irreducibility (Garling chapters 1, 3 and 5, Morandi appendices A and C) in C2.5; vector spaces and tensor products (Morandi appendix D) in C2.2; Zorn's lemma (Garling chapter 2, Morandi appendix B) in C1.1; topological spaces in general (Morandi appendix E) in C3.3, with the little that unit 14 needs built there; the general theory of cohomology in C4.1 and C5.10; rings of algebraic integers (Morandi's problems 12.5 to 12.8) in C3.7.",
  "C2.8":
    "Lessons follow Blitzstein and Hwang, Introduction to Probability (first edition), section by section through chapters 1 to 13, which are units 1 to 10 and 12 to 14, and each ends with a choice of their exercises, numbered as in the book, with exercises from the other two books on the same ideas. Their sections on the language R are left out; the visualisations take the place of its simulations. Ross, A First Course in Probability (eighth edition), runs alongside throughout, with its many worked examples: its continuity of probability, inclusion–exclusion bounds, hazard rates, moments of the number of events, exchangeable variables, prediction and the strong law go into the matching lessons, its sections 9.3 and 9.4 are unit 11, on entropy and coding, and its chapter 10 leads the first half of unit 13, on simulation. Ross and Peköz, A Second Course in Probability (second edition), leads units 15 to 20 (its chapters 1 to 4, 6 and 7): measure-theoretic foundations, coupling and Stein's method, martingales, bounds, renewal theory and Brownian motion, with its chapter 5 read beside unit 12, on Markov chains. The counting in the first chapters of Blitzstein and Ross was taught in C1.5, so unit 1 recalls it and spends its time on probability. The course also takes up what earlier courses left to it: probability generating functions, coin flipping and hashing (Graham, Knuth and Patashnik, Concrete Mathematics, sections 8.3 to 8.5) in unit 6, and the probability in Apostol, Calculus Volume 2 (chapters 13 and 14), in units 1 to 10.",
  "C2.7":
    "Lessons follow Hirsch, Smale and Devaney, Differential Equations, Dynamical Systems, and an Introduction to Chaos (third edition), section by section through chapters 1 to 17, and each ends with a choice of their exercises, numbered as in the book, with exercises from the other two books on the same ideas. Their chapter 17, the proofs of existence, uniqueness and smooth dependence, is taught in unit 9 beside chapter 7, where the theorems are first stated, and their Explorations become stretch problems. Strogatz, Nonlinear Dynamics and Chaos (second edition), runs alongside throughout and leads the parts of the course on one-dimensional flows and on oscillations: units 1, 3 and 4 (his chapters 2 to 4, on flows on the line, bifurcations and flows on the circle), the lessons on conservative and reversible systems, the pendulum and index theory in unit 12 (his sections 6.5 to 6.8), relaxation oscillations and two-timing in unit 14 (his sections 7.5 and 7.6), unit 15, on Hopf and global bifurcations, quasiperiodicity and Poincaré maps (his chapter 8), the waterwheel and the Lorenz map in unit 18, Liapunov exponents and universality in unit 19 (his sections 10.5 to 10.7), and unit 20, on fractals and strange attractors (his chapters 11 and 12). Arnold, Ordinary Differential Equations (third edition, translated by Cooke), runs alongside throughout and leads the parts of the course that are geometric or proved in full: unit 2 (his sections 2 to 6, on direct products, linear equations, phase flows, diffeomorphisms and symmetries), unit 6 (his sections 13 to 20, on the exponential of an operator), the lessons on the topological classification of linear flows and flows on tori in unit 7 (his sections 21 to 24), unit 8 (his sections 27 to 29, on nonautonomous linear equations, Sturm's theorems, periodic coefficients and variation of constants), the proofs by contraction mappings and the rectification theorem in unit 9 (his sections 7, 8 and 30 to 32), unit 10 (his sections 9 to 12, on phase curves, first integrals, first-order partial differential equations and conservative systems), the index of a singular point in unit 12, and unit 22, on differential equations on manifolds (his chapter 5). Apostol's chapters on differential equations (Calculus Volume 1, chapter 8, and Volume 2, chapters 6 and 7), which C1.3 left to this course, are drawn on for exercises on linear equations and systems in units 5 to 8. Parts of the books are taught elsewhere: the separable, first-order linear and constant-coefficient second-order equations of a first course (Hirsch sections 1.1 and 2.1) were met in C1.2 and are recalled; eigenvalues, the exponential of a matrix and the Jordan form (Hirsch chapters 2, 3 and 5, Arnold section 25.1) are recalled from C2.1 and C2.2; the contraction mapping principle and Picard's theorem were also met in C2.4, which this course does not assume; first-order partial differential equations beyond Arnold's section 11 are in C3.9; numerical methods beyond Strogatz's section 2.8 and Hirsch's Explorations on numerical methods are in C3.10.",
  "C2.6":
    "Lessons follow Munkres, Analysis on Manifolds, section by section through chapters 2 to 8 and the epilogue of chapter 9, and each ends with a choice of Munkres's exercises, numbered as in the book, with exercises from the other two books on the same ideas. His chapter 1 (linear algebra, determinants and the topology of R^n) is recalled in unit 1 from C2.1, C2.2 and C2.4, keeping only what later units use: the sup norm, the matrix norm, Cramer's rule and the epsilon-neighbourhood of a compact set. Spivak, Calculus on Manifolds, runs alongside throughout, with his own proofs where they are shorter (the inverse function theorem, Fubini's theorem, partitions of unity), and leads unit 12, on cubes, chains and Stokes' theorem for chains (his chapter 4, sections 3 and 4), and the lessons on winding numbers. Hubbard and Hubbard, Vector Calculus, Linear Algebra, and Differential Forms (first edition), runs alongside throughout and leads the parts of the course that compute: unit 3 (Taylor polynomials, quadratic forms and critical points, their sections 3.3 to 3.6), unit 4's lessons on Newton's method, Kantorovich's theorem and superconvergence (their sections 2.7 to 2.9), unit 5 (curves, surfaces and manifolds as level sets, Lagrange multipliers and curvature, their sections 3.1, 3.2, 3.7 and 3.8), the lesson on probability and numerical integration (their sections 4.2 and 4.6), and the language of vector calculus in units 11 and 14. Parts of the books are taught elsewhere: row reduction, vector spaces and determinants (Hubbard chapter 2 and sections 4.8 to 4.9, Munkres sections 1 and 2) in C2.1 and C2.2; real numbers and the topology of R^n (Hubbard chapter 0 and sections 1.5 and 1.6, Munkres sections 3 and 4, Spivak chapter 1) in C2.3 and C2.4; Lebesgue's dominated convergence theorem (Hubbard section 4.11 and appendix A.18) in C3.4; abstract manifolds and Riemannian metrics beyond the single closing lesson in C4.6.",
  "C2.5":
    "Lessons follow Dummit and Foote, Abstract Algebra (third edition), section by section through chapters 1 to 9, and each ends with a choice of Dummit and Foote's exercises, numbered as in the book, with exercises from the other two books on the same ideas. Its preliminary chapter 0 (sets, the integers, the integers modulo n) is recalled from C1.1 and C1.4 where it is needed. Artin, Algebra (second edition), runs alongside throughout, from its chapters 2, 6, 7, 11 and 12: it leads unit 7, on symmetry (its sections 6.1 to 6.6 and 6.12, read with the orthogonal matrices of C2.1), the lessons on counting orbits and on the class equation of the icosahedral group, the groups of order 12 (its section 7.8), the Todd–Coxeter algorithm (its section 7.11), adjoining elements (its section 11.5) and ideals and points (its section 11.9). Herstein, Topics in Algebra (second edition), runs alongside from its chapters 2 and 3, supplies harder problems for every unit, chiefly his starred ones, and leads unit 18, on Wedderburn's theorem and the four-square theorem (his sections 7.2 and 7.4). Parts of the books are taught elsewhere: vector spaces, linear maps, determinants, bilinear forms and canonical forms (Artin chapters 1, 3 to 5 and 8, Herstein chapters 4 and 6) in C2.1 and C2.2; modules, tensor products and modules over a principal ideal domain (Dummit and Foote chapters 10 to 12, Artin chapter 14, Herstein section 4.5) in C4.1; fields and Galois theory (Dummit and Foote chapters 13 and 14, Artin chapters 15 and 16, Herstein chapter 5 and sections 7.1 and 7.3) in C3.1; quadratic number fields and ideal classes (Artin chapter 13) in C3.7; representations of groups (Artin chapter 10, Dummit and Foote chapters 18 and 19) in C4.9; the classical groups (Artin chapter 9) in C5.4; commutative rings and algebraic geometry (Dummit and Foote chapters 15 to 17) in C4.2 and C5.1.",
  "C2.4":
    "Lessons follow Rudin, Principles of Mathematical Analysis (third edition), through chapter 2, the metric-space parts of chapters 3 and 4, chapters 6, 7 and 8, and the contraction principle of section 9.23, and each ends with a choice of Rudin's exercises, numbered as in the book, with exercises from the other two books on the same ideas. Pugh, Real Mathematical Analysis (second edition), runs alongside throughout: its chapter 2 (metric spaces, compactness by sequences and by coverings, the Lebesgue number, Cantor sets, completion) goes into units 1 to 4, and its chapter 4 (function spaces) leads the lessons on Picard's and Peano's theorems, analytic functions and the typical continuous function in units 9 and 10. Apostol, Mathematical Analysis (second edition), leads unit 5 (its sections 8.15 to 8.27: complex series, double series, Cesàro summability and infinite products), unit 6 (its chapter 6: bounded variation and rectifiable paths), the lessons on Euler's summation formula and integrals with a parameter in unit 7 (its chapter 7), the space-filling curve and Arzelà's bounded convergence theorem in unit 8 (its chapter 9), Tauber's and Bernstein's theorems in unit 10, and the Fourier integral and Poisson summation in unit 11 (its chapter 11, read with the Riemann integral in place of the Lebesgue integral). Parts of the books are taught elsewhere: the real number system, cardinality and the topology of the real line (Rudin chapters 1 to 5 on R, Pugh chapter 1 and chapter 3) in C2.3; functions of several variables, differential forms and the inverse and implicit function theorems (Rudin chapters 9 and 10, Pugh chapter 5, Apostol chapters 12 to 15) in C2.6; Lebesgue measure and integration (Rudin chapter 11, Pugh chapter 6, Apostol chapter 10) in C3.4; Apostol's chapter 16 on Cauchy's theorem in C3.2.",
  "C2.3":
    "Lessons follow Abbott, Understanding Analysis (second edition), section by section through chapters 1 to 5 and 7 and sections 8.1 and 8.6, and each ends with a choice of Abbott's exercises, numbered as in the book, with exercises from the other two books on the same ideas. Bartle and Sherbert, Introduction to Real Analysis (third edition), runs alongside throughout: its preliminaries, the algebraic and order properties of R, intervals and decimals, the limit theorems, limit superior and inferior, contractive and properly divergent sequences, one-sided and infinite limits, monotone and inverse functions, l'Hospital's rules, Taylor's theorem and its applications, Riemann sums, the integral remainder and approximate integration go into the matching lessons, its tests for absolute and non-absolute convergence (sections 9.1 to 9.3) lead lessons 5.2 and 5.3, and its sections 5.5 and 10.1 to 10.3 lead unit 11, on the generalised Riemann integral. Spivak, Calculus (fourth edition), already taught in C1.3, supplies harder problems for every unit, chiefly from its chapters 1, 2, 5 to 8, 11, 13, 14, 20, 22 and 23. Parts of the books are taught elsewhere: sequences and series of functions, uniform convergence, power series, Taylor series and the Weierstrass approximation theorem (Abbott chapter 6, Bartle and Sherbert chapter 8 and section 9.4), metric spaces (Abbott section 8.2, Bartle and Sherbert section 11.4), Euler's sum, the factorial function and Fourier series (Abbott sections 8.3 to 8.5) in C2.4; the convergence theorems for the integral (Bartle and Sherbert section 10.4) in C3.4, where they are proved for Lebesgue's integral.",
  "C2.2":
    "Lessons follow Axler, Linear Algebra Done Right (fourth edition), section by section from chapter 1 to chapter 9, and each ends with a choice of Axler's exercises, numbered as in the book, with exercises from the other two books on the same ideas. The course does again, with full proofs and for operators rather than matrices, much of what C2.1 did with matrices, and then goes past it. Hoffman and Kunze, Linear Algebra (second edition), runs alongside throughout: its fields, Lagrange interpolation, polynomial ideals, direct-sum decompositions and the primary decomposition theorem go into the matching lessons, and it leads unit 11 (its chapter 7: cyclic decompositions, the rational form, invariant factors and semi-simple operators), the lessons on skew-symmetric forms, groups preserving forms and forms on inner product spaces in unit 12 (its chapters 9 and 10), and the lessons on determinants over commutative rings and the Grassman ring in unit 13 (its sections 5.1, 5.5 and 5.7). Halmos, Finite-Dimensional Vector Spaces (second edition), supplies its own short proofs and problems for every unit, and leads unit 15 (its chapter IV: convergence, norms, the minimax principle, the ergodic theorem and power series) and the lesson on tensor products of maps (its section 52). Parts of the books are taught elsewhere: systems of linear equations, row reduction and the computational side of subspaces (Hoffman and Kunze chapter 1 and sections 2.5 and 2.6) in C2.1; Halmos's appendix on Hilbert space in C4.4 Functional analysis.",
  "C2.1":
    "Lessons follow Strang, Linear Algebra and Its Applications (fourth edition), section by section from chapter 1 to chapter 8, and each ends with a choice of Strang's problems, numbered as in the book, with exercises from the other two books on the same ideas. Lay, Lay and McDonald, Linear Algebra and Its Applications (fifth edition), runs alongside throughout: its echelon forms, coordinate systems, change of basis, Markov chains, dynamical systems, quadratic forms and applications of the SVD go into the matching lessons, and its chapter 8, on the geometry of vector spaces, is unit 14. Treil, Linear Algebra Done Wrong, supplies the abstract side: vector spaces in general, linear transformations, the construction of the determinant, adjoints, Schur's theorem and the spectral theorem, the polar decomposition, Sylvester's law of inertia and the minimax principle (its chapters 1 to 7). Strang's appendix A, on sums, intersections and products of spaces, is lesson 3.8. Parts of the books are taught elsewhere: the Jordan form is stated here (Strang 5.6) and proved in C2.2, with Strang's appendix B and Treil's chapters 8 and 9 (dual spaces, tensors, the Cayley–Hamilton theorem, generalised eigenspaces and the Jordan decomposition); Lay's chapters 9 and 10, on optimisation and Markov chains, are published only online and are not in the supplied book, so unit 15 follows Strang's chapter 8 alone.",
  "C1.5":
    "Lessons follow Rosen, Discrete Mathematics and Its Applications (eighth edition), in the order of its chapters from section 2.4 to chapter 13, and each ends with a choice of Rosen's exercises, numbered as in the book, with exercises from the other two books on the same ideas. Graham, Knuth and Patashnik, Concrete Mathematics (second edition), leads units 1 to 3 (its chapters 1 to 3, on recurrent problems, sums and integer functions), and its sections 5.1 to 5.4, 6.1 to 6.6, 7.1 to 7.7, 8.1 and 8.2, and 9.1 to 9.3 go into the units on binomial coefficients, special numbers, generating functions, probability and growth. Lovász, Pelikán and Vesztergombi, Discrete Mathematics: Elementary and Beyond, runs alongside throughout, and leads unit 18, on matchings, and unit 20, on finite geometries, designs and codes (its chapters 10 and 14). Parts of the three books are taught in other courses: logic, sets, functions, induction and cardinality (Rosen chapter 1, sections 2.1 to 2.3, 2.5, 5.1 and 5.2; Lovász sections 1.2 and 2.1) in C1.1; number theory and its cryptography (Rosen chapter 4; Lovász chapter 6 and sections 15.5 and 15.6; Concrete Mathematics chapter 4) in C1.4, with the rest of Concrete Mathematics chapter 4 in C3.7; matrices (Rosen 2.6) in C2.1; probability generating functions, coin flipping and hashing (Concrete Mathematics 8.3 to 8.5) in C2.8; and hypergeometric functions, continuants and the later asymptotics (Concrete Mathematics 5.5 to 5.8, 6.7 and 9.4 to 9.6) in C3.8.",
  "C1.4":
    "Lessons follow Burton, Elementary Number Theory (seventh edition), chapter by chapter from chapter 1 to chapter 16, and each ends with a choice of Burton's problems, numbered as in the book, with problems from Niven, Zuckerman and Montgomery, An Introduction to the Theory of Numbers (fifth edition), on the same ideas. Burton's historical sections (2.1, 4.1, 5.1, 7.1, 11.1, 13.1, 14.1, 15.1 and 16.1) are folded into the lessons that follow them. Hardy and Wright, An Introduction to the Theory of Numbers (fourth edition), has no exercises; it supplies second proofs and the deeper statements, and with Niven chapter 6 it is the source of unit 16, on Farey fractions and rational approximation. Unit 9 adds the Jacobi symbol from Niven section 3.3. The rest of Niven and Hardy and Wright belongs to C3.7: binary and ternary quadratic forms, elliptic curves, algebraic numbers and quadratic fields, Dirichlet series and primes in progressions, partitions, and the geometry of numbers.",
  "C1.3":
    "Lessons follow Spivak, Calculus (fourth edition), chapter by chapter from chapter 1 to chapter 30, and each ends with a choice of Spivak's problems, numbered as in the book, with exercises from Apostol, Calculus Volume 1 (second edition), on the same ideas. Spivak's starred chapter 17, on planetary motion, is left out, since C1.2 (L1.2.13.4) derives Kepler's laws. Units 19 to 23 then follow Apostol, Calculus Volume 2 (second edition), chapters 8 to 12, the calculus of several variables done with proofs. The rest of Apostol belongs to later courses: linear spaces and linear maps (Volume 1 chapters 15 and 16, Volume 2 chapters 1 to 5) to C2.1 and C2.2, differential equations (Volume 1 chapter 8, Volume 2 chapters 6 and 7) to C2.7, probability (Volume 2 chapters 13 and 14) to C2.8, and numerical analysis (Volume 2 chapter 15) to C3.10. Apostol's own route to the integral, through step functions, and his vector algebra (Volume 1 chapters 12 to 14) are drawn on where they help.",
  "C1.2":
    "Lessons follow Strang and Herman's Calculus (OpenStax), Volumes 1 to 3, section by section, and each ends with a choice of exercises from its section, numbered as in the book. Where the volumes overlap, each section is taught once: Volume 1 chapters 5 and 6 are the same as Volume 2 chapters 1 and 2 (units 5 and 6 here), and Volume 2 chapter 7 is the same as Volume 3 chapter 1 (unit 11). Exercise numbers in those units are Volume 1's and Volume 2's. Unit 1 reviews C0.4 at the book's pace, so it moves quickly.",
  "C1.1":
    "Lessons follow Velleman, How to Prove It (second edition), section by section from the Introduction to section 7.3, and each ends with a choice of the exercises of its Velleman section, numbered as in the book. Hammack, Book of Proof (third edition), adds a choice of its exercises on the same ideas. Two of Hammack's chapters belong to later courses: chapter 3, on counting, to C1.5, and chapter 13, on proofs in calculus, to C1.3.",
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
