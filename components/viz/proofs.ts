/** Data for the givens-and-goal planner: each problem is a small map of states, joined by strategies. */

export type Step = {
  givens: string[];
  goal: string;
  /** The proof as written so far. Leading spaces indent; a line in [brackets] is a gap still to fill. */
  proof: string[];
  note?: string;
  options?: { label: string; to: string }[];
  done?: boolean;
};

export type Problem = { name: string; theorem: string; start: string; steps: Record<string, Step> };

export const PROBLEM_SETS: Record<string, Problem[]> = {
  conditionals: [
    {
      name: "a² < b²",
      theorem: "Suppose a and b are real numbers. If 0 < a < b then a² < b².",
      start: "s",
      steps: {
        s: {
          givens: ["a and b are real numbers"],
          goal: "(0 < a < b) → (a² < b²)",
          proof: ["[Proof of (0 < a < b) → (a² < b²)]"],
          note: "The goal is a conditional, so there are two strategies to choose from.",
          options: [
            { label: "Assume 0 < a < b, prove a² < b²", to: "d" },
            { label: "Assume a² ≥ b², prove ¬(0 < a < b)", to: "c" },
          ],
        },
        d: {
          givens: ["a and b are real numbers", "0 < a < b"],
          goal: "a² < b²",
          proof: ["Suppose 0 < a < b.", "  [Proof of a² < b²]", "Therefore if 0 < a < b then a² < b²."],
          note: "The goal has no connectives left. Compare a < b with a² < b²: multiplying by a or by b, both positive, might help.",
          options: [{ label: "Multiply a < b by a, and by b", to: "d2" }],
        },
        d2: {
          givens: ["a and b are real numbers", "0 < a < b", "a² < ab", "ab < b²"],
          goal: "a² < b²",
          proof: [
            "Suppose 0 < a < b.",
            "  Multiplying a < b by the positive number a gives a² < ab, and multiplying by b gives ab < b².",
            "  Therefore a² < ab < b², so a² < b².",
            "Therefore if 0 < a < b then a² < b².",
          ],
          note: "a² < ab < b² gives the goal. No gaps remain: the proof is complete.",
          done: true,
        },
        c: {
          givens: ["a and b are real numbers", "a² ≥ b²"],
          goal: "¬(0 < a < b)",
          proof: ["Suppose a² ≥ b².", "  [Proof of ¬(0 < a < b)]", "Therefore if 0 < a < b then a² < b²."],
          note: "A legal move, but the new goal is a negation we have no good way to attack yet. Go back and try the other strategy.",
        },
      },
    },
    {
      name: "c ≤ 0",
      theorem: "Suppose a, b and c are real numbers and a > b. If ac ≤ bc then c ≤ 0.",
      start: "s",
      steps: {
        s: {
          givens: ["a, b and c are real numbers", "a > b"],
          goal: "(ac ≤ bc) → (c ≤ 0)",
          proof: ["[Proof of (ac ≤ bc) → (c ≤ 0)]"],
          note: "A conditional goal again. Both strategies work here; try each.",
          options: [
            { label: "Assume ac ≤ bc, prove c ≤ 0", to: "d" },
            { label: "Assume c > 0, prove ac > bc", to: "c" },
          ],
        },
        d: {
          givens: ["a, b and c are real numbers", "a > b", "ac ≤ bc"],
          goal: "c ≤ 0",
          proof: ["Suppose ac ≤ bc.", "  [Proof of c ≤ 0]", "Therefore if ac ≤ bc then c ≤ 0."],
          note: "ac ≤ bc says (a − b)c ≤ 0, and a − b > 0.",
          options: [{ label: "Divide (a − b)c ≤ 0 by a − b", to: "d2" }],
        },
        d2: {
          givens: ["a, b and c are real numbers", "a > b", "ac ≤ bc", "(a − b)c ≤ 0", "a − b > 0"],
          goal: "c ≤ 0",
          proof: [
            "Suppose ac ≤ bc.",
            "  Then (a − b)c ≤ 0. Since a > b, a − b is positive, and dividing by it gives c ≤ 0.",
            "Therefore if ac ≤ bc then c ≤ 0.",
          ],
          note: "Complete. This route works too; Velleman's proof uses the contrapositive, which is one step shorter.",
          done: true,
        },
        c: {
          givens: ["a, b and c are real numbers", "a > b", "c > 0"],
          goal: "ac > bc",
          proof: ["Suppose c > 0.", "  [Proof of ac > bc]", "Therefore if ac ≤ bc then c ≤ 0."],
          note: "The negation of c ≤ 0 is c > 0, and of ac ≤ bc is ac > bc. Now the goal is one multiplication away.",
          options: [{ label: "Multiply a > b by c", to: "c2" }],
        },
        c2: {
          givens: ["a, b and c are real numbers", "a > b", "c > 0", "ac > bc"],
          goal: "ac > bc",
          proof: [
            "We prove the contrapositive. Suppose c > 0.",
            "  Multiplying a > b by the positive number c gives ac > bc.",
            "Therefore if ac ≤ bc then c ≤ 0.",
          ],
          note: "Complete.",
          done: true,
        },
      },
    },
    {
      name: "n² even",
      theorem: "Suppose n is an integer. If n² is even, then n is even.",
      start: "s",
      steps: {
        s: {
          givens: ["n is an integer"],
          goal: "n² is even → n is even",
          proof: ["[Proof of: if n² is even then n is even]"],
          note: "A conditional goal. Which strategy will make the problem easier?",
          options: [
            { label: "Assume n² is even, prove n is even", to: "d" },
            { label: "Assume n is odd, prove n² is odd", to: "c" },
          ],
        },
        d: {
          givens: ["n is an integer", "n² = 2a for some integer a"],
          goal: "n = 2b for some integer b",
          proof: ["Suppose n² is even, so n² = 2a for some integer a.", "  [Proof that n is even]", "Therefore if n² is even then n is even."],
          note: "Stuck: from n² = 2a we only get n = ±√(2a), and nothing tells us that is twice an integer. Go back.",
        },
        c: {
          givens: ["n is an integer", "n = 2a + 1 for some integer a"],
          goal: "n² = 2b + 1 for some integer b",
          proof: [
            "We prove the contrapositive. Suppose n is not even, that is, n is odd: n = 2a + 1 for some integer a.",
            "  [Proof that n² is odd]",
            "Therefore if n² is even then n is even.",
          ],
          note: "Not even means odd, because every integer is one or the other. Now we know what n is, and can square it.",
          options: [{ label: "Square n = 2a + 1", to: "c2" }],
        },
        c2: {
          givens: ["n is an integer", "n = 2a + 1", "n² = 4a² + 4a + 1 = 2(2a² + 2a) + 1"],
          goal: "n² = 2b + 1 for some integer b",
          proof: [
            "We prove the contrapositive. Suppose n is odd, so n = 2a + 1 for some integer a.",
            "  Then n² = 4a² + 4a + 1 = 2(2a² + 2a) + 1, and 2a² + 2a is an integer, so n² is odd.",
            "Therefore if n² is even then n is even.",
          ],
          note: "Complete, with b = 2a² + 2a.",
          done: true,
        },
      },
    },
  ],
  negations: [
    {
      name: "x ≠ 3",
      theorem: "If x² + y = 13 and y ≠ 4 then x ≠ 3.",
      start: "s",
      steps: {
        s: {
          givens: [],
          goal: "(x² + y = 13 ∧ y ≠ 4) → x ≠ 3",
          proof: ["[Proof of the conditional]"],
          options: [{ label: "Assume x² + y = 13 and y ≠ 4", to: "a" }],
        },
        a: {
          givens: ["x² + y = 13", "y ≠ 4"],
          goal: "x ≠ 3",
          proof: [
            "Suppose x² + y = 13 and y ≠ 4.",
            "  [Proof of x ≠ 3]",
            "Thus, if x² + y = 13 and y ≠ 4 then x ≠ 3.",
          ],
          note: "The goal is a negation, ¬(x = 3), with no connective inside to re-express. That leaves proof by contradiction.",
          options: [{ label: "Assume x = 3, aim for a contradiction", to: "b" }],
        },
        b: {
          givens: ["x² + y = 13", "y ≠ 4", "x = 3"],
          goal: "a contradiction",
          proof: [
            "Suppose x² + y = 13 and y ≠ 4.",
            "  Suppose x = 3.",
            "    [Proof of a contradiction]",
            "  Therefore x ≠ 3.",
            "Thus, if x² + y = 13 and y ≠ 4 then x ≠ 3.",
          ],
          note: "One given is ¬P with P: y = 4. Proving y = 4 would contradict it.",
          options: [{ label: "Substitute x = 3 into x² + y = 13", to: "c" }],
        },
        c: {
          givens: ["x² + y = 13", "y ≠ 4", "x = 3", "9 + y = 13, so y = 4"],
          goal: "a contradiction",
          proof: [
            "Suppose x² + y = 13 and y ≠ 4.",
            "  Suppose x = 3. Substituting into x² + y = 13 gives 9 + y = 13, so y = 4.",
            "  But this contradicts y ≠ 4. Therefore x ≠ 3.",
            "Thus, if x² + y = 13 and y ≠ 4 then x ≠ 3.",
          ],
          note: "Complete.",
          done: true,
        },
      },
    },
    {
      name: "x ∈ B",
      theorem: "Suppose A \\ B ⊆ C. If x ∈ A \\ C then x ∈ B.",
      start: "s",
      steps: {
        s: {
          givens: ["A \\ B ⊆ C"],
          goal: "x ∈ A \\ C → x ∈ B",
          proof: ["[Proof of x ∈ A \\ C → x ∈ B]"],
          options: [{ label: "Assume x ∈ A \\ C, prove x ∈ B", to: "a" }],
        },
        a: {
          givens: ["A \\ B ⊆ C", "x ∈ A \\ C"],
          goal: "x ∈ B",
          proof: ["Suppose x ∈ A \\ C.", "  [Proof of x ∈ B]", "Thus, if x ∈ A \\ C then x ∈ B."],
          note: "The goal x ∈ B has no logical form to work with. When stuck, try contradiction.",
          options: [{ label: "Assume x ∉ B, aim for a contradiction", to: "b" }],
        },
        b: {
          givens: ["A \\ B ⊆ C", "x ∈ A \\ C", "x ∉ B"],
          goal: "a contradiction",
          proof: [
            "Suppose x ∈ A \\ C.",
            "  Suppose x ∉ B.",
            "    [Proof of a contradiction]",
            "  Therefore x ∈ B.",
            "Thus, if x ∈ A \\ C then x ∈ B.",
          ],
          note: "Write out the definition of the second given: it hides another negation.",
          options: [{ label: "Write out x ∈ A \\ C", to: "c" }],
        },
        c: {
          givens: ["A \\ B ⊆ C", "x ∈ A", "x ∉ C", "x ∉ B"],
          goal: "a contradiction",
          proof: [
            "Suppose x ∈ A \\ C. This means x ∈ A and x ∉ C.",
            "  Suppose x ∉ B.",
            "    [Proof of a contradiction]",
            "  Therefore x ∈ B.",
            "Thus, if x ∈ A \\ C then x ∈ B.",
          ],
          note: "Now x ∉ C is a given of the form ¬P. Make P, x ∈ C, the goal.",
          options: [{ label: "Aim to prove x ∈ C", to: "d" }],
        },
        d: {
          givens: ["A \\ B ⊆ C", "x ∈ A", "x ∉ C", "x ∉ B"],
          goal: "x ∈ C",
          proof: [
            "Suppose x ∈ A \\ C. This means x ∈ A and x ∉ C.",
            "  Suppose x ∉ B.",
            "    [Proof of x ∈ C]",
            "    This contradicts x ∉ C.",
            "  Therefore x ∈ B.",
            "Thus, if x ∈ A \\ C then x ∈ B.",
          ],
          note: "x ∈ A and x ∉ B: that is membership of A \\ B.",
          options: [{ label: "Use x ∈ A \\ B and A \\ B ⊆ C", to: "e" }],
        },
        e: {
          givens: ["A \\ B ⊆ C", "x ∈ A", "x ∉ C", "x ∉ B", "x ∈ C"],
          goal: "x ∈ C",
          proof: [
            "Suppose x ∈ A \\ C. This means x ∈ A and x ∉ C.",
            "  Suppose x ∉ B. Then x ∈ A \\ B, so since A \\ B ⊆ C, x ∈ C.",
            "  But this contradicts x ∉ C. Therefore x ∈ B.",
            "Thus, if x ∈ A \\ C then x ∈ B.",
          ],
          note: "Complete.",
          done: true,
        },
      },
    },
    {
      name: "a ∈ C",
      theorem: "Suppose A ⊆ B, a ∈ A and a ∉ B \\ C. Then a ∈ C.",
      start: "s",
      steps: {
        s: {
          givens: ["A ⊆ B", "a ∈ A", "a ∉ B \\ C"],
          goal: "a ∈ C",
          proof: ["[Proof of a ∈ C]"],
          note: "The third given is negative. Re-express it positively, in a form that mentions the goal.",
          options: [{ label: "Re-express a ∉ B \\ C", to: "a" }],
        },
        a: {
          givens: ["A ⊆ B", "a ∈ A", "a ∈ B → a ∈ C"],
          goal: "a ∈ C",
          proof: ["[Proof of a ∈ C]"],
          note: "¬(a ∈ B ∧ a ∉ C) is a ∉ B ∨ a ∈ C, which is a ∈ B → a ∈ C. By modus ponens, a ∈ B would give the goal.",
          options: [{ label: "Work backwards: aim for a ∈ B", to: "b" }],
        },
        b: {
          givens: ["A ⊆ B", "a ∈ A", "a ∈ B → a ∈ C"],
          goal: "a ∈ B",
          proof: ["[Proof of a ∈ B]", "Since a ∉ B \\ C, it follows that a ∈ C."],
          options: [{ label: "Use a ∈ A and A ⊆ B", to: "c" }],
        },
        c: {
          givens: ["A ⊆ B", "a ∈ A", "a ∈ B → a ∈ C", "a ∈ B"],
          goal: "a ∈ B",
          proof: ["Since a ∈ A and A ⊆ B, a ∈ B.", "But a ∉ B \\ C, so it follows that a ∈ C."],
          note: "Complete.",
          done: true,
        },
      },
    },
  ],
  quantifiers: [
    {
      name: "y(y + 1) = x",
      theorem: "For every real number x, if x > 0 then there is a real number y such that y(y + 1) = x.",
      start: "s",
      steps: {
        s: {
          givens: [],
          goal: "∀x(x > 0 → ∃y[y(y + 1) = x])",
          proof: ["[Proof of ∀x(x > 0 → ∃y[y(y + 1) = x])]"],
          note: "The goal starts with ∀x: introduce an arbitrary x.",
          options: [{ label: "Let x be arbitrary; suppose x > 0", to: "a" }],
        },
        a: {
          givens: ["x > 0"],
          goal: "∃y[y(y + 1) = x]",
          proof: [
            "Let x be an arbitrary real number, and suppose x > 0.",
            "  [Proof of ∃y[y(y + 1) = x]]",
            "Since x was arbitrary, the theorem holds for every x.",
          ],
          note: "An ∃ goal: we must choose a y. Scratch work: y² + y − x = 0, so y = (−1 ± √(1 + 4x))/2. Either root will do. This search is not part of the proof.",
          options: [{ label: "Let y = (−1 + √(1 + 4x))/2", to: "b" }],
        },
        b: {
          givens: ["x > 0", "y = (−1 + √(1 + 4x))/2"],
          goal: "y(y + 1) = x",
          proof: [
            "Let x be an arbitrary real number, and suppose x > 0.",
            "  Let y = (−1 + √(1 + 4x))/2, which is defined since x > 0.",
            "  [Proof of y(y + 1) = x]",
            "Since x was arbitrary, the theorem holds for every x.",
          ],
          note: "Now just compute.",
          options: [{ label: "Substitute and simplify", to: "c" }],
        },
        c: {
          givens: ["x > 0", "y = (−1 + √(1 + 4x))/2"],
          goal: "y(y + 1) = x",
          proof: [
            "Let x be an arbitrary real number, and suppose x > 0.",
            "  Let y = (−1 + √(1 + 4x))/2, which is defined since x > 0.",
            "  Then y(y + 1) = ((√(1 + 4x) − 1)/2)·((√(1 + 4x) + 1)/2) = (1 + 4x − 1)/4 = x.",
            "Since x was arbitrary, the theorem holds for every x.",
          ],
          note: "Complete.",
          done: true,
        },
      },
    },
    {
      name: "⋂F ⊆ ⋃G",
      theorem: "Suppose F and G are families of sets and F ∩ G ≠ ∅. Then ⋂F ⊆ ⋃G.",
      start: "s",
      steps: {
        s: {
          givens: ["F ∩ G ≠ ∅"],
          goal: "⋂F ⊆ ⋃G",
          proof: ["[Proof of ⋂F ⊆ ⋃G]"],
          note: "⊆ means ∀x(x ∈ ⋂F → x ∈ ⋃G).",
          options: [{ label: "Let x be arbitrary; suppose x ∈ ⋂F", to: "a" }],
        },
        a: {
          givens: ["∃A(A ∈ F ∩ G)", "∀A ∈ F(x ∈ A)"],
          goal: "∃A ∈ G(x ∈ A)",
          proof: ["Suppose x ∈ ⋂F.", "  [Proof of x ∈ ⋃G]"],
          note: "The goal asks us to find a set in G containing x, and nothing in the goal says which. The first given starts with ∃: use it at once.",
          options: [{ label: "Name it: let A₀ ∈ F ∩ G", to: "b" }],
        },
        b: {
          givens: ["A₀ ∈ F", "A₀ ∈ G", "∀A ∈ F(x ∈ A)"],
          goal: "∃A ∈ G(x ∈ A)",
          proof: ["Suppose x ∈ ⋂F. Since F ∩ G ≠ ∅, we can let A₀ be an element of F ∩ G.", "  [Proof of x ∈ ⋃G]"],
          note: "An element of F has appeared, so we can plug it into the ∀ given.",
          options: [{ label: "Plug A₀ into ∀A ∈ F(x ∈ A)", to: "c" }],
        },
        c: {
          givens: ["A₀ ∈ F", "A₀ ∈ G", "∀A ∈ F(x ∈ A)", "x ∈ A₀"],
          goal: "∃A ∈ G(x ∈ A)",
          proof: [
            "Suppose x ∈ ⋂F. Since F ∩ G ≠ ∅, we can let A₀ be an element of F ∩ G.",
            "  Since x ∈ ⋂F and A₀ ∈ F, x ∈ A₀. But also A₀ ∈ G, so x ∈ ⋃G.",
          ],
          note: "A₀ is the set the goal asked for. Complete.",
          done: true,
        },
      },
    },
    {
      name: "F ⊆ P(B)",
      theorem: "Suppose B is a set and F is a family of sets. If ⋃F ⊆ B then F ⊆ P(B).",
      start: "s",
      steps: {
        s: {
          givens: [],
          goal: "⋃F ⊆ B → F ⊆ P(B)",
          proof: ["[Proof]"],
          options: [{ label: "Suppose ⋃F ⊆ B", to: "a" }],
        },
        a: {
          givens: ["⋃F ⊆ B"],
          goal: "F ⊆ P(B)",
          proof: ["Suppose ⋃F ⊆ B.", "  [Proof of F ⊆ P(B)]"],
          options: [{ label: "Let x be an arbitrary element of F", to: "b" }],
        },
        b: {
          givens: ["⋃F ⊆ B", "x ∈ F"],
          goal: "x ∈ P(B), that is, x ⊆ B",
          proof: ["Suppose ⋃F ⊆ B. Let x be an arbitrary element of F.", "  [Proof of x ⊆ B]", "Since x was arbitrary, F ⊆ P(B)."],
          note: "x ⊆ B is another ∀: a second arbitrary object.",
          options: [{ label: "Let y be an arbitrary element of x", to: "c" }],
        },
        c: {
          givens: ["⋃F ⊆ B", "x ∈ F", "y ∈ x"],
          goal: "y ∈ B",
          proof: [
            "Suppose ⋃F ⊆ B. Let x be an arbitrary element of F.",
            "  Let y be an arbitrary element of x.",
            "    [Proof of y ∈ B]",
            "  Since y was arbitrary, x ⊆ B, so x ∈ P(B).",
            "Since x was arbitrary, F ⊆ P(B).",
          ],
          note: "Only the first given mentions B. It would give y ∈ B if we knew y ∈ ⋃F. Work backwards.",
          options: [{ label: "Aim for y ∈ ⋃F instead", to: "d" }],
        },
        d: {
          givens: ["⋃F ⊆ B", "x ∈ F", "y ∈ x"],
          goal: "y ∈ ⋃F, that is, ∃A ∈ F(y ∈ A)",
          proof: [
            "Suppose ⋃F ⊆ B. Let x be an arbitrary element of F.",
            "  Let y be an arbitrary element of x.",
            "    [Proof of y ∈ ⋃F]",
            "    Since ⋃F ⊆ B, y ∈ B.",
            "  Since y was arbitrary, x ⊆ B, so x ∈ P(B).",
            "Since x was arbitrary, F ⊆ P(B).",
          ],
          note: "We need a set in F containing y. The givens have one.",
          options: [{ label: "Use A = x", to: "e" }],
        },
        e: {
          givens: ["⋃F ⊆ B", "x ∈ F", "y ∈ x", "y ∈ ⋃F", "y ∈ B"],
          goal: "y ∈ B",
          proof: [
            "Suppose ⋃F ⊆ B. Let x be an arbitrary element of F.",
            "  Let y be an arbitrary element of x. Since y ∈ x and x ∈ F, y ∈ ⋃F.",
            "    But then since ⋃F ⊆ B, y ∈ B.",
            "  Since y was arbitrary, x ⊆ B, so x ∈ P(B).",
            "Since x was arbitrary, F ⊆ P(B).",
          ],
          note: "Complete: five lines, two arbitrary objects, one existential choice and one step backwards.",
          done: true,
        },
      },
    },
  ],
  iff: [
    {
      name: "x even iff x² even",
      theorem: "Suppose x is an integer. Then x is even iff x² is even.",
      start: "s",
      steps: {
        s: {
          givens: ["x ∈ ℤ"],
          goal: "x is even ↔ x² is even",
          proof: ["[Proof of the biconditional]"],
          note: "A biconditional is two conditionals. Prove each separately.",
          options: [{ label: "Split into (→) and (←)", to: "a" }],
        },
        a: {
          givens: ["x ∈ ℤ"],
          goal: "(→) x even → x² even;  (←) x² even → x even",
          proof: ["(→) [Proof that if x is even then x² is even]", "(←) [Proof that if x² is even then x is even]"],
          options: [{ label: "(→) Suppose x is even: x = 2k", to: "b" }],
        },
        b: {
          givens: ["x ∈ ℤ", "k ∈ ℤ", "x = 2k"],
          goal: "(→) ∃j ∈ ℤ(x² = 2j)",
          proof: [
            "(→) Suppose x is even. Then x = 2k for some integer k.",
            "  [Proof that x² is even]",
            "(←) [Proof that if x² is even then x is even]",
          ],
          note: "k is taken, so the goal's bound variable gets a new letter, j. And x² = 4k² = 2(2k²).",
          options: [{ label: "Let j = 2k²", to: "c" }],
        },
        c: {
          givens: ["x ∈ ℤ"],
          goal: "(←) x² even → x even",
          proof: [
            "(→) Suppose x is even. Then x = 2k for some integer k. So x² = 4k² = 2(2k²), and 2k² is an integer, so x² is even.",
            "(←) [Proof that if x² is even then x is even]",
          ],
          note: "First direction done. For the second, the contrapositive works better: not even means odd.",
          options: [{ label: "(←) Suppose x is odd: x = 2k + 1", to: "d" }],
        },
        d: {
          givens: ["x ∈ ℤ", "k ∈ ℤ", "x = 2k + 1"],
          goal: "(←) ∃j ∈ ℤ(x² = 2j + 1)",
          proof: [
            "(→) Suppose x is even. Then x = 2k for some integer k. So x² = 4k² = 2(2k²), and 2k² is an integer, so x² is even.",
            "(←) Suppose x is odd. Then x = 2k + 1 for some integer k.",
            "  [Proof that x² is odd]",
            "  Thus, if x² is even then x is even.",
          ],
          options: [{ label: "Let j = 2k² + 2k", to: "e" }],
        },
        e: {
          givens: ["x ∈ ℤ", "k ∈ ℤ", "x = 2k + 1"],
          goal: "(←) ∃j ∈ ℤ(x² = 2j + 1)",
          proof: [
            "(→) Suppose x is even. Then x = 2k for some integer k. So x² = 4k² = 2(2k²), and 2k² is an integer, so x² is even.",
            "(←) Suppose x is odd. Then x = 2k + 1 for some integer k. So x² = 4k² + 4k + 1 = 2(2k² + 2k) + 1, and 2k² + 2k is an integer, so x² is odd.",
            "  Thus, if x² is even then x is even.",
          ],
          note: "Both directions done: complete.",
          done: true,
        },
      },
    },
    {
      name: "A ∩ (B \\ C)",
      theorem: "Suppose A, B and C are sets. Then A ∩ (B \\ C) = (A ∩ B) \\ C.",
      start: "s",
      steps: {
        s: {
          givens: [],
          goal: "A ∩ (B \\ C) = (A ∩ B) \\ C",
          proof: ["[Proof of the equation]"],
          note: "Equal sets have the same elements: ∀x(x ∈ A ∩ (B \\ C) ↔ x ∈ (A ∩ B) \\ C).",
          options: [{ label: "Let x be arbitrary", to: "a" }],
        },
        a: {
          givens: [],
          goal: "x ∈ A ∩ (B \\ C) ↔ x ∈ (A ∩ B) \\ C",
          proof: ["Let x be arbitrary.", "  [Proof of the biconditional]", "Thus A ∩ (B \\ C) = (A ∩ B) \\ C."],
          note: "In scratch work, unfold each side by its definitions and compare.",
          options: [{ label: "Unfold both sides", to: "b" }],
        },
        b: {
          givens: [
            "x ∈ A ∩ (B \\ C) iff x ∈ A ∧ x ∈ B \\ C iff x ∈ A ∧ x ∈ B ∧ x ∉ C",
            "x ∈ (A ∩ B) \\ C iff x ∈ A ∩ B ∧ x ∉ C iff x ∈ A ∧ x ∈ B ∧ x ∉ C",
          ],
          goal: "x ∈ A ∩ (B \\ C) ↔ x ∈ (A ∩ B) \\ C",
          proof: ["Let x be arbitrary.", "  [Proof of the biconditional]", "Thus A ∩ (B \\ C) = (A ∩ B) \\ C."],
          note: "Both strings end at the same statement. So follow the first string forwards and the second backwards: one chain of iffs.",
          options: [{ label: "Write one chain", to: "c" }],
        },
        c: {
          givens: [],
          goal: "x ∈ A ∩ (B \\ C) ↔ x ∈ (A ∩ B) \\ C",
          proof: [
            "Let x be arbitrary. Then",
            "  x ∈ A ∩ (B \\ C) iff x ∈ A and x ∈ B \\ C",
            "  iff x ∈ A and x ∈ B and x ∉ C",
            "  iff x ∈ A ∩ B and x ∉ C",
            "  iff x ∈ (A ∩ B) \\ C.",
            "Thus A ∩ (B \\ C) = (A ∩ B) \\ C.",
          ],
          note: "Complete. Each iff is justified before the conclusion is asserted.",
          done: true,
        },
      },
    },
    {
      name: "6 | n",
      theorem: "For every integer n, 6 | n iff 2 | n and 3 | n.",
      start: "s",
      steps: {
        s: {
          givens: [],
          goal: "∀n ∈ ℤ(6 | n ↔ (2 | n ∧ 3 | n))",
          proof: ["[Proof]"],
          options: [{ label: "Let n be arbitrary; split the ↔", to: "a" }],
        },
        a: {
          givens: ["n ∈ ℤ"],
          goal: "(→) 6 | n → (2 | n ∧ 3 | n);  (←) (2 | n ∧ 3 | n) → 6 | n",
          proof: ["Let n be an arbitrary integer.", "(→) [Proof]", "(←) [Proof]"],
          options: [{ label: "(→) Suppose n = 6k", to: "b" }],
        },
        b: {
          givens: ["n ∈ ℤ", "n = 6k"],
          goal: "(→) 2 | n, and 3 | n",
          proof: ["Let n be an arbitrary integer.", "(→) Suppose 6 | n: choose k with n = 6k.", "  [Proof of 2 | n]", "  [Proof of 3 | n]", "(←) [Proof]"],
          note: "A goal P ∧ Q is two goals. n = 6k = 2(3k) = 3(2k).",
          options: [{ label: "Use 3k and 2k", to: "c" }],
        },
        c: {
          givens: ["n ∈ ℤ", "n = 2j", "n = 3k"],
          goal: "(←) ∃m ∈ ℤ(n = 6m)",
          proof: [
            "Let n be an arbitrary integer.",
            "(→) Suppose 6 | n: choose k with n = 6k. Then n = 2(3k), so 2 | n, and n = 3(2k), so 3 | n.",
            "(←) Suppose 2 | n and 3 | n: choose j and k with n = 2j and n = 3k.",
            "  [Proof of 6 | n]",
          ],
          note: "Which m? Try combining: 3n − 2n = n, and 3n = 3(2j) = 6j, 2n = 2(3k) = 6k.",
          options: [{ label: "Let m = j − k", to: "d" }],
        },
        d: {
          givens: ["n ∈ ℤ", "n = 2j", "n = 3k"],
          goal: "(←) ∃m ∈ ℤ(n = 6m)",
          proof: [
            "Let n be an arbitrary integer.",
            "(→) Suppose 6 | n: choose k with n = 6k. Then n = 2(3k), so 2 | n, and n = 3(2k), so 3 | n.",
            "(←) Suppose 2 | n and 3 | n: choose j and k with n = 2j and n = 3k.",
            "  Then 6(j − k) = 3(2j) − 2(3k) = 3n − 2n = n, so 6 | n.",
          ],
          note: "Complete. The calculation 6(j − k) arrives unexplained, as in published proofs; the scratch work is where it came from.",
          done: true,
        },
      },
    },
  ],
};
