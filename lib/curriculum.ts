// The Axiom curriculum, as set out in "Axiom: plan for a personal mathematics university".
// P0 is written by Claude without textbooks. Every later course names exactly three
// textbooks; the first is the anchor that lessons follow section by section.

export type Course = {
  code: string;
  title: string;
  textbooks: [string, string, string] | null;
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
  textbooks: [string, string, string] | null,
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
      c("C0.3", "Euclidean geometry", null, ["C0.1"]),
      c("C0.4", "Functions, trigonometry and pre-calculus", null, ["C0.2", "C0.3"]),
    ],
  },
  {
    code: "P1",
    title: "Bridge to proof",
    summary: "Logic, proof, calculus, number theory and discrete mathematics.",
    courses: [
      c("C1.1", "Logic, sets and proof", ["Velleman, How to Prove It", "Hammack, Book of Proof", "Chartrand, Polimeni and Zhang, Mathematical Proofs"], ["C0.2"]),
      c("C1.2", "Calculus I: computation and intuition", ["Stewart, Calculus: Early Transcendentals", "Thompson, Calculus Made Easy", "Strang, Calculus"], ["C0.4"]),
      c("C1.3", "Calculus II: calculus with proofs", ["Spivak, Calculus", "Apostol, Calculus, Volume 1", "Courant and John, Introduction to Calculus and Analysis, Volume I"], ["C1.1", "C1.2"]),
      c("C1.4", "Elementary number theory", ["Niven, Zuckerman and Montgomery, An Introduction to the Theory of Numbers", "Burton, Elementary Number Theory", "Hardy and Wright, An Introduction to the Theory of Numbers"], ["C1.1"]),
      c("C1.5", "Discrete mathematics", ["Lovász, Pelikán and Vesztergombi, Discrete Mathematics: Elementary and Beyond", "Rosen, Discrete Mathematics and Its Applications", "Graham, Knuth and Patashnik, Concrete Mathematics"], ["C1.1"]),
    ],
  },
  {
    code: "P2",
    title: "Undergraduate core",
    summary: "Linear algebra, analysis, algebra, ODEs and probability.",
    courses: [
      c("C2.1", "Linear algebra I", ["Strang, Introduction to Linear Algebra", "Treil, Linear Algebra Done Wrong", "Lay, Linear Algebra and Its Applications"], ["C1.1", "C0.4"]),
      c("C2.2", "Linear algebra II", ["Axler, Linear Algebra Done Right", "Hoffman and Kunze, Linear Algebra", "Halmos, Finite-Dimensional Vector Spaces"], ["C2.1"]),
      c("C2.3", "Real analysis I", ["Abbott, Understanding Analysis", "Spivak, Calculus", "Bartle and Sherbert, Introduction to Real Analysis"], ["C1.3"]),
      c("C2.4", "Real analysis II: metric spaces and series of functions", ["Rudin, Principles of Mathematical Analysis", "Pugh, Real Mathematical Analysis", "Apostol, Mathematical Analysis"], ["C2.3"]),
      c("C2.5", "Abstract algebra I: groups and rings", ["Dummit and Foote, Abstract Algebra (Parts I and II)", "Artin, Algebra", "Herstein, Topics in Algebra"], ["C1.4", "C2.1"]),
      c("C2.6", "Multivariable analysis", ["Munkres, Analysis on Manifolds", "Spivak, Calculus on Manifolds", "Hubbard and Hubbard, Vector Calculus, Linear Algebra, and Differential Forms"], ["C2.2", "C2.4"]),
      c("C2.7", "Ordinary differential equations", ["Hirsch, Smale and Devaney, Differential Equations, Dynamical Systems, and an Introduction to Chaos", "Arnold, Ordinary Differential Equations", "Strogatz, Nonlinear Dynamics and Chaos"], ["C2.2", "C2.3"]),
      c("C2.8", "Probability", ["Blitzstein and Hwang, Introduction to Probability", "Grimmett and Welsh, Probability: An Introduction", "Ross, A First Course in Probability"], ["C1.3", "C1.5"]),
    ],
  },
  {
    code: "P3",
    title: "Undergraduate advanced",
    summary: "Galois theory, complex analysis, topology, measure, geometry and more.",
    courses: [
      c("C3.1", "Abstract algebra II: fields and Galois theory", ["Dummit and Foote, Abstract Algebra (Parts III and IV)", "Stewart, Galois Theory", "Cox, Galois Theory"], ["C2.5"]),
      c("C3.2", "Complex analysis", ["Stein and Shakarchi, Complex Analysis", "Needham, Visual Complex Analysis (text only)", "Bak and Newman, Complex Analysis"], ["C2.4", "C2.6"]),
      c("C3.3", "Point-set topology", ["Munkres, Topology (Part I)", "Willard, General Topology", "Armstrong, Basic Topology"], ["C2.4"]),
      c("C3.4", "Measure and integration", ["Axler, Measure, Integration and Real Analysis", "Stein and Shakarchi, Real Analysis", "Bartle, The Elements of Integration and Lebesgue Measure"], ["C2.4"]),
      c("C3.5", "Fourier analysis", ["Stein and Shakarchi, Fourier Analysis: An Introduction", "Körner, Fourier Analysis", "Dym and McKean, Fourier Series and Integrals"], ["C2.4", "C3.2"]),
      c("C3.6", "Differential geometry of curves and surfaces", ["do Carmo, Differential Geometry of Curves and Surfaces", "Pressley, Elementary Differential Geometry", "O'Neill, Elementary Differential Geometry"], ["C2.6"]),
      c("C3.7", "Number theory", ["Ireland and Rosen, A Classical Introduction to Modern Number Theory", "Niven, Zuckerman and Montgomery, An Introduction to the Theory of Numbers", "Serre, A Course in Arithmetic"], ["C1.4", "C3.1"]),
      c("C3.8", "Combinatorics", ["van Lint and Wilson, A Course in Combinatorics", "Wilf, generatingfunctionology", "Bóna, A Walk Through Combinatorics"], ["C1.5", "C2.2"]),
      c("C3.9", "Partial differential equations", ["Strauss, Partial Differential Equations: An Introduction", "Olver, Introduction to Partial Differential Equations", "Evans, Partial Differential Equations (early chapters)"], ["C2.6", "C2.7"]),
      c("C3.10", "Numerical analysis", ["Süli and Mayers, An Introduction to Numerical Analysis", "Trefethen and Bau, Numerical Linear Algebra", "Burden and Faires, Numerical Analysis"], ["C2.2", "C2.4"]),
      c("C3.11", "Mathematical logic", ["Enderton, A Mathematical Introduction to Logic", "Mendelson, Introduction to Mathematical Logic", "Ebbinghaus, Flum and Thomas, Mathematical Logic"], ["C1.1", "C2.5"]),
    ],
  },
  {
    code: "P4",
    title: "Graduate core",
    summary: "Graduate algebra, analysis, topology, geometry and probability.",
    courses: [
      c("C4.1", "Graduate algebra", ["Aluffi, Algebra: Chapter 0", "Lang, Algebra", "Hungerford, Algebra"], ["C3.1"]),
      c("C4.2", "Commutative algebra", ["Atiyah and Macdonald, Introduction to Commutative Algebra", "Eisenbud, Commutative Algebra with a View Toward Algebraic Geometry", "Matsumura, Commutative Ring Theory"], ["C4.1"]),
      c("C4.3", "Graduate real analysis", ["Folland, Real Analysis: Modern Techniques and Their Applications", "Royden and Fitzpatrick, Real Analysis", "Rudin, Real and Complex Analysis"], ["C3.3", "C3.4"]),
      c("C4.4", "Functional analysis", ["Brezis, Functional Analysis, Sobolev Spaces and Partial Differential Equations", "Conway, A Course in Functional Analysis", "Rudin, Functional Analysis"], ["C4.3"]),
      c("C4.5", "Graduate complex analysis", ["Ahlfors, Complex Analysis", "Conway, Functions of One Complex Variable I", "Lang, Complex Analysis"], ["C3.2", "C3.3"]),
      c("C4.6", "Smooth manifolds", ["Lee, Introduction to Smooth Manifolds", "Guillemin and Pollack, Differential Topology", "Tu, An Introduction to Manifolds"], ["C2.6", "C3.3"]),
      c("C4.7", "Algebraic topology", ["Hatcher, Algebraic Topology", "Bredon, Topology and Geometry", "Munkres, Elements of Algebraic Topology"], ["C3.3", "C4.1"]),
      c("C4.8", "Probability theory", ["Durrett, Probability: Theory and Examples", "Williams, Probability with Martingales", "Billingsley, Probability and Measure"], ["C2.8", "C4.3"]),
      c("C4.9", "Representation theory", ["Fulton and Harris, Representation Theory: A First Course", "Serre, Linear Representations of Finite Groups", "Etingof and others, Introduction to Representation Theory"], ["C4.1"]),
    ],
  },
  {
    code: "P5",
    title: "Graduate specialisation",
    summary: "Two or three tracks, chosen at the end of P4.",
    courses: [
      c("C5.1", "Algebraic geometry", ["Hartshorne, Algebraic Geometry", "Vakil, The Rising Sea", "Shafarevich, Basic Algebraic Geometry"], ["C4.2"]),
      c("C5.2", "Algebraic number theory", ["Neukirch, Algebraic Number Theory", "Marcus, Number Fields", "Cassels and Fröhlich (eds.), Algebraic Number Theory"], ["C3.7", "C4.2"]),
      c("C5.3", "Analytic number theory", ["Davenport, Multiplicative Number Theory", "Apostol, Introduction to Analytic Number Theory", "Iwaniec and Kowalski, Analytic Number Theory"], ["C3.7", "C4.5"]),
      c("C5.4", "Lie groups and Lie algebras", ["Hall, Lie Groups, Lie Algebras, and Representations", "Humphreys, Introduction to Lie Algebras and Representation Theory", "Bump, Lie Groups"], ["C4.6", "C4.9"]),
      c("C5.5", "Riemannian geometry", ["Lee, Introduction to Riemannian Manifolds", "do Carmo, Riemannian Geometry", "Petersen, Riemannian Geometry"], ["C4.6"]),
      c("C5.6", "Differential topology and characteristic classes", ["Bott and Tu, Differential Forms in Algebraic Topology", "Milnor and Stasheff, Characteristic Classes", "Milnor, Topology from the Differentiable Viewpoint"], ["C4.6", "C4.7"]),
      c("C5.7", "Harmonic analysis", ["Grafakos, Classical Fourier Analysis", "Katznelson, An Introduction to Harmonic Analysis", "Stein, Harmonic Analysis"], ["C4.4"]),
      c("C5.8", "PDE theory", ["Evans, Partial Differential Equations", "Gilbarg and Trudinger, Elliptic Partial Differential Equations of Second Order", "Taylor, Partial Differential Equations I"], ["C3.9", "C4.4"]),
      c("C5.9", "Stochastic analysis", ["Le Gall, Brownian Motion, Martingales, and Stochastic Calculus", "Karatzas and Shreve, Brownian Motion and Stochastic Calculus", "Revuz and Yor, Continuous Martingales and Brownian Motion"], ["C4.8"]),
      c("C5.10", "Homological algebra and category theory", ["Weibel, An Introduction to Homological Algebra", "Riehl, Category Theory in Context", "Mac Lane, Categories for the Working Mathematician"], ["C4.1", "C4.7"]),
      c("C5.11", "Set theory", ["Kunen, Set Theory", "Jech, Set Theory", "Moschovakis, Notes on Set Theory"], ["C3.11"]),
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
