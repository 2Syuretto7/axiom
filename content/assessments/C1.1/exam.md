---
title: Logic, sets and proof, final examination
minutes: 180
pass: 50
---

Answer **all** questions. The paper has 100 marks: 30 in Section A and 70 in Section B. The pass mark is 50.

**Section A** (questions 1 to 9) asks for short answers, marked as soon as you hand in.

**Section B** (questions 10 to 15) asks for proofs. Write them as you would in a university examination: full sentences, every step justified, each given and goal clear. Type them, or write on paper and photograph each page. You may quote any theorem from the course, by name or by statement, unless the question asks you to prove it.

## 1 · choice · 3 marks

Which statement is equivalent to $\lnot\, \forall x \in A\, \exists y \in B\, \big(P(x, y) \to Q(x, y)\big)$?

- [x] $\exists x \in A\, \forall y \in B\, \big(P(x, y) \land \lnot Q(x, y)\big)$
- [ ] $\exists x \in A\, \forall y \in B\, \big(P(x, y) \to \lnot Q(x, y)\big)$
- [ ] $\forall x \in A\, \exists y \in B\, \big(P(x, y) \land \lnot Q(x, y)\big)$
- [ ] $\exists x \in A\, \forall y \in B\, \big(\lnot P(x, y) \to Q(x, y)\big)$

### Why

Flip each quantifier as $\lnot$ moves inward: $\exists x \in A\, \forall y \in B\, \lnot(P \to Q)$. And $\lnot(P \to Q)$ is $P \land \lnot Q$, since a conditional fails only when its antecedent is true and its consequent false.

## 2 · multi · 4 marks

Which statements are equivalent to $P \to (Q \to R)$?

- [x] $(P \land Q) \to R$
- [x] $Q \to (P \to R)$
- [ ] $(P \to Q) \to R$
- [x] $\lnot P \lor \lnot Q \lor R$

### Why

$P \to (Q \to R)$ is false only when $P$ and $Q$ are true and $R$ is false. The same holds for $(P \land Q) \to R$, for $Q \to (P \to R)$, and for $\lnot P \lor \lnot Q \lor R$. But $(P \to Q) \to R$ is false when $P$, $Q$ and $R$ are all false, a row where $P \to (Q \to R)$ is true.

## 3 · set · 3 marks

Let $R = \{(1, 2), (2, 2), (3, 1)\}$, a relation on $\{1, 2, 3\}$. Write $R \circ R$ in roster form.

Answer: {(1, 2), (2, 2), (3, 2)}

### Why

$(a, c) \in R \circ R$ when some $b$ has $(a, b) \in R$ and $(b, c) \in R$. From $1$: $1 \to 2 \to 2$. From $2$: $2 \to 2 \to 2$. From $3$: $3 \to 1 \to 2$. So $R \circ R = \{(1, 2), (2, 2), (3, 2)\}$.

## 4 · number · 3 marks

How many different equivalence relations are there on $\{1, 2, 3, 4\}$?

Answer: 15

### Why

Count the partitions of a 4-element set by the sizes of their blocks: one block of $4$ ($1$ way); $3 + 1$ ($4$ ways); $2 + 2$ ($3$ ways); $2 + 1 + 1$ ($6$ ways); $1 + 1 + 1 + 1$ ($1$ way). That is $1 + 4 + 3 + 6 + 1 = 15$.

## 5 · number · 3 marks

What is the remainder when $3^{2026}$ is divided by $7$?

Answer: 4

### Why

The powers of $3$ modulo $7$ are $3, 2, 6, 4, 5, 1$, so $3^6 \equiv 1 \pmod 7$. Since $2026 = 6 \cdot 337 + 4$, $3^{2026} = (3^6)^{337} \cdot 3^4 \equiv 3^4 = 81 \equiv 4 \pmod 7$.

## 6 · number · 4 marks

How many functions from $\{1, 2, 3, 4\}$ onto $\{a, b\}$ are there?

Answer: 14

### Why

There are $2^4 = 16$ functions from a 4-element set to a 2-element set. Exactly two are not onto: the one sending everything to $a$ and the one sending everything to $b$. So $16 - 2 = 14$.

## 7 · choice · 3 marks

Which of these sets is uncountable?

- [ ] $\mathbb{Q} \times \mathbb{Q}$
- [ ] The set of finite strings of $0$s and $1$s
- [x] The set of infinite sequences of $0$s and $1$s
- [ ] The set of polynomials with integer coefficients

### Why

Infinite $0$–$1$ sequences correspond to subsets of $\mathbb{Z}^+$ (the $n$th term says whether $n$ is in), so there are as many as $|\mathcal{P}(\mathbb{Z}^+)|$, which is uncountable by Cantor's theorem; a diagonal argument also shows it directly. The others are countable: $\mathbb{Q} \times \mathbb{Q}$ is a product of countable sets, and finite strings and integer polynomials are countable unions of countable (indeed finite or countable) sets, by length and by degree.

## 8 · multi · 4 marks

On $\mathbb{R}$, let $x \mathrel{R} y$ mean $x - y \in \mathbb{Z}$. The relation $R$ is

- [x] reflexive
- [x] symmetric
- [ ] antisymmetric
- [x] transitive

### Why

$x - x = 0 \in \mathbb{Z}$; if $x - y \in \mathbb{Z}$ then $y - x = -(x - y) \in \mathbb{Z}$; and $x - z = (x - y) + (y - z)$ is a sum of integers. So $R$ is an equivalence relation. It is not antisymmetric: $0 \mathrel{R} 1$ and $1 \mathrel{R} 0$, but $0 \ne 1$.

## 9 · number · 3 marks

A sequence has $a_1 = 1$ and $a_n = a_{n - 1} + 2n - 1$ for $n \ge 2$. What is $a_{12}$?

Answer: 144

### Why

The first terms are $1, 4, 9, 16, \dots$: induction shows $a_n = n^2$, since $(n - 1)^2 + 2n - 1 = n^2$. So $a_{12} = 144$.

## 10 · written · 10 marks

Prove that for all sets $A$, $B$ and $C$,

$$
A \setminus (B \cap C) = (A \setminus B) \cup (A \setminus C).
$$

### Solution

We prove each side is a subset of the other.

($\subseteq$) Let $x \in A \setminus (B \cap C)$. Then $x \in A$ and $x \notin B \cap C$, so $\lnot(x \in B \land x \in C)$, that is, $x \notin B$ or $x \notin C$. In the first case $x \in A \setminus B$; in the second $x \in A \setminus C$. Either way $x \in (A \setminus B) \cup (A \setminus C)$.

($\supseteq$) Let $x \in (A \setminus B) \cup (A \setminus C)$. If $x \in A \setminus B$, then $x \in A$ and $x \notin B$, so $x \notin B \cap C$. If $x \in A \setminus C$, then $x \in A$ and $x \notin C$, so again $x \notin B \cap C$. In both cases $x \in A \setminus (B \cap C)$.

Since each side is a subset of the other, they are equal. $\blacksquare$

### Mark scheme

- 1 mark: the plan, to show each side is a subset of the other (or an equivalent chain of biconditionals, each one justified).
- 4 marks: $\subseteq$. 1 for starting from an arbitrary $x$ in the left side; 2 for correctly negating $x \in B \cap C$ to "$x \notin B$ or $x \notin C$" (De Morgan); 1 for handling both cases to reach the right side.
- 4 marks: $\supseteq$. 1 for starting from an arbitrary $x$ in the right side; 2 for proof by cases on the union; 1 for concluding $x \notin B \cap C$ in each case.
- 1 mark: the conclusion that the sets are equal.
- A Venn diagram alone, or a check of one example, earns at most 1 mark.

## 11 · written · 12 marks

(a) Prove that for every integer $n$, if $n^2$ is even then $n$ is even.

(b) Prove that $\sqrt{2}$ is irrational. You may use part (a).

### Solution

(a) We prove the contrapositive: if $n$ is odd then $n^2$ is odd. Suppose $n$ is odd, so $n = 2k + 1$ for some integer $k$. Then $n^2 = 4k^2 + 4k + 1 = 2(2k^2 + 2k) + 1$, and $2k^2 + 2k$ is an integer, so $n^2$ is odd. Hence if $n^2$ is even, $n$ is even.

(b) Suppose, for a contradiction, that $\sqrt{2}$ is rational. Then $\sqrt{2} = \frac{p}{q}$ for integers $p, q$ with $q \ne 0$, and we may take the fraction in lowest terms, so $p$ and $q$ have no common factor greater than $1$. Squaring, $p^2 = 2q^2$, so $p^2$ is even, and by (a) $p$ is even: $p = 2r$ for some integer $r$. Then $4r^2 = 2q^2$, so $q^2 = 2r^2$ is even, and by (a) $q$ is even. So $2$ divides both $p$ and $q$, contradicting lowest terms. Hence $\sqrt{2}$ is irrational. $\blacksquare$

### Mark scheme

Part (a), 4 marks:
- 1 mark: choosing the contrapositive (or a contradiction) and stating clearly what is assumed.
- 2 marks: writing $n = 2k + 1$ with $k$ an integer and computing $n^2 = 2(2k^2 + 2k) + 1$.
- 1 mark: concluding, noting that $2k^2 + 2k$ is an integer.
- A "proof" that assumes $n^2 = 2m$ and takes $n = \sqrt{2m}$ to be even earns at most 1 mark.

Part (b), 8 marks:
- 1 mark: assuming $\sqrt{2}$ is rational, for a contradiction.
- 2 marks: writing $\sqrt{2} = p/q$ in lowest terms, with $q \ne 0$. Without "lowest terms" (or an equivalent choice, such as least positive $q$), at most 5 marks for the part.
- 2 marks: $p^2 = 2q^2$, so $p$ is even by (a).
- 2 marks: substituting $p = 2r$ to get $q^2 = 2r^2$, so $q$ is even.
- 1 mark: naming the contradiction and concluding.

## 12 · written · 12 marks

On $\mathbb{Z}$, let $x \sim y$ mean that $3$ divides $x^2 - y^2$.

(a) Prove that $\sim$ is an equivalence relation on $\mathbb{Z}$.

(b) Describe its equivalence classes. How many are there? Justify your answer.

### Solution

(a) *Reflexive.* For any $x$, $x^2 - x^2 = 0 = 3 \cdot 0$, so $x \sim x$.

*Symmetric.* If $x \sim y$ then $x^2 - y^2 = 3k$ for some integer $k$, so $y^2 - x^2 = 3(-k)$, and $y \sim x$.

*Transitive.* If $x \sim y$ and $y \sim z$, then $x^2 - y^2 = 3k$ and $y^2 - z^2 = 3l$ for integers $k, l$. Adding, $x^2 - z^2 = 3(k + l)$, so $x \sim z$.

(b) Every integer is $3m$, $3m + 1$ or $3m + 2$. Their squares are $9m^2 = 3(3m^2)$, $9m^2 + 6m + 1 = 3(3m^2 + 2m) + 1$ and $9m^2 + 12m + 4 = 3(3m^2 + 4m + 1) + 1$. So $x^2 \equiv 0 \pmod 3$ when $3 \mid x$, and $x^2 \equiv 1 \pmod 3$ otherwise.

Now $x \sim y$ exactly when $x^2 \equiv y^2 \pmod 3$. So there are exactly two classes:

$$
[0] = \{x \in \mathbb{Z} \mid 3 \mid x\}, \qquad [1] = \{x \in \mathbb{Z} \mid 3 \nmid x\}.
$$

They are different classes because $0 \not\sim 1$: $0^2 - 1^2 = -1$ is not a multiple of $3$. $\blacksquare$

### Mark scheme

Part (a), 6 marks: 2 each for reflexive, symmetric and transitive. In each, 1 mark for using the definition with a named integer witness, 1 for the correct conclusion. Checking examples earns nothing.

Part (b), 6 marks:
- 2 marks: computing $x^2$ modulo $3$ in the three cases for $x$ modulo $3$ (or an equivalent argument).
- 1 mark: observing that $x \sim y$ if and only if $x^2$ and $y^2$ leave the same remainder on division by $3$.
- 2 marks: describing the two classes correctly, the multiples of $3$ and the non-multiples of $3$.
- 1 mark: justifying that there are exactly two, for example by $0 \not\sim 1$.
- The answer "three classes, one for each remainder" earns at most 2 marks for the part.

## 13 · written · 12 marks

Let $f : A \to B$ and $g : B \to C$.

(a) Prove that if $g \circ f$ is onto, then $g$ is onto.

(b) Give an example in which $g \circ f$ is onto but $f$ is not onto. Justify both claims.

### Solution

(a) Suppose $g \circ f$ is onto, and let $c \in C$ be arbitrary. Since $g \circ f$ is onto, there is $a \in A$ with $(g \circ f)(a) = c$, that is, $g(f(a)) = c$. Let $b = f(a)$; then $b \in B$ and $g(b) = c$. Since $c$ was arbitrary, $g$ is onto. $\blacksquare$

(b) Let $A = \{1\}$, $B = \{1, 2\}$ and $C = \{1\}$, with $f(1) = 1$ and $g(1) = g(2) = 1$. Then $(g \circ f)(1) = 1$, so $g \circ f$ takes the only value in $C$ and is onto. But $2 \in B$ is not $f(a)$ for any $a \in A$, so $f$ is not onto.

### Mark scheme

Part (a), 8 marks:
- 2 marks: starting from an arbitrary $c \in C$, with the goal of finding $b \in B$ with $g(b) = c$.
- 2 marks: using that $g \circ f$ is onto to get $a \in A$ with $g(f(a)) = c$.
- 3 marks: choosing $b = f(a)$ and checking $b \in B$ and $g(b) = c$.
- 1 mark: concluding that $g$ is onto because $c$ was arbitrary.
- Arguing about an arbitrary $b \in B$ instead of an arbitrary $c \in C$ (the wrong quantifier) earns at most 2 marks for the part.

Part (b), 4 marks:
- 1 mark: a fully specified example (the sets and both functions).
- 2 marks: a correct check that $g \circ f$ is onto.
- 1 mark: a correct check that $f$ is not onto, naming an element of $B$ that is missed.

## 14 · written · 12 marks

(a) Prove by induction that for every integer $n \ge 1$,

$$
\sum_{i = 1}^{n} \frac{1}{i(i + 1)} = \frac{n}{n + 1}.
$$

(b) Prove by strong induction that every integer $n \ge 12$ can be written as $4a + 5b$ for some $a, b \in \mathbb{N}$.

### Solution

(a) *Base case.* For $n = 1$ the left side is $\frac{1}{1 \cdot 2} = \frac12$ and the right side is $\frac{1}{2}$.

*Inductive step.* Let $n \ge 1$ and suppose $\sum_{i = 1}^{n} \frac{1}{i(i + 1)} = \frac{n}{n + 1}$. Then

$$
\sum_{i = 1}^{n + 1} \frac{1}{i(i + 1)} = \frac{n}{n + 1} + \frac{1}{(n + 1)(n + 2)} = \frac{n(n + 2) + 1}{(n + 1)(n + 2)} = \frac{(n + 1)^2}{(n + 1)(n + 2)} = \frac{n + 1}{n + 2},
$$

which is the statement for $n + 1$. By induction it holds for every $n \ge 1$. $\blacksquare$

(b) Let $n \ge 12$, and suppose every integer $k$ with $12 \le k < n$ can be written as $4a + 5b$ with $a, b \in \mathbb{N}$.

If $n \le 15$, write it directly: $12 = 4 \cdot 3$, $13 = 4 \cdot 2 + 5$, $14 = 4 + 5 \cdot 2$, $15 = 5 \cdot 3$.

If $n \ge 16$, then $12 \le n - 4 < n$, so by the hypothesis $n - 4 = 4a + 5b$ with $a, b \in \mathbb{N}$, and $n = 4(a + 1) + 5b$, with $a + 1, b \in \mathbb{N}$.

By strong induction, every $n \ge 12$ can be written this way. $\blacksquare$

### Mark scheme

Part (a), 6 marks:
- 1 mark: a correct base case.
- 1 mark: stating the inductive hypothesis for an arbitrary $n \ge 1$.
- 3 marks: the algebra from the hypothesis to $\frac{n + 1}{n + 2}$, with the key step $n(n + 2) + 1 = (n + 1)^2$ shown.
- 1 mark: the conclusion.
- A proof by telescoping, $\frac{1}{i(i + 1)} = \frac1i - \frac{1}{i + 1}$, done carefully earns at most 4 marks, since the question asks for induction.

Part (b), 6 marks:
- 1 mark: a correct strong inductive hypothesis (every $k$ with $12 \le k < n$).
- 2 marks: the four base cases $12$, $13$, $14$, $15$, each written out. Missing any one loses both marks.
- 2 marks: the step for $n \ge 16$ via $n - 4$, noting $n - 4 \ge 12$.
- 1 mark: noting $a + 1 \in \mathbb{N}$ and concluding.

## 15 · written · 12 marks

Prove Cantor's theorem: for every set $A$, there is no function from $A$ onto $\mathcal{P}(A)$.

### Solution

Let $f : A \to \mathcal{P}(A)$ be any function. We show $f$ is not onto. Let

$$
D = \{x \in A \mid x \notin f(x)\}.
$$

Then $D \subseteq A$, so $D \in \mathcal{P}(A)$. Suppose, for a contradiction, that $D = f(a)$ for some $a \in A$. Either $a \in D$ or $a \notin D$.

If $a \in D$, then by the definition of $D$, $a \notin f(a) = D$, a contradiction.

If $a \notin D$, then $a \notin f(a)$, so $a$ satisfies the condition defining $D$, and $a \in D$, a contradiction.

So no $a \in A$ has $f(a) = D$, and $f$ is not onto. Since $f$ was arbitrary, no function from $A$ to $\mathcal{P}(A)$ is onto. $\blacksquare$

### Mark scheme

- 1 mark: starting from an arbitrary $f : A \to \mathcal{P}(A)$.
- 3 marks: defining the diagonal set $D = \{x \in A \mid x \notin f(x)\}$ correctly.
- 1 mark: noting $D \in \mathcal{P}(A)$.
- 2 marks: supposing $D = f(a)$ for some $a$, for a contradiction.
- 4 marks: the two cases, $a \in D$ and $a \notin D$, each reaching a contradiction (2 each).
- 1 mark: concluding that $f$ is not onto, and that this holds for every $f$.
- Proving only that $A$ and $\mathcal{P}(A)$ differ for finite $A$ (for instance by counting $2^n > n$) earns at most 2 marks.
