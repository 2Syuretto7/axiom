/**
 * Axiom's syllabus, from "Axiom: the build plan" (its Mathematics syllabus
 * and Philosophy syllabus tabs), course by course and unit by unit, as the
 * plan writes them. lib/content/curriculum.ts orders it into batches.
 *
 * Each course has its stage, what it requires (whole courses, or units of
 * them), the horizontal links the plan names, the capstone that closes it,
 * and its units in order. Each unit is a cluster of concepts that ends in a
 * mini-capstone; `covers` lists them in the plan's words.
 *
 * Data only: edit it when the plan changes, and keep the plan's wording.
 */

export type Subject = "mathematics" | "philosophy";

/** A course, or units `[from, to]` of it, or (for the thesis) any three courses of a stage. */
export type Requirement =
  { course: string; units?: [number, number] } | { anyOf: "stage 3"; count: number };

export type SyllabusUnit = { title: string; covers: string };

export type Course = {
  /** "M0.1", "P2.10": subject, stage, then number within the stage. */
  code: string;
  title: string;
  subject: Subject;
  stage: 0 | 1 | 2 | 3;
  requires: Requirement[];
  /** The plan's main horizontal links, in its words. */
  links: string;
  /** The course capstone, in the plan's words. */
  capstone: string;
  units: SyllabusUnit[];
};

export const STAGES = [
  { number: 0, title: "Foundations", level: "level 0" },
  { number: 1, title: "Lower undergraduate", level: "level 1" },
  { number: 2, title: "Upper undergraduate", level: "level 2" },
  { number: 3, title: "Graduate", level: "level 3" },
] as const;

export const MATHEMATICS: Course[] = [
  {
    code: "M0.1",
    title: "Arithmetic from first principles",
    subject: "mathematics",
    stage: 0,
    requires: [],
    links: "P0.1 Clear reasoning; P2.8 Philosophy of mathematics (what a number is)",
    capstone: "Why every fraction has a terminating or a repeating decimal, explained and proved.",
    units: [
      {
        title: "Whole numbers",
        covers:
          "counting and the natural numbers, addition, place value and bases, subtraction, multiplication, division with remainder, even and odd",
      },
      {
        title: "Laws and structure",
        covers:
          "the commutative and associative laws, the distributive law, zero and one, order of operations, powers, square and cube numbers",
      },
      {
        title: "Factors and primes",
        covers:
          "factors and multiples, divisibility rules, prime numbers, prime factorisation, highest common factor, lowest common multiple, Euclid's algorithm",
      },
      {
        title: "Integers",
        covers:
          "negative numbers, the integer number line, adding and subtracting integers, multiplying integers and why a negative times a negative is positive, absolute value",
      },
      {
        title: "Fractions and rationals",
        covers:
          "fractions as parts and as division, equivalent fractions, comparing fractions, adding and subtracting fractions, multiplying and dividing fractions, rational numbers, decimals, terminating and repeating decimals, percentages, ratio and proportion",
      },
      {
        title: "Order and size",
        covers:
          "inequalities, rounding and estimation, orders of magnitude and scientific notation, numbers that are not fractions (a first look at √2)",
      },
    ],
  },
  {
    code: "M0.2",
    title: "Logic and proof",
    subject: "mathematics",
    stage: 0,
    requires: [
      { course: "M0.1", units: [1, 2] },
      { course: "P0.1", units: [1, 1] },
    ],
    links: "P0.2 Logic for arguments; P1.1 Formal logic",
    capstone:
      "Five classic proofs written in full: √2 is irrational, there are infinitely many primes, the formula for 1 + 2 + … + n, the pigeonhole principle, and a proof by cases.",
    units: [
      {
        title: "Propositional logic",
        covers:
          "truth tables, the conditional, the biconditional, tautologies and contradictions, logical equivalence, De Morgan's laws, the contrapositive and the converse",
      },
      {
        title: "Quantifiers",
        covers:
          "predicates, universal and existential quantifiers, nested quantifiers, negating quantified statements, translating mathematical English",
      },
      {
        title: "Proof techniques",
        covers:
          "direct proof, proof by contrapositive, proof by contradiction, proof by cases, existence and uniqueness proofs, constructive and non-constructive proofs, disproof by counterexample",
      },
      {
        title: "Induction",
        covers:
          "mathematical induction, strong induction, the well-ordering principle, recursive definitions, how inductions go wrong",
      },
    ],
  },
  {
    code: "M0.3",
    title: "Sets, relations and functions",
    subject: "mathematics",
    stage: 0,
    requires: [{ course: "M0.2" }],
    links: "P1.3 Metaphysics (abstract objects); P2.8 Philosophy of mathematics",
    capstone: "Cantor's theorem: no set is as large as its power set.",
    units: [
      {
        title: "Sets",
        covers:
          "sets and elements, subsets, set operations, Venn diagrams, the power set, Cartesian products, Russell's paradox as a warning",
      },
      {
        title: "Relations",
        covers:
          "relations, reflexive, symmetric and transitive properties, equivalence relations and partitions, congruence modulo n, partial and total orders",
      },
      {
        title: "Functions",
        covers:
          "functions as rules and as sets of pairs, domain, codomain and range, injective, surjective and bijective functions, composition, inverse functions, images and preimages",
      },
      {
        title: "Size",
        covers:
          "finite sets and counting, countable sets, Cantor's diagonal argument, the uncountability of the real numbers",
      },
    ],
  },
  {
    code: "M0.4",
    title: "Algebra",
    subject: "mathematics",
    stage: 0,
    requires: [{ course: "M0.1" }, { course: "M0.2", units: [1, 2] }],
    links: "P2.8 Philosophy of mathematics (symbols, rules and formalism)",
    capstone:
      "The theory of quadratic equations, from completing the square to the discriminant, with every step justified.",
    units: [
      {
        title: "Expressions and equations",
        covers:
          "variables and expressions, simplifying, linear equations, rearranging formulas, linear inequalities, simultaneous linear equations",
      },
      {
        title: "Polynomials",
        covers:
          "polynomial arithmetic, factorising, polynomial division, the remainder and factor theorems, quadratic equations, completing the square, the quadratic formula, the discriminant",
      },
      {
        title: "Powers and logarithms",
        covers:
          "laws of exponents, rational exponents and surds, exponential growth, logarithms and their laws, solving exponential equations",
      },
      {
        title: "Sequences and sums",
        covers:
          "sequences, arithmetic sequences and series, geometric sequences and series, sigma notation, the binomial theorem",
      },
    ],
  },
  {
    code: "M0.5",
    title: "Geometry and trigonometry",
    subject: "mathematics",
    stage: 0,
    requires: [{ course: "M0.1" }, { course: "M0.2" }],
    links:
      "P2.1 Ancient philosophy (Euclid and the axiomatic method); P3.7 Kant (is geometry known a priori?)",
    capstone: "Euclid's first book rebuilt, from the axioms to Pythagoras's theorem.",
    units: [
      {
        title: "Euclidean geometry",
        covers:
          "points, lines and angles, parallel lines, triangles and angle sums, congruence, similarity, Pythagoras's theorem and its proofs, circle theorems, area and volume, axioms and the parallel postulate",
      },
      {
        title: "Coordinate geometry",
        covers:
          "the Cartesian plane, distance and midpoint, lines and gradients, equations of circles, conic sections",
      },
      {
        title: "Trigonometry",
        covers:
          "trigonometric ratios, the unit circle, radians, graphs of sine and cosine, trigonometric identities, the sine and cosine rules, addition formulae",
      },
      {
        title: "Vectors in the plane",
        covers: "vectors, addition and scaling, components, the dot product",
      },
    ],
  },
  {
    code: "M0.6",
    title: "Functions and precalculus",
    subject: "mathematics",
    stage: 0,
    requires: [{ course: "M0.3" }, { course: "M0.4" }, { course: "M0.5" }],
    links: "P0.3 Philosophical method (models and idealisation)",
    capstone:
      "Complex numbers from scratch: built as pairs of real numbers, with De Moivre's theorem proved.",
    units: [
      {
        title: "Functions",
        covers:
          "graphs of functions, transformations, composition and inverses revisited, polynomial and rational functions, piecewise functions, even and odd functions",
      },
      {
        title: "Exponential and logarithmic functions",
        covers: "the number e, exponential and logarithmic functions, models of growth and decay",
      },
      {
        title: "Trigonometric functions",
        covers: "periodic functions, inverse trigonometric functions, trigonometric equations",
      },
      {
        title: "Complex numbers",
        covers:
          "complex numbers, complex arithmetic, the complex plane, modulus and argument, polar form, De Moivre's theorem, roots of unity",
      },
      {
        title: "Counting",
        covers: "counting principles, permutations, combinations, Pascal's triangle",
      },
    ],
  },
  {
    code: "M1.1",
    title: "Calculus I: one variable",
    subject: "mathematics",
    stage: 1,
    requires: [{ course: "M0.6" }],
    links:
      "P2.1 Ancient philosophy (Zeno's paradoxes); P1.5 Early modern philosophy (Berkeley on infinitesimals)",
    capstone: "The fundamental theorem of calculus, proved and applied.",
    units: [
      {
        title: "Limits",
        covers:
          "the idea of a limit, limit laws, one-sided and infinite limits, the ε-δ definition, the squeeze theorem, continuity, the intermediate value theorem (stated)",
      },
      {
        title: "Derivatives",
        covers:
          "the derivative as rate and as slope, differentiation rules, the chain rule, implicit differentiation, derivatives of exponential, logarithmic and trigonometric functions, derivatives of inverse functions, higher derivatives",
      },
      {
        title: "Using derivatives",
        covers:
          "related rates, extrema, the mean value theorem, monotonicity and concavity, curve sketching, optimisation, L'Hôpital's rule, Newton's method, linear approximation",
      },
      {
        title: "Integrals",
        covers:
          "antiderivatives, Riemann sums, the definite integral, the fundamental theorem of calculus, substitution",
      },
      {
        title: "Techniques and applications",
        covers:
          "integration by parts, trigonometric integrals, partial fractions, improper integrals, area between curves, volumes of revolution, arc length, separable differential equations",
      },
    ],
  },
  {
    code: "M1.2",
    title: "Calculus II: series and approximation",
    subject: "mathematics",
    stage: 1,
    requires: [{ course: "M1.1" }],
    links: "P2.8 Philosophy of mathematics (completed infinity); P2.1 Ancient philosophy (Zeno)",
    capstone: "The exponential function built from its power series, with its properties proved.",
    units: [
      {
        title: "Sequences",
        covers:
          "sequences and their limits, monotone and bounded sequences, recursively defined sequences",
      },
      {
        title: "Series",
        covers:
          "series and partial sums, geometric and telescoping series, the divergence test, comparison tests, the ratio and root tests, the integral test, alternating series, absolute and conditional convergence",
      },
      {
        title: "Power series",
        covers:
          "power series and radius of convergence, Taylor and Maclaurin series, Taylor's theorem with remainder, error bounds, Euler's formula",
      },
      {
        title: "Curves",
        covers: "parametric curves, polar coordinates, areas and lengths in polar form",
      },
    ],
  },
  {
    code: "M1.3",
    title: "Multivariable and vector calculus",
    subject: "mathematics",
    stage: 1,
    requires: [{ course: "M1.2" }, { course: "M1.4", units: [1, 2] }],
    links: "P3.4 Philosophy of physics (fields and conservation laws)",
    capstone:
      "Green's, Stokes' and the divergence theorems as one idea, proved for simple regions.",
    units: [
      {
        title: "Vectors and space",
        covers:
          "vectors in three dimensions, dot and cross products, lines and planes, vector-valued functions, curvature of space curves",
      },
      {
        title: "Partial derivatives",
        covers:
          "functions of several variables, limits and continuity, partial derivatives, differentiability, the chain rule, the gradient, directional derivatives, tangent planes",
      },
      {
        title: "Optimisation",
        covers: "critical points, the second derivative test, Lagrange multipliers",
      },
      {
        title: "Multiple integrals",
        covers:
          "double integrals, Fubini's theorem for Riemann integrals, triple integrals, polar, cylindrical and spherical coordinates, change of variables and the Jacobian",
      },
      {
        title: "Vector calculus",
        covers:
          "vector fields, line integrals, conservative fields and potentials, Green's theorem, surfaces and surface integrals, divergence and curl, Stokes' theorem, the divergence theorem",
      },
    ],
  },
  {
    code: "M1.4",
    title: "Linear algebra",
    subject: "mathematics",
    stage: 1,
    requires: [{ course: "M0.3" }, { course: "M0.4" }],
    links: "P3.4 Philosophy of physics (quantum states as vectors)",
    capstone:
      "The spectral theorem for real symmetric matrices, proved and applied to quadratic forms.",
    units: [
      {
        title: "Linear systems",
        covers:
          "systems of linear equations, Gaussian elimination, row echelon form, matrices and matrix algebra, inverse matrices, elementary matrices",
      },
      {
        title: "Vector spaces",
        covers:
          "vector spaces, subspaces, linear combinations and span, linear independence, bases, dimension, coordinates",
      },
      {
        title: "Linear maps",
        covers:
          "linear maps, kernel and image, the rank–nullity theorem, the matrix of a linear map, change of basis, isomorphisms",
      },
      {
        title: "Determinants",
        covers:
          "determinants, their properties, cofactor expansion, determinants as volume, Cramer's rule",
      },
      {
        title: "Eigenvalues",
        covers:
          "eigenvalues and eigenvectors, the characteristic polynomial, diagonalisation, applications to recurrences and Markov chains",
      },
      {
        title: "Inner products",
        covers:
          "inner product spaces, norms and orthogonality, orthonormal bases, Gram–Schmidt, orthogonal projections, least squares, orthogonal matrices, the real spectral theorem, quadratic forms, the singular value decomposition",
      },
    ],
  },
  {
    code: "M1.5",
    title: "Discrete mathematics and combinatorics",
    subject: "mathematics",
    stage: 1,
    requires: [{ course: "M0.2" }, { course: "M0.3" }, { course: "M0.6", units: [5, 5] }],
    links:
      "P2.10 Decision, games and social choice (voting); P2.5 Philosophy of mind (computation)",
    capstone:
      "Generating functions: a full write-up solving a family of recurrences and counting problems.",
    units: [
      {
        title: "Counting",
        covers:
          "the sum and product rules, permutations and combinations revisited, binomial identities, the pigeonhole principle, inclusion–exclusion, combinatorial proof, stars and bars",
      },
      {
        title: "Recurrences",
        covers:
          "recurrence relations, solving linear recurrences, generating functions, Catalan numbers",
      },
      {
        title: "Graphs",
        covers:
          "graphs and their representations, degree and the handshaking lemma, paths and connectivity, Euler and Hamilton paths, trees, spanning trees, bipartite graphs and matchings, planar graphs and Euler's formula, graph colouring",
      },
      {
        title: "Algorithms",
        covers:
          "algorithms and loop invariants, asymptotic notation, sorting and searching, Boolean algebra and circuits",
      },
    ],
  },
  {
    code: "M1.6",
    title: "Probability",
    subject: "mathematics",
    stage: 1,
    requires: [{ course: "M1.1" }, { course: "M1.5", units: [1, 1] }],
    links:
      "P1.2 Epistemology (induction and evidence); P1.6 Philosophy of religion (Pascal's wager, fine-tuning); P2.6 Philosophy of science (what probability is); P2.10 Decision theory",
    capstone:
      "The weak law of large numbers, proved through Chebyshev's inequality and tested by simulation.",
    units: [
      {
        title: "Foundations",
        covers:
          "sample spaces and events, the axioms of probability, equally likely outcomes, conditional probability, Bayes' theorem, independence",
      },
      {
        title: "Discrete random variables",
        covers:
          "random variables, distributions, expectation, variance, Bernoulli and binomial distributions, geometric distribution, Poisson distribution",
      },
      {
        title: "Continuous random variables",
        covers:
          "densities and distribution functions, uniform, exponential and normal distributions, expectation for continuous variables",
      },
      {
        title: "Several variables",
        covers:
          "joint distributions, marginal and conditional distributions, covariance and correlation, sums of random variables, Markov's and Chebyshev's inequalities, the weak law of large numbers, the central limit theorem (stated)",
      },
    ],
  },
  {
    code: "M1.7",
    title: "Elementary number theory",
    subject: "mathematics",
    stage: 1,
    requires: [{ course: "M0.2" }, { course: "M0.3" }],
    links: "P2.8 Philosophy of mathematics (constructive and non-constructive existence)",
    capstone: "RSA encryption, proved correct, with its security assumptions examined.",
    units: [
      {
        title: "Divisibility",
        covers:
          "the division algorithm, the Euclidean algorithm, Bézout's identity, the fundamental theorem of arithmetic (proved), the infinitude of primes, linear Diophantine equations",
      },
      {
        title: "Congruences",
        covers:
          "modular arithmetic, inverses modulo n, linear congruences, the Chinese remainder theorem",
      },
      {
        title: "Classical theorems",
        covers:
          "Fermat's little theorem, Euler's totient function and theorem, Wilson's theorem, RSA",
      },
      {
        title: "Quadratic residues",
        covers:
          "quadratic residues, the Legendre symbol, Euler's criterion, quadratic reciprocity, Pythagorean triples",
      },
    ],
  },
  {
    code: "M2.1",
    title: "Real analysis",
    subject: "mathematics",
    stage: 2,
    requires: [{ course: "M1.2" }, { course: "M0.3" }],
    links: "P2.8 Philosophy of mathematics (the continuum); P2.1 Ancient philosophy (Zeno)",
    capstone:
      "The real numbers constructed from the rationals by Dedekind cuts, with completeness proved.",
    units: [
      {
        title: "The real numbers",
        covers:
          "ordered fields, the completeness axiom, supremum and infimum, the Archimedean property, density of the rationals, a construction of the reals",
      },
      {
        title: "Sequences and series",
        covers:
          "convergence, limit theorems, monotone convergence, subsequences and Bolzano–Weierstrass, Cauchy sequences, limit superior and inferior, absolute convergence, rearrangements",
      },
      {
        title: "Topology of the line",
        covers:
          "open and closed sets, compact sets, the Heine–Borel theorem, connected sets, the Cantor set",
      },
      {
        title: "Continuity",
        covers:
          "continuity, the extreme value theorem, the intermediate value theorem (proved), uniform continuity, monotone functions and discontinuities",
      },
      {
        title: "Differentiation",
        covers:
          "the derivative, the mean value theorems, Taylor's theorem, L'Hôpital's rule proved",
      },
      {
        title: "Integration",
        covers:
          "the Riemann integral, Darboux sums, criteria for integrability, the fundamental theorem of calculus (proved)",
      },
      {
        title: "Sequences of functions",
        covers:
          "pointwise and uniform convergence, uniform limits of continuous functions, integrating and differentiating limits, the Weierstrass M-test, power series, the Weierstrass approximation theorem, a continuous nowhere-differentiable function",
      },
    ],
  },
  {
    code: "M2.2",
    title: "Metric spaces and analysis in several variables",
    subject: "mathematics",
    stage: 2,
    requires: [{ course: "M2.1" }, { course: "M1.3" }, { course: "M1.4" }],
    links: "P3.4 Philosophy of physics (space as a structure)",
    capstone:
      "The inverse and implicit function theorems, proved through the contraction mapping theorem.",
    units: [
      {
        title: "Metric spaces",
        covers:
          "metrics and examples, open and closed sets, convergence, continuity, completeness, completion",
      },
      {
        title: "Compactness and connectedness",
        covers: "compactness, sequential compactness, connectedness, path-connectedness",
      },
      {
        title: "Function spaces",
        covers:
          "the contraction mapping theorem, Picard's existence theorem, the Arzelà–Ascoli theorem, the Stone–Weierstrass theorem",
      },
      {
        title: "Differentiation in several variables",
        covers:
          "the total derivative, the chain rule, continuously differentiable maps, the inverse function theorem, the implicit function theorem",
      },
    ],
  },
  {
    code: "M2.3",
    title: "Complex analysis",
    subject: "mathematics",
    stage: 2,
    requires: [{ course: "M2.1" }, { course: "M1.3" }],
    links: "P2.8 Philosophy of mathematics (do imaginary numbers exist?)",
    capstone: "A family of real integrals evaluated by residues, with every estimate justified.",
    units: [
      {
        title: "Holomorphic functions",
        covers:
          "complex differentiability, the Cauchy–Riemann equations, power series, the exponential and logarithm, branches",
      },
      {
        title: "Integration",
        covers:
          "contour integrals, Cauchy's theorem, Cauchy's integral formula, Liouville's theorem, the fundamental theorem of algebra, Morera's theorem, the maximum modulus principle",
      },
      {
        title: "Series and singularities",
        covers:
          "Taylor and Laurent series, zeros and the identity theorem, classification of singularities, the residue theorem, evaluating real integrals",
      },
      {
        title: "Geometry",
        covers:
          "the argument principle, Rouché's theorem, conformal maps, Möbius transformations, the Riemann mapping theorem (stated)",
      },
    ],
  },
  {
    code: "M2.4",
    title: "Groups",
    subject: "mathematics",
    stage: 2,
    requires: [{ course: "M1.4" }, { course: "M1.7" }, { course: "M0.3" }],
    links: "P2.8 Philosophy of mathematics (structuralism); P3.4 Philosophy of physics (symmetry)",
    capstone: "Every group of order at most 15, classified with proofs.",
    units: [
      {
        title: "Groups",
        covers:
          "binary operations, groups and examples, symmetry groups, subgroups, cyclic groups, permutations and the symmetric group",
      },
      {
        title: "Structure",
        covers:
          "cosets and Lagrange's theorem, normal subgroups, quotient groups, homomorphisms, the isomorphism theorems",
      },
      {
        title: "Actions",
        covers:
          "group actions, the orbit–stabiliser theorem, the class equation, Cayley's theorem, Burnside's lemma",
      },
      {
        title: "Finite groups",
        covers:
          "the Sylow theorems, direct and semidirect products, finitely generated abelian groups, simple groups and the alternating group",
      },
    ],
  },
  {
    code: "M2.5",
    title: "Rings and fields",
    subject: "mathematics",
    stage: 2,
    requires: [{ course: "M2.4" }],
    links: "P2.8 Philosophy of mathematics (impossibility proofs)",
    capstone:
      "The impossibility of trisecting an angle and doubling the cube with straightedge and compass.",
    units: [
      {
        title: "Rings",
        covers:
          "rings and examples, subrings and ideals, quotient rings, ring homomorphisms, integral domains and fields, the field of fractions",
      },
      {
        title: "Factorisation",
        covers:
          "polynomial rings, Euclidean domains, principal ideal domains, unique factorisation domains, the Gaussian integers, Eisenstein's criterion",
      },
      {
        title: "Fields",
        covers:
          "field extensions, algebraic and transcendental elements, degree and the tower law, splitting fields, finite fields, constructible numbers",
      },
    ],
  },
  {
    code: "M2.6",
    title: "Advanced linear algebra",
    subject: "mathematics",
    stage: 2,
    requires: [{ course: "M1.4" }, { course: "M2.4", units: [1, 1] }],
    links: "P3.4 Philosophy of physics (operators and observables)",
    capstone: "The Jordan canonical form, proved.",
    units: [
      {
        title: "Abstract structure",
        covers: "dual spaces, quotient spaces, direct sums, invariant subspaces",
      },
      {
        title: "Canonical forms",
        covers:
          "the minimal polynomial, the Cayley–Hamilton theorem, generalised eigenvectors, the Jordan canonical form",
      },
      {
        title: "Operators on inner product spaces",
        covers:
          "adjoints, self-adjoint and normal operators, the complex spectral theorem, positive operators, the polar decomposition",
      },
      {
        title: "Multilinear algebra",
        covers: "bilinear forms, tensor products, exterior powers and determinants",
      },
    ],
  },
  {
    code: "M2.7",
    title: "Topology",
    subject: "mathematics",
    stage: 2,
    requires: [{ course: "M2.2" }],
    links: "P3.1 Advanced metaphysics (space, location and parts)",
    capstone: "Urysohn's lemma and the Urysohn metrisation theorem, proved.",
    units: [
      {
        title: "Topological spaces",
        covers:
          "topologies, bases, subspace, product and quotient topologies, continuous maps, homeomorphisms",
      },
      {
        title: "Properties",
        covers:
          "connectedness, path-connectedness, compactness, Tychonoff's theorem, local compactness, the one-point compactification",
      },
      {
        title: "Separation and countability",
        covers:
          "countability axioms, Hausdorff, regular and normal spaces, Urysohn's lemma, the Urysohn metrisation theorem, the Tietze extension theorem",
      },
    ],
  },
  {
    code: "M2.8",
    title: "Differential equations and Fourier analysis",
    subject: "mathematics",
    stage: 2,
    requires: [{ course: "M1.3" }, { course: "M1.4" }, { course: "M2.1" }],
    links: "P2.6 Philosophy of science (laws and determinism); P3.4 Philosophy of physics",
    capstone: "The heat equation solved by Fourier series, with convergence proved.",
    units: [
      {
        title: "First-order equations",
        covers:
          "separable, linear and exact equations, integrating factors, existence and uniqueness, slope fields",
      },
      {
        title: "Linear equations",
        covers:
          "second-order linear equations, constant coefficients, undetermined coefficients, variation of parameters, the Laplace transform",
      },
      {
        title: "Systems and dynamics",
        covers:
          "linear systems and the matrix exponential, phase planes, equilibria and stability, linearisation of nonlinear systems, chaos",
      },
      {
        title: "Fourier analysis and partial differential equations",
        covers:
          "Fourier series, convergence of Fourier series, the heat equation, the wave equation, Laplace's equation, separation of variables",
      },
    ],
  },
  {
    code: "M2.9",
    title: "Probability theory and statistics",
    subject: "mathematics",
    stage: 2,
    requires: [{ course: "M1.6" }, { course: "M2.1" }],
    links: "P2.6 Philosophy of science (confirmation and testing); P3.2 Formal epistemology",
    capstone:
      "One data set analysed both ways, frequentist and Bayesian, with the differences argued rigorously.",
    units: [
      {
        title: "Distributions",
        covers:
          "moment generating functions, transformations of random variables, the multivariate normal, order statistics",
      },
      {
        title: "Limit theorems",
        covers:
          "modes of convergence, the strong law of large numbers, the central limit theorem (proved)",
      },
      {
        title: "Random processes",
        covers: "Markov chains, stationary distributions, random walks, Poisson processes",
      },
      {
        title: "Inference",
        covers:
          "estimators and their properties, maximum likelihood, confidence intervals, hypothesis tests and p-values, likelihood ratio tests, Bayesian inference, conjugate priors, linear regression",
      },
    ],
  },
  {
    code: "M2.10",
    title: "Mathematical logic",
    subject: "mathematics",
    stage: 2,
    requires: [{ course: "M0.2" }, { course: "M0.3" }, { course: "P1.1" }],
    links:
      "P2.4 Philosophy of language (Tarski on truth); P2.5 Philosophy of mind (Gödel and minds); P3.3 Philosophy of logic",
    capstone: "Gödel's completeness theorem, proved by Henkin's method.",
    units: [
      {
        title: "Propositional logic, formally",
        covers:
          "formal languages, unique readability, semantics, soundness and completeness, compactness",
      },
      {
        title: "First-order logic",
        covers:
          "signatures and structures, satisfaction and truth, theories and models, a deductive system, soundness, completeness, compactness, the Löwenheim–Skolem theorems, non-standard models of arithmetic",
      },
      {
        title: "Computability",
        covers:
          "Turing machines, the Church–Turing thesis, the halting problem, recursive and recursively enumerable sets",
      },
      {
        title: "Incompleteness",
        covers:
          "arithmetisation of syntax, representability, the diagonal lemma, Gödel's first incompleteness theorem, Gödel's second incompleteness theorem, Tarski's undefinability of truth",
      },
    ],
  },
  {
    code: "M2.11",
    title: "Axiomatic set theory",
    subject: "mathematics",
    stage: 2,
    requires: [{ course: "M2.10", units: [1, 2] }, { course: "M0.3" }],
    links:
      "P2.8 Philosophy of mathematics (realism about sets); P1.3 Metaphysics (abstract objects); P3.3 Philosophy of logic (paradoxes)",
    capstone: "Ordinal arithmetic developed from the axioms, ending with the Cantor normal form.",
    units: [
      {
        title: "Axioms",
        covers:
          "the ZFC axioms, classes and the paradoxes, the cumulative hierarchy, the axiom of foundation",
      },
      {
        title: "Ordinals",
        covers: "well-orders, ordinals, transfinite induction and recursion, ordinal arithmetic",
      },
      {
        title: "Cardinals",
        covers: "cardinals, cardinal arithmetic, cofinality, the continuum hypothesis (stated)",
      },
      {
        title: "Choice",
        covers:
          "the axiom of choice, Zorn's lemma, the well-ordering theorem, consequences and paradoxes, including Banach–Tarski (stated)",
      },
    ],
  },
  {
    code: "M2.12",
    title: "Curves and surfaces",
    subject: "mathematics",
    stage: 2,
    requires: [{ course: "M1.3" }, { course: "M1.4" }, { course: "M2.2" }],
    links: "P3.4 Philosophy of physics (curved space); P3.7 Kant (geometry and the a priori)",
    capstone: "The Gauss–Bonnet theorem for surfaces, proved and applied.",
    units: [
      {
        title: "Curves",
        covers: "parametrised curves, arc length, curvature and torsion, the Frenet–Serret frame",
      },
      {
        title: "Surfaces",
        covers:
          "regular surfaces, the first fundamental form, the Gauss map, the second fundamental form, principal and Gaussian curvature",
      },
      {
        title: "Intrinsic geometry",
        covers:
          "the Theorema Egregium, geodesics, the Gauss–Bonnet theorem, the hyperbolic plane and non-Euclidean geometry",
      },
    ],
  },
  {
    code: "M3.1",
    title: "Measure and integration",
    subject: "mathematics",
    stage: 3,
    requires: [{ course: "M2.1" }, { course: "M2.7" }],
    links: "P3.2 Formal epistemology (countable additivity)",
    capstone: "Lebesgue measure constructed, and the dominated convergence theorem proved.",
    units: [
      {
        title: "Measures",
        covers:
          "σ-algebras, measures, outer measure and Carathéodory's theorem, Lebesgue measure, non-measurable sets",
      },
      {
        title: "Integration",
        covers:
          "measurable functions, the Lebesgue integral, the monotone convergence theorem, Fatou's lemma, the dominated convergence theorem",
      },
      {
        title: "Lᵖ spaces",
        covers:
          "Lᵖ spaces, the Hölder and Minkowski inequalities, completeness (Riesz–Fischer), dense subspaces",
      },
      {
        title: "Products and differentiation",
        covers:
          "product measures, the Fubini–Tonelli theorem, signed measures, the Radon–Nikodym theorem, the Lebesgue differentiation theorem",
      },
    ],
  },
  {
    code: "M3.2",
    title: "Functional analysis",
    subject: "mathematics",
    stage: 3,
    requires: [{ course: "M3.1" }, { course: "M2.6" }],
    links: "P3.4 Philosophy of physics (quantum mechanics)",
    capstone: "The spectral theorem for compact self-adjoint operators, proved and applied.",
    units: [
      {
        title: "Banach and Hilbert spaces",
        covers:
          "normed and Banach spaces, bounded linear operators, Hilbert spaces, orthonormal bases, the Riesz representation theorem",
      },
      {
        title: "The great theorems",
        covers:
          "the Hahn–Banach theorem, the Baire category theorem, the uniform boundedness principle, the open mapping theorem, the closed graph theorem",
      },
      {
        title: "Weak topologies",
        covers: "dual spaces, weak and weak-* topologies, the Banach–Alaoglu theorem, reflexivity",
      },
      {
        title: "Operators",
        covers:
          "compact operators, adjoints, the spectral theorem for compact self-adjoint operators, the Fredholm alternative, unbounded operators",
      },
    ],
  },
  {
    code: "M3.3",
    title: "Galois theory",
    subject: "mathematics",
    stage: 3,
    requires: [{ course: "M2.5" }],
    links: "P2.8 Philosophy of mathematics (impossibility proofs as knowledge)",
    capstone: "The insolubility of the general quintic by radicals.",
    units: [
      {
        title: "Extensions",
        covers:
          "normal and separable extensions, the primitive element theorem, automorphism groups",
      },
      {
        title: "The Galois correspondence",
        covers:
          "Galois extensions, the fundamental theorem of Galois theory, cyclotomic extensions, finite fields revisited",
      },
      {
        title: "Solvability",
        covers:
          "solvable groups, radical extensions, the insolubility of the quintic, Galois groups of cubics and quartics",
      },
    ],
  },
  {
    code: "M3.4",
    title: "Modules and commutative algebra",
    subject: "mathematics",
    stage: 3,
    requires: [{ course: "M2.5" }, { course: "M2.6" }],
    links: "P2.8 Philosophy of mathematics (abstraction and structure)",
    capstone:
      "The structure theorem for finitely generated modules over a principal ideal domain, with the Jordan form as a corollary.",
    units: [
      {
        title: "Modules",
        covers:
          "modules and homomorphisms, free modules, exact sequences, the structure theorem over a principal ideal domain",
      },
      {
        title: "Tensor products",
        covers: "tensor products, Hom and duality, projective and injective modules",
      },
      {
        title: "Commutative algebra",
        covers:
          "Noetherian rings, the Hilbert basis theorem, localisation, prime and maximal ideals, integral extensions, Hilbert's Nullstellensatz, affine varieties",
      },
    ],
  },
  {
    code: "M3.5",
    title: "Representation theory of finite groups",
    subject: "mathematics",
    stage: 3,
    requires: [{ course: "M2.4" }, { course: "M2.6" }],
    links: "P3.4 Philosophy of physics (symmetry and particles)",
    capstone: "A character table computed for a chosen group, with orthogonality proved.",
    units: [
      {
        title: "Representations",
        covers:
          "representations and group algebras, subrepresentations, Maschke's theorem, Schur's lemma",
      },
      {
        title: "Characters",
        covers:
          "characters, the orthogonality relations, character tables, induced representations and Frobenius reciprocity",
      },
    ],
  },
  {
    code: "M3.6",
    title: "Algebraic topology",
    subject: "mathematics",
    stage: 3,
    requires: [{ course: "M2.7" }, { course: "M2.4" }],
    links: "P3.1 Advanced metaphysics (holes, shapes and what exists)",
    capstone:
      "Brouwer's fixed point theorem and the classification of surfaces, proved through homology.",
    units: [
      {
        title: "Homotopy",
        covers:
          "homotopy and homotopy equivalence, the fundamental group, the fundamental group of the circle, van Kampen's theorem",
      },
      {
        title: "Covering spaces",
        covers:
          "covering spaces, lifting properties, the universal cover, the correspondence between covers and subgroups",
      },
      {
        title: "Homology",
        covers:
          "simplicial complexes, simplicial and singular homology, exact sequences, the Mayer–Vietoris sequence, Brouwer's fixed point theorem, the Euler characteristic, classification of surfaces",
      },
      {
        title: "Cohomology",
        covers: "cochains and cohomology, the cup product, Poincaré duality (stated)",
      },
    ],
  },
  {
    code: "M3.7",
    title: "Smooth manifolds",
    subject: "mathematics",
    stage: 3,
    requires: [{ course: "M2.2" }, { course: "M2.12" }, { course: "M2.6" }],
    links: "P3.4 Philosophy of physics (spacetime and the hole argument)",
    capstone:
      "The general Stokes' theorem on manifolds, proved, with the classical theorems as corollaries.",
    units: [
      {
        title: "Manifolds",
        covers:
          "smooth manifolds, smooth maps, tangent spaces, the tangent bundle, submersions and immersions, Sard's theorem (stated)",
      },
      {
        title: "Vector fields and forms",
        covers:
          "vector fields and flows, Lie brackets, differential forms, the exterior derivative, orientation",
      },
      {
        title: "Integration",
        covers: "integration on manifolds, Stokes' theorem, de Rham cohomology",
      },
      {
        title: "Riemannian geometry",
        covers: "Riemannian metrics, connections, geodesics, curvature tensors",
      },
    ],
  },
  {
    code: "M3.8",
    title: "Computability and complexity",
    subject: "mathematics",
    stage: 3,
    requires: [{ course: "M2.10" }],
    links:
      "P2.5 Philosophy of mind (the computational theory of mind); P3.6 Mind and cognitive science (artificial intelligence)",
    capstone: "The Cook–Levin theorem, with a chain of NP-completeness reductions.",
    units: [
      {
        title: "Computability",
        covers:
          "partial recursive functions, equivalence of models of computation, the recursion theorem, Rice's theorem, reducibility and Turing degrees, the arithmetical hierarchy",
      },
      {
        title: "Complexity",
        covers:
          "time and space complexity, P and NP, NP-completeness and the Cook–Levin theorem, reductions, PSPACE, randomised computation",
      },
    ],
  },
  {
    code: "M3.9",
    title: "Model theory",
    subject: "mathematics",
    stage: 3,
    requires: [{ course: "M2.10" }, { course: "M2.11" }],
    links:
      "P2.4 Philosophy of language (Putnam's model-theoretic argument); P2.8 Philosophy of mathematics (Skolem's paradox)",
    capstone:
      "Quantifier elimination for algebraically closed fields, with the Ax–Grothendieck theorem as a corollary.",
    units: [
      {
        title: "Structures and theories",
        covers:
          "elementary equivalence and elementary substructures, the Tarski–Vaught test, ultraproducts and Łoś's theorem, types",
      },
      {
        title: "Techniques",
        covers:
          "quantifier elimination, saturation, omitting types, categoricity, Morley's theorem (stated), o-minimality",
      },
    ],
  },
  {
    code: "M3.10",
    title: "Advanced set theory",
    subject: "mathematics",
    stage: 3,
    requires: [{ course: "M2.11" }, { course: "M2.10" }],
    links:
      "P2.8 Philosophy of mathematics (the set-theoretic multiverse and the continuum hypothesis)",
    capstone: "The independence of the continuum hypothesis, as a rigorous expository write-up.",
    units: [
      {
        title: "Inner models",
        covers:
          "absoluteness, the constructible universe L, the consistency of the axiom of choice and the generalised continuum hypothesis",
      },
      {
        title: "Forcing",
        covers:
          "partial orders and generic filters, forcing extensions, the forcing theorem, the independence of the continuum hypothesis, Martin's axiom",
      },
      {
        title: "Large cardinals",
        covers: "inaccessible and measurable cardinals, the large cardinal hierarchy",
      },
    ],
  },
  {
    code: "M3.11",
    title: "Measure-theoretic probability",
    subject: "mathematics",
    stage: 3,
    requires: [{ course: "M3.1" }, { course: "M2.9" }],
    links: "P3.2 Formal epistemology; P3.4 Philosophy of physics (statistical mechanics)",
    capstone: "The martingale convergence theorem, proved and applied.",
    units: [
      {
        title: "Foundations",
        covers:
          "probability spaces and random variables, independence, Kolmogorov's zero–one law, conditional expectation",
      },
      {
        title: "Processes",
        covers:
          "martingales, optional stopping, martingale convergence, Brownian motion, the ergodic theorem",
      },
    ],
  },
  {
    code: "M3.12",
    title: "Analytic number theory",
    subject: "mathematics",
    stage: 3,
    requires: [{ course: "M2.3" }, { course: "M1.7" }],
    links: "P2.8 Philosophy of mathematics (heuristic evidence in mathematics)",
    capstone: "The prime number theorem, proved.",
    units: [
      {
        title: "Arithmetic functions",
        covers:
          "arithmetic functions, Dirichlet series, the Riemann zeta function, analytic continuation",
      },
      {
        title: "Primes",
        covers:
          "Dirichlet characters, Dirichlet's theorem on primes in progressions, the prime number theorem, the Riemann hypothesis and why it matters",
      },
    ],
  },
  {
    code: "M3.13",
    title: "Category theory",
    subject: "mathematics",
    stage: 3,
    requires: [{ course: "M2.4" }, { course: "M2.7" }],
    links: "P2.8 Philosophy of mathematics (structuralism)",
    capstone: "The Yoneda lemma, proved and used to unify three earlier constructions.",
    units: [
      {
        title: "Basics",
        covers:
          "categories, functors, natural transformations, universal properties, products and coproducts",
      },
      {
        title: "Limits and adjunctions",
        covers: "limits and colimits, adjunctions, the Yoneda lemma, monads",
      },
    ],
  },
];

export const PHILOSOPHY: Course[] = [
  {
    code: "P0.1",
    title: "Clear reasoning",
    subject: "philosophy",
    stage: 0,
    requires: [{ course: "M0.1", units: [1, 1] }],
    links: "M0.2 Logic and proof",
    capstone:
      "A full analysis of a short opinion piece I write: the argument mapped, hidden premises surfaced, fallacies named and a verdict defended.",
    units: [
      {
        title: "Arguments",
        covers:
          "statements; not, and, or; arguments with premises and a conclusion; validity and truth; counterexamples; definitions",
      },
      {
        title: "Kinds of reasoning",
        covers:
          "soundness, deduction, induction, inference to the best explanation, argument strength and cogency, arguments from analogy, conditionals in English (if, only if, unless)",
      },
      {
        title: "Fallacies",
        covers:
          "affirming the consequent, denying the antecedent, equivocation, begging the question, straw man, ad hominem, false dilemma, slippery slope, appeals to authority and popularity, confusing correlation with causation",
      },
      {
        title: "Reading and reconstruction",
        covers:
          "ambiguity and vagueness, use and mention, the principle of charity, hidden premises, argument mapping, reconstructing arguments from passages, weighing evidence and sources",
      },
    ],
  },
  {
    code: "P0.2",
    title: "Logic for arguments",
    subject: "philosophy",
    stage: 0,
    requires: [{ course: "P0.1" }, { course: "M0.2", units: [1, 1] }],
    links: "M0.2 Logic and proof",
    capstone: "Ten real arguments tested formally for validity, with each verdict defended.",
    units: [
      {
        title: "Propositional testing",
        covers:
          "translating English arguments into symbols, testing validity with truth tables, the short truth-table method, necessary and sufficient conditions revisited",
      },
      {
        title: "Traditional logic",
        covers:
          "categorical propositions, the square of opposition, syllogisms, Venn diagram tests",
      },
    ],
  },
  {
    code: "P0.3",
    title: "Philosophical method and first questions",
    subject: "philosophy",
    stage: 0,
    requires: [{ course: "P0.1" }],
    links:
      "M0.3 Sets (Russell's paradox as a philosophical puzzle); M0.5 Geometry (the axiomatic method)",
    capstone:
      "This is also the Foundations capstone in philosophy: an essay of about 2,000 words that reconstructs the Euthyphro dilemma, raises an objection and replies to it.",
    units: [
      {
        title: "Method",
        covers:
          "what philosophy is and its branches, conceptual analysis, thought experiments, intuitions as evidence, reflective equilibrium, reading a philosophical text, writing a philosophical essay",
      },
      {
        title: "First questions",
        covers:
          "Socrates and the examined life, the Euthyphro dilemma, Plato's cave, Descartes's dream argument, the ship of Theseus, the trolley problem, the sorites paradox, Zeno's paradoxes",
      },
    ],
  },
  {
    code: "P1.1",
    title: "Formal logic",
    subject: "philosophy",
    stage: 1,
    requires: [{ course: "M0.2" }, { course: "P0.2" }],
    links: "M2.10 Mathematical logic; M0.3 Sets",
    capstone:
      "The ontological argument formalised in predicate logic and proved valid, with its premises assessed.",
    units: [
      {
        title: "Natural deduction",
        covers:
          "Fitch-style natural deduction, introduction and elimination rules, derived rules, proof strategy, soundness and completeness (stated)",
      },
      {
        title: "Predicate logic",
        covers:
          "predicates and names, quantifiers, translation with multiple quantifiers, domains and interpretations, models and countermodels, natural deduction for quantifiers",
      },
      {
        title: "Identity and descriptions",
        covers:
          "identity and its rules, numerical quantifiers, Russell's theory of definite descriptions, function symbols",
      },
    ],
  },
  {
    code: "P1.2",
    title: "Epistemology",
    subject: "philosophy",
    stage: 1,
    requires: [{ course: "P0.3" }, { course: "P1.1", units: [1, 1] }],
    links: "M1.6 Probability (induction and evidence)",
    capstone: "Is knowledge justified true belief?",
    units: [
      {
        title: "Knowledge",
        covers:
          "kinds of knowledge, the justified-true-belief analysis, Gettier cases, the no-false-lemmas response, defeasibility, reliabilism, virtue epistemology",
      },
      {
        title: "Scepticism",
        covers:
          "the dream and demon arguments, the brain in a vat, the closure principle, Moore's response, contextualism, externalist replies",
      },
      {
        title: "The structure of justification",
        covers: "foundationalism, coherentism, infinitism, internalism and externalism",
      },
      {
        title: "Sources of knowledge",
        covers:
          "perception (direct realism, indirect realism, idealism), the a priori and the a posteriori, rationalism and empiricism, testimony, memory",
      },
      {
        title: "Induction",
        covers:
          "Hume's problem of induction, responses to Hume, Goodman's new riddle, inference to the best explanation",
      },
    ],
  },
  {
    code: "P1.3",
    title: "Metaphysics",
    subject: "philosophy",
    stage: 1,
    requires: [{ course: "P0.3" }, { course: "P1.1" }],
    links: "M0.3 Sets (abstract objects); M2.11 Axiomatic set theory",
    capstone: "What makes you the same person over time?",
    units: [
      {
        title: "Existence and categories",
        covers:
          "ontology and existence, abstract and concrete objects, universals and particulars, realism and nominalism, tropes, substance and properties",
      },
      {
        title: "Identity",
        covers:
          "numerical and qualitative identity, Leibniz's law, the ship of Theseus, psychological continuity and animalism, Parfit on what matters",
      },
      {
        title: "Free will",
        covers:
          "determinism, hard determinism, libertarianism, compatibilism, Frankfurt cases, moral responsibility",
      },
      {
        title: "Causation and time",
        covers:
          "Hume on causation, counterfactual theories of causation, the A-theory and the B-theory of time, McTaggart's argument",
      },
      {
        title: "Modality",
        covers:
          "possibility and necessity, possible worlds as a tool, essential and accidental properties",
      },
    ],
  },
  {
    code: "P1.4",
    title: "Ethics",
    subject: "philosophy",
    stage: 1,
    requires: [{ course: "P0.3" }],
    links: "M1.6 Probability (expected value and risk)",
    capstone: "One hard case judged by two theories, with the better verdict defended.",
    units: [
      {
        title: "Preliminaries",
        covers:
          "what ethics is, moral relativism, divine command theory, egoism (psychological and ethical)",
      },
      {
        title: "Consequentialism",
        covers:
          "hedonism and well-being, Bentham and Mill, act and rule utilitarianism, objections from justice and rights, demandingness, integrity",
      },
      {
        title: "Deontology",
        covers:
          "Kant on the good will and duty, the categorical imperative (universal law and humanity), Ross's prima facie duties, the doctrine of double effect, objections to deontology",
      },
      {
        title: "Virtue and care",
        covers: "Aristotle's virtue ethics, the doctrine of the mean, care ethics, contractualism",
      },
      {
        title: "Applied ethics",
        covers:
          "the trolley problem, killing and letting die, duties to the distant poor, the moral status of animals, abortion, punishment",
      },
    ],
  },
  {
    code: "P1.5",
    title: "Early modern philosophy",
    subject: "philosophy",
    stage: 1,
    requires: [{ course: "P1.2" }, { course: "P1.3" }],
    links:
      "M1.1 Calculus (Leibniz, Newton and Berkeley on infinitesimals); M0.5 Geometry (Descartes's analytic geometry)",
    capstone: "Descartes's cogito, or Hume on causation.",
    units: [
      {
        title: "Descartes",
        covers:
          "the method of doubt, the cogito, the trademark and ontological arguments, the Cartesian circle, mind–body dualism, the interaction problem",
      },
      {
        title: "The rationalists",
        covers:
          "Spinoza's substance monism, Leibniz's monads, the principle of sufficient reason, the best of all possible worlds",
      },
      {
        title: "The empiricists",
        covers:
          "Locke on ideas, primary and secondary qualities, Locke on personal identity, Berkeley's idealism, Hume's impressions and ideas, Hume on causation, the bundle theory of the self, is and ought",
      },
      {
        title: "Kant",
        covers: "the synthetic a priori, transcendental idealism, the categories, the antinomies",
      },
    ],
  },
  {
    code: "P1.6",
    title: "Philosophy of religion",
    subject: "philosophy",
    stage: 1,
    requires: [{ course: "P1.1" }, { course: "P1.2" }],
    links:
      "M1.6 Probability (Pascal's wager, fine-tuning); M2.11 Axiomatic set theory (actual infinities in the kalam argument)",
    capstone: "Does evil show that there is no God?",
    units: [
      {
        title: "Arguments for God",
        covers:
          "Anselm's ontological argument, objections from Gaunilo and Kant, Aquinas's five ways, Leibniz's argument from contingency, the kalam argument, Paley's design argument, Hume's critique of design, fine-tuning",
      },
      {
        title: "Evil and faith",
        covers:
          "the logical problem of evil, the evidential problem of evil, the free will defence, soul-making theodicy, religious experience, Hume on miracles, Pascal's wager, faith and evidence (Clifford and James)",
      },
    ],
  },
  {
    code: "P1.7",
    title: "Political philosophy",
    subject: "philosophy",
    stage: 1,
    requires: [{ course: "P1.4" }],
    links:
      "M1.5 Discrete mathematics and P2.10 Decision, games and social choice (voting and Arrow's theorem)",
    capstone: "Rawls or Nozick on justice.",
    units: [
      {
        title: "Authority",
        covers:
          "the state of nature (Hobbes and Locke), social contract theory, political obligation, legitimacy, anarchism",
      },
      {
        title: "Liberty and rights",
        covers:
          "Mill's harm principle, negative and positive liberty, rights, toleration and free speech",
      },
      {
        title: "Justice",
        covers:
          "Rawls's original position, the difference principle, Nozick's entitlement theory, Marx on capitalism and alienation, communitarianism, equality",
      },
      {
        title: "Democracy",
        covers:
          "justifications of democracy, majority rule and minority rights, deliberative democracy",
      },
    ],
  },
  {
    code: "P2.1",
    title: "Ancient philosophy",
    subject: "philosophy",
    stage: 2,
    requires: [{ course: "P1.2" }, { course: "P1.3" }, { course: "P1.4" }],
    links: "M0.5 Geometry (Euclid); M1.2 and M2.1 (Zeno's paradoxes and limits)",
    capstone: "Is Plato's theory of Forms coherent? The third man argument assessed.",
    units: [
      {
        title: "The Presocratics",
        covers: "Thales and the Milesians, Heraclitus, Parmenides, Zeno's paradoxes, atomism",
      },
      {
        title: "Socrates and Plato",
        covers:
          "the Socratic method, the Apology, the Meno and recollection, the theory of Forms, the Republic on justice and the soul, the cave and the divided line, the Theaetetus on knowledge, the third man argument",
      },
      {
        title: "Aristotle",
        covers:
          "the categories, the four causes, substance and hylomorphism, potentiality and actuality, syllogistic logic, eudaimonia and the function argument, virtue and the mean, weakness of will",
      },
      {
        title: "Hellenistic philosophy",
        covers: "Epicurus on death, Stoic ethics and logic, Pyrrhonian scepticism",
      },
    ],
  },
  {
    code: "P2.2",
    title: "Medieval philosophy",
    subject: "philosophy",
    stage: 2,
    requires: [{ course: "P2.1" }, { course: "P1.6" }],
    links: "P1.3 Metaphysics (universals); P1.6 Philosophy of religion",
    capstone: "Aquinas's five ways reassessed.",
    units: [
      {
        title: "Medieval thought",
        covers:
          "Augustine on time and evil, Boethius on providence and free will, Anselm, Aquinas's five ways, Aquinas on natural law, the problem of universals (Abelard and Ockham), Ockham's razor",
      },
    ],
  },
  {
    code: "P2.3",
    title: "History of analytic philosophy",
    subject: "philosophy",
    stage: 2,
    requires: [{ course: "P1.1" }, { course: "P1.5" }],
    links: "M0.3 Sets (Russell's paradox and logicism); M2.10 Mathematical logic",
    capstone: "What did Wittgenstein mean by rule-following, and is the paradox real?",
    units: [
      {
        title: "Frege and Russell",
        covers:
          "Frege's logicism, sense and reference, Russell's paradox, the theory of descriptions, logical atomism",
      },
      {
        title: "Wittgenstein",
        covers:
          "the picture theory of the Tractatus, meaning as use, rule-following, the private language argument",
      },
      {
        title: "Logical positivism and its critics",
        covers:
          "the verification principle, Ayer and emotivism, Quine's Two Dogmas, Quine on translation and naturalised epistemology, ordinary language philosophy",
      },
    ],
  },
  {
    code: "P2.4",
    title: "Philosophy of language",
    subject: "philosophy",
    stage: 2,
    requires: [{ course: "P2.3", units: [1, 1] }, { course: "P1.1" }],
    links: "M2.10 Mathematical logic (Tarski on truth); M3.9 Model theory",
    capstone: "Do names have meanings beyond their bearers?",
    units: [
      {
        title: "Reference",
        covers:
          "Frege's puzzles, descriptivism, Kripke's causal-historical theory, rigid designation, Putnam's twin earth and semantic externalism, indexicals and demonstratives",
      },
      {
        title: "Meaning",
        covers:
          "truth-conditional semantics, compositionality, Davidson's programme, meaning and use, Grice on implicature, speech acts (Austin and Searle)",
      },
      {
        title: "Truth and paradox",
        covers:
          "correspondence, coherence and deflationary theories, Tarski's theory of truth, the liar paradox, vagueness and the sorites",
      },
    ],
  },
  {
    code: "P2.5",
    title: "Philosophy of mind",
    subject: "philosophy",
    stage: 2,
    requires: [{ course: "P1.3" }, { course: "P1.5", units: [1, 1] }],
    links: "M2.10 and M3.8 (computation and Gödel arguments); M1.5 Discrete mathematics",
    capstone: "Could a machine be conscious?",
    units: [
      {
        title: "Theories of mind",
        covers:
          "substance dualism revisited, behaviourism, the identity theory, functionalism, multiple realisability, the computational theory of mind, the Turing test, the Chinese room, eliminativism",
      },
      {
        title: "Consciousness",
        covers:
          "qualia, Mary's room, what it is like to be a bat, zombies and conceivability, the hard problem, property dualism, panpsychism",
      },
      {
        title: "Mental causation and content",
        covers:
          "the exclusion problem, epiphenomenalism, intentionality, externalism about mental content, the extended mind",
      },
    ],
  },
  {
    code: "P2.6",
    title: "Philosophy of science",
    subject: "philosophy",
    stage: 2,
    requires: [{ course: "P1.2" }, { course: "M1.6" }],
    links:
      "M2.9 Probability theory and statistics; M2.8 Differential equations (laws as equations)",
    capstone: "Should we believe what our best theories say about unobservable things?",
    units: [
      {
        title: "Science and method",
        covers:
          "demarcation and falsificationism, confirmation and the raven paradox, Bayesian confirmation theory, statistical testing and its critics, the problem of induction revisited",
      },
      {
        title: "Explanation and laws",
        covers:
          "the deductive-nomological model, causal explanation, unification, laws of nature (regularity, necessitarian and best-system views)",
      },
      {
        title: "Theory change",
        covers:
          "Kuhn's paradigms, Lakatos's research programmes, Feyerabend, underdetermination, the theory-ladenness of observation",
      },
      {
        title: "Realism",
        covers:
          "the no-miracles argument, the pessimistic meta-induction, constructive empiricism, structural realism",
      },
      {
        title: "Probability and chance",
        covers:
          "interpretations of probability (classical, frequency, propensity, subjective), objective chance and the Principal Principle",
      },
    ],
  },
  {
    code: "P2.7",
    title: "Metaethics",
    subject: "philosophy",
    stage: 2,
    requires: [{ course: "P1.4" }, { course: "P2.3", units: [3, 3] }],
    links: "M2.10 Mathematical logic (the Frege–Geach problem as a problem in logic)",
    capstone: "Are there objective moral facts?",
    units: [
      {
        title: "Moral facts",
        covers:
          "naturalist moral realism, non-naturalist moral realism, Moore's open question argument, error theory, expressivism, the Frege–Geach problem",
      },
      {
        title: "Motivation and knowledge",
        covers:
          "constructivism, internalism and externalism about motivation, the Humean theory of motivation, moral intuitionism, moral luck",
      },
    ],
  },
  {
    code: "P2.8",
    title: "Philosophy of mathematics",
    subject: "philosophy",
    stage: 2,
    requires: [
      { course: "P2.3", units: [1, 1] },
      { course: "M2.10" },
      { course: "M2.11", units: [1, 2] },
    ],
    links: "M0.1, M2.1, M2.11, M3.10 and M3.13",
    capstone: "Do numbers exist?",
    units: [
      {
        title: "Classical views",
        covers:
          "Platonism, logicism and its failure, formalism and Hilbert's programme, intuitionism and constructive mathematics, what Gödel's theorems changed",
      },
      {
        title: "Contemporary debates",
        covers:
          "Benacerraf's two dilemmas, structuralism, nominalism and fictionalism, the indispensability argument, neo-logicism, the continuum hypothesis and set-theoretic pluralism, proof, explanation and computer-assisted proof",
      },
    ],
  },
  {
    code: "P2.9",
    title: "Modal logic and possible worlds",
    subject: "philosophy",
    stage: 2,
    requires: [{ course: "P1.1" }, { course: "P1.3", units: [5, 5] }],
    links: "M2.10 Mathematical logic",
    capstone:
      "Completeness of the modal system S5, proved by canonical models, with a defence of S5 as the logic of metaphysical necessity.",
    units: [
      {
        title: "Modal logic",
        covers:
          "modal operators, Kripke frames and models, the systems K, T, S4 and S5, correspondence theory, canonical models and completeness",
      },
      {
        title: "Extensions",
        covers:
          "quantified modal logic and the Barcan formula, epistemic logic, deontic logic, temporal logic",
      },
      {
        title: "The metaphysics of modality",
        covers:
          "Lewis's modal realism, actualism and ersatz worlds, counterpart theory, essentialism and de re modality",
      },
    ],
  },
  {
    code: "P2.10",
    title: "Decision, games and social choice",
    subject: "philosophy",
    stage: 2,
    requires: [{ course: "M1.6" }, { course: "P1.4" }],
    links: "M1.5 Discrete mathematics; M2.9 Statistics",
    capstone: "Arrow's impossibility theorem, proved, with its lesson for democracy assessed.",
    units: [
      {
        title: "Decision theory",
        covers:
          "expected utility, the von Neumann–Morgenstern theorem, Savage's framework, risk aversion, the Allais and Ellsberg paradoxes, Newcomb's problem, causal and evidential decision theory",
      },
      {
        title: "Game theory",
        covers:
          "games in normal form, dominance, Nash equilibrium, the prisoner's dilemma, repeated games and cooperation, bargaining",
      },
      {
        title: "Social choice",
        covers:
          "voting rules, Condorcet's paradox, Arrow's impossibility theorem, the Gibbard–Satterthwaite theorem (stated), judgement aggregation",
      },
    ],
  },
  {
    code: "P2.11",
    title: "Aesthetics",
    subject: "philosophy",
    stage: 2,
    requires: [{ course: "P1.3" }, { course: "P1.4" }],
    links: "M0.5 Geometry and M2.4 Groups (symmetry and beauty in mathematics)",
    capstone: "Can a proof be beautiful, and does it matter?",
    units: [
      {
        title: "Art and beauty",
        covers:
          "definitions of art from imitation to institutional theory, aesthetic experience and judgement (Hume and Kant), beauty, the ontology of artworks, fiction and emotion, mathematical beauty",
      },
    ],
  },
  {
    code: "P3.1",
    title: "Advanced metaphysics",
    subject: "philosophy",
    stage: 3,
    requires: [{ course: "P2.9" }, { course: "P1.3" }, { course: "P2.4" }],
    links:
      "M2.7 Topology and M3.6 Algebraic topology (location, parts and holes); M2.11 Set theory (mereology compared with sets)",
    capstone: "A research paper on modality, grounding or persistence.",
    units: [
      {
        title: "Modality and essence",
        covers:
          "Fine on essence and modality, metaphysical and logical necessity, two-dimensional semantics",
      },
      {
        title: "Grounding and fundamentality",
        covers: "grounding, fundamentality and levels, Humean supervenience",
      },
      {
        title: "Composition and persistence",
        covers:
          "mereology, the special composition question, nihilism and universalism, endurance, perdurance and stage theory, coincidence (the statue and the clay)",
      },
      {
        title: "Time, causation and powers",
        covers:
          "presentism, eternalism and the growing block, interventionist causation, dispositions and powers",
      },
      {
        title: "Metaontology and vagueness",
        covers:
          "Carnap and Quine on existence questions, quantifier variance, epistemicism, supervaluationism",
      },
    ],
  },
  {
    code: "P3.2",
    title: "Formal epistemology",
    subject: "philosophy",
    stage: 3,
    requires: [{ course: "P1.2" }, { course: "M1.6" }, { course: "P2.10", units: [1, 1] }],
    links: "M3.1 Measure and integration (countable additivity); M2.9 Statistics",
    capstone: "A research paper on a problem such as Sleeping Beauty or peer disagreement.",
    units: [
      {
        title: "Bayesianism",
        covers:
          "probabilism, Dutch book arguments, accuracy arguments, conditionalisation, the problem of the priors, imprecise credences",
      },
      {
        title: "Belief and credence",
        covers:
          "the Lockean thesis, the lottery and preface paradoxes, knowledge-first epistemology, safety and sensitivity",
      },
      {
        title: "Evidence and other people",
        covers: "peer disagreement, higher-order evidence, testimony, social epistemology",
      },
      {
        title: "Self-location",
        covers: "self-locating belief, Sleeping Beauty, the doomsday argument",
      },
    ],
  },
  {
    code: "P3.3",
    title: "Philosophy of logic",
    subject: "philosophy",
    stage: 3,
    requires: [{ course: "P2.9" }, { course: "M2.10" }],
    links: "M2.11 Set theory (the paradoxes); M3.9 Model theory",
    capstone: "A research paper: is there one true logic?",
    units: [
      {
        title: "Consequence",
        covers:
          "model-theoretic and proof-theoretic consequence, logical constants, logical pluralism, second-order logic",
      },
      {
        title: "Non-classical logics",
        covers:
          "intuitionistic logic, many-valued logics, relevant logic, paraconsistent logic, free logic",
      },
      {
        title: "Paradox and truth",
        covers:
          "Curry's paradox, Kripke's theory of truth, revision theories of truth, dialetheism",
      },
    ],
  },
  {
    code: "P3.4",
    title: "Philosophy of physics",
    subject: "philosophy",
    stage: 3,
    requires: [{ course: "P2.6" }, { course: "M1.3" }, { course: "M1.4" }, { course: "M2.8" }],
    links: "M2.12 Curves and surfaces; M3.2 Functional analysis; M3.7 Smooth manifolds",
    capstone:
      "A research paper on the measurement problem or the direction of time. The physics needed is taught from first principles inside the course.",
    units: [
      {
        title: "Space and time",
        covers:
          "Newton against Leibniz, substantivalism and relationism, special relativity from first principles, the relativity of simultaneity and presentism, general relativity in outline, the hole argument",
      },
      {
        title: "Quantum mechanics",
        covers:
          "the formalism from first principles (states, observables, measurement), the measurement problem, the Copenhagen view, many worlds, Bohmian mechanics, collapse theories, Bell's theorem and non-locality",
      },
      {
        title: "Probability and time",
        covers:
          "statistical mechanics and entropy, the arrow of time and the past hypothesis, chance in physics",
      },
    ],
  },
  {
    code: "P3.5",
    title: "Contemporary ethics and political philosophy",
    subject: "philosophy",
    stage: 3,
    requires: [{ course: "P2.7" }, { course: "P1.7" }],
    links: "P2.10 Social choice; M1.6 Probability (risk and moral uncertainty)",
    capstone: "A research paper on population ethics or global justice.",
    units: [
      {
        title: "Moral theory",
        covers:
          "Scanlon's contractualism, sophisticated consequentialism, Parfit's convergence argument, moral uncertainty",
      },
      {
        title: "Population and the future",
        covers:
          "the non-identity problem, the repugnant conclusion, obligations to future generations, existential risk",
      },
      {
        title: "Justice",
        covers:
          "luck egalitarianism, prioritarianism, sufficientarianism, global justice, the capabilities approach, democratic legitimacy revisited",
      },
    ],
  },
  {
    code: "P3.6",
    title: "Mind and cognitive science",
    subject: "philosophy",
    stage: 3,
    requires: [{ course: "P2.5" }, { course: "M3.8", units: [1, 1] }],
    links: "M3.8 Computability and complexity; M2.9 Statistics (the Bayesian brain)",
    capstone: "A research paper on consciousness or artificial minds.",
    units: [
      {
        title: "Mind and machine",
        covers:
          "higher-order theories of consciousness, the global workspace theory, integrated information theory, teleosemantics and mental representation, perception and predictive processing, embodied cognition, artificial intelligence and understanding, animal minds",
      },
    ],
  },
  {
    code: "P3.7",
    title: "Kant in depth",
    subject: "philosophy",
    stage: 3,
    requires: [{ course: "P1.5" }, { course: "P1.2" }, { course: "P1.3" }],
    links:
      "M0.5 Geometry and M2.12 Curves and surfaces (geometry, the synthetic a priori and non-Euclidean space)",
    capstone:
      "A research paper on the transcendental deduction, or on Kant's view of geometry after non-Euclidean geometry.",
    units: [
      {
        title: "Theoretical philosophy",
        covers:
          "the transcendental aesthetic (space and time), the metaphysical and transcendental deductions, the schematism, the analogies of experience, the refutation of idealism, the paralogisms, the antinomies",
      },
      { title: "Practical philosophy", covers: "autonomy in the Groundwork, the kingdom of ends" },
    ],
  },
  {
    code: "P3.8",
    title: "Research seminar and thesis",
    subject: "philosophy",
    stage: 3,
    requires: [{ anyOf: "stage 3", count: 3 }],
    links: "whichever courses the thesis draws on",
    capstone:
      "The final capstone in philosophy: a thesis of 10,000 to 15,000 words, of publishable quality in structure and rigour.",
    units: [
      {
        title: "Research craft",
        covers:
          "reading research literature, finding a contribution, structuring a research paper, answering objections at length, revising from criticism",
      },
    ],
  },
];

/** Capstones that close a stage of one subject rather than a course, in the plan's words. */
export const STAGE_CAPSTONES = [
  {
    subject: "mathematics",
    stage: 0,
    title: "Foundations capstone in mathematics",
    text: "The laws of arithmetic proved from the Peano axioms, by induction. It requires M0.2 and M0.3.",
  },
  {
    subject: "philosophy",
    stage: 0,
    title: "Foundations capstone in philosophy",
    text: "The capstone of P0.3: an essay of about 2,000 words that reconstructs the Euthyphro dilemma, raises an objection and replies to it.",
  },
  {
    subject: "mathematics",
    stage: 3,
    title: "Final capstone in mathematics",
    text: "A thesis-length write-up of 30 to 50 pages on a topic of your choice that draws on at least three graduate courses.",
  },
  {
    subject: "philosophy",
    stage: 3,
    title: "Final capstone in philosophy",
    text: "The capstone of P3.8: a thesis of 10,000 to 15,000 words, of publishable quality in structure and rigour.",
  },
] as const;
