// The Axiom curriculum, as set out in "Axiom: plan for a personal mathematics university".
// P0 is written by Claude without textbooks (textbooks: null). Every later course lists only
// the textbooks Arnav has provided for it, and no others; the first is the anchor that lessons
// follow section by section. An empty list means none has been provided yet.
//
// A course's `needs` are the courses it builds on. They are not a queue: the study plan works lesson
// by lesson from each lesson's own `needs`, so a course opens as soon as its first lessons' needs
// are met and runs alongside the courses it draws on later. For written courses `npm test` checks
// that every course a lesson draws on is here, directly or through another need.

export type Course = {
  code: string;
  title: string;
  textbooks: string[] | null;
  needs: string[];
};

export type Programme = {
  code: string;
  title: string;
  summary: string;
  courses: Course[];
};

const c = (
  code: string,
  title: string,
  textbooks: string[] | null,
  needs: string[] = [],
): Course => ({ code, title, textbooks, needs });

export const programmes: Programme[] = [
  {
    code: "P0",
    title: "Foundations",
    summary: "Short courses written by Claude, covering only what P1 needs.",
    courses: [
      c("C0.1", "Arithmetic and pre-algebra", null),
      c("C0.2", "Algebra", null, ["C0.1"]),
      c("C0.3", "Euclidean geometry", null, ["C0.1", "C0.2"]),
      c("C0.4", "Functions, trigonometry and pre-calculus", null, ["C0.2", "C0.3"]),
    ],
  },
  {
    code: "P1",
    title: "Bridge to proof",
    summary: "Logic, proof, calculus, number theory and discrete mathematics.",
    courses: [
      c("C1.1", "Logic, sets and proof", ["Velleman, How to Prove It", "Hammack, Book of Proof"], ["C0.2", "C0.4"]),
      c("C1.2", "Calculus I: computation and intuition", ["Strang and Herman, Calculus Volume 1 (OpenStax)", "Strang and Herman, Calculus Volume 2 (OpenStax)", "Strang and Herman, Calculus Volume 3 (OpenStax)"], ["C0.4", "C1.1"]),
      c("C1.3", "Calculus II: calculus with proofs", ["Spivak, Calculus (fourth edition)", "Apostol, Calculus Volume 1 (second edition)", "Apostol, Calculus Volume 2 (second edition)"], ["C1.1", "C1.2"]),
      c("C1.4", "Elementary number theory", ["Burton, Elementary Number Theory (seventh edition)", "Niven, Zuckerman and Montgomery, An Introduction to the Theory of Numbers (fifth edition)", "Hardy and Wright, An Introduction to the Theory of Numbers (fourth edition)"], ["C1.1"]),
      c("C1.5", "Discrete mathematics", ["Rosen, Discrete Mathematics and Its Applications (eighth edition)", "Graham, Knuth and Patashnik, Concrete Mathematics (second edition)", "Lovász, Pelikán and Vesztergombi, Discrete Mathematics: Elementary and Beyond"], ["C1.1", "C1.2", "C1.4"]),
    ],
  },
  {
    code: "P2",
    title: "Undergraduate core",
    summary: "Linear algebra, analysis, algebra, ODEs and probability.",
    courses: [
      c("C2.1", "Linear algebra I", ["Strang, Linear Algebra and Its Applications (fourth edition)", "Lay, Lay and McDonald, Linear Algebra and Its Applications (fifth edition)", "Treil, Linear Algebra Done Wrong"], ["C0.4", "C1.1", "C1.3"]),
      c("C2.2", "Linear algebra II", ["Axler, Linear Algebra Done Right (fourth edition)", "Hoffman and Kunze, Linear Algebra (second edition)", "Halmos, Finite-Dimensional Vector Spaces (second edition)"], ["C2.1"]),
      c("C2.3", "Real analysis I", ["Abbott, Understanding Analysis (second edition)", "Bartle and Sherbert, Introduction to Real Analysis (third edition)", "Spivak, Calculus (fourth edition)"], ["C1.3"]),
      c("C2.4", "Real analysis II: metric spaces and series of functions", ["Rudin, Principles of Mathematical Analysis (third edition)", "Pugh, Real Mathematical Analysis (second edition)", "Apostol, Mathematical Analysis (second edition)"], ["C2.3"]),
      c("C2.5", "Abstract algebra I: groups and rings", ["Dummit and Foote, Abstract Algebra (third edition)", "Artin, Algebra (second edition)", "Herstein, Topics in Algebra (second edition)"], ["C1.4", "C2.1"]),
      c("C2.6", "Multivariable analysis", ["Munkres, Analysis on Manifolds", "Spivak, Calculus on Manifolds", "Hubbard and Hubbard, Vector Calculus, Linear Algebra, and Differential Forms (first edition)"], ["C2.2", "C2.4"]),
      c("C2.7", "Ordinary differential equations", ["Hirsch, Smale and Devaney, Differential Equations, Dynamical Systems, and an Introduction to Chaos (third edition)", "Strogatz, Nonlinear Dynamics and Chaos (second edition)", "Arnold, Ordinary Differential Equations (third edition)"], ["C2.2", "C2.3"]),
      c("C2.8", "Probability", ["Blitzstein and Hwang, Introduction to Probability (first edition)", "Ross, A First Course in Probability (eighth edition)", "Ross and Peköz, A Second Course in Probability (second edition)"], ["C1.3", "C1.5", "C2.1", "C2.3"]),
    ],
  },
  {
    code: "P3",
    title: "Undergraduate advanced",
    summary: "Galois theory, complex analysis, topology, measure, geometry and more.",
    courses: [
      c("C3.1", "Abstract algebra II: fields and Galois theory", ["Dummit and Foote, Abstract Algebra (third edition)", "Morandi, Field and Galois Theory", "Garling, A Course in Galois Theory"], ["C2.2", "C2.4", "C2.5"]),
      c("C3.2", "Complex analysis", ["Stein and Shakarchi, Complex Analysis", "Needham, Visual Complex Analysis", "Bak and Newman, Complex Analysis (third edition)"], ["C1.5", "C2.4", "C2.6", "C2.7", "C3.1"]),
      c("C3.3", "Topology", ["Munkres, Topology (second edition)", "Willard, General Topology", "Armstrong, Basic Topology"], ["C1.5", "C2.4", "C2.5", "C2.6", "C3.2"]),
      c("C3.4", "Measure and integration", [], ["C2.4"]),
      c("C3.5", "Fourier analysis", [], ["C2.4", "C3.2"]),
      c("C3.6", "Differential geometry of curves and surfaces", [], ["C2.6"]),
      c("C3.7", "Number theory", [], ["C1.4", "C3.1"]),
      c("C3.8", "Combinatorics", [], ["C1.5", "C2.2"]),
      c("C3.9", "Partial differential equations", [], ["C2.6", "C2.7"]),
      c("C3.10", "Numerical analysis", [], ["C2.2", "C2.4"]),
      c("C3.11", "Mathematical logic", [], ["C1.1", "C2.5"]),
    ],
  },
  {
    code: "P4",
    title: "Graduate core",
    summary: "Graduate algebra, analysis, topology, geometry and probability.",
    courses: [
      c("C4.1", "Graduate algebra", [], ["C3.1"]),
      c("C4.2", "Commutative algebra", [], ["C4.1"]),
      c("C4.3", "Graduate real analysis", [], ["C3.3", "C3.4"]),
      c("C4.4", "Functional analysis", [], ["C4.3"]),
      c("C4.5", "Graduate complex analysis", [], ["C3.2", "C3.3"]),
      c("C4.6", "Smooth manifolds", [], ["C2.6", "C3.3"]),
      c("C4.7", "Algebraic topology", [], ["C3.3", "C4.1"]),
      c("C4.8", "Probability theory", [], ["C2.8", "C4.3"]),
      c("C4.9", "Representation theory", [], ["C4.1"]),
    ],
  },
  {
    code: "P5",
    title: "Graduate specialisation",
    summary: "Two or three tracks, chosen at the end of P4.",
    courses: [
      c("C5.1", "Algebraic geometry", [], ["C4.2"]),
      c("C5.2", "Algebraic number theory", [], ["C3.7", "C4.2"]),
      c("C5.3", "Analytic number theory", [], ["C3.7", "C4.5"]),
      c("C5.4", "Lie groups and Lie algebras", [], ["C4.6", "C4.9"]),
      c("C5.5", "Riemannian geometry", [], ["C4.6"]),
      c("C5.6", "Differential topology and characteristic classes", [], ["C4.6", "C4.7"]),
      c("C5.7", "Harmonic analysis", [], ["C4.4"]),
      c("C5.8", "PDE theory", [], ["C3.9", "C4.4"]),
      c("C5.9", "Stochastic analysis", [], ["C4.8"]),
      c("C5.10", "Homological algebra and category theory", [], ["C4.1", "C4.7"]),
      c("C5.11", "Set theory", [], ["C3.11"]),
    ],
  },
];

export const allCourses: Course[] = programmes.flatMap((p) => p.courses);

export function findCourse(code: string): Course | undefined {
  return allCourses.find((course) => course.code === code);
}

export function usedBy(code: string): Course[] {
  return allCourses.filter((course) => course.needs.includes(code));
}
