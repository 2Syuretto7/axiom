---
title: Algebra, final examination
minutes: 150
pass: 50
---

Answer **all** questions. The paper has 100 marks: 40 in Section A and 60 in Section B. The pass mark is 50. No calculator is needed or expected.

**Section A** (questions 1 to 10) asks for short answers, marked as soon as you hand in. Where an answer is a fraction you may type it as $a/b$; where it is a set, write it in braces.

**Section B** (questions 11 to 15) asks for proofs and explained working. Write in full sentences and justify every step. Type your answers, or write on paper and photograph each page. You may quote any theorem from the course, by name or by statement, unless the question asks you to prove it.

## 1 · number · 4 marks

The numbers $a$ and $b$ have $a + b = 7$ and $ab = 10$. What is $a^2 + b^2$?

Answer: 29

### Why

$(a + b)^2 = a^2 + 2ab + b^2$, so $a^2 + b^2 = (a + b)^2 - 2ab = 49 - 20 = 29$. (Indeed $a$ and $b$ are $2$ and $5$.)

## 2 · choice · 4 marks

Which is the full factorisation of $x^4 - 16$ into real factors?

- [ ] $(x^2 - 4)(x^2 + 4)$
- [x] $(x - 2)(x + 2)(x^2 + 4)$
- [ ] $(x - 2)^2(x + 2)^2$
- [ ] $(x - 2)(x + 2)(x - 4)(x + 4)$

### Why

$x^4 - 16 = (x^2)^2 - 4^2 = (x^2 - 4)(x^2 + 4)$, and $x^2 - 4 = (x - 2)(x + 2)$ is again a difference of two squares. The factor $x^2 + 4$ is never zero, so it has no real linear factors. The first option is correct but not *fully* factorised.

## 3 · set · 4 marks

Solve $\dfrac{3}{x - 1} + \dfrac{2}{x + 1} = 2$.

Answer: {-1/2, 3}

### Why

Multiply by $(x - 1)(x + 1)$, which is not zero at any solution since $x \ne \pm 1$: $3(x + 1) + 2(x - 1) = 2(x^2 - 1)$, so $5x + 1 = 2x^2 - 2$, that is $2x^2 - 5x - 3 = 0$, or $(2x + 1)(x - 3) = 0$. So $x = -\tfrac{1}{2}$ or $x = 3$; neither is $\pm 1$, so both are solutions.

## 4 · set · 4 marks

Solve the simultaneous equations $x + y = 5$ and $x^2 + y^2 = 13$. Give the solutions as ordered pairs $(x, y)$ in braces.

Answer: {(2, 3), (3, 2)}

### Why

Substitute $y = 5 - x$: $x^2 + (5 - x)^2 = 13$, so $2x^2 - 10x + 12 = 0$, that is $x^2 - 5x + 6 = (x - 2)(x - 3) = 0$. So $x = 2$, $y = 3$ or $x = 3$, $y = 2$.

## 5 · choice · 4 marks

Solve $x^2 - 2x - 8 \ge 0$.

- [ ] $-2 \le x \le 4$
- [x] $x \le -2$ or $x \ge 4$
- [ ] $x \ge 4$
- [ ] $x \le -4$ or $x \ge 2$

### Why

$x^2 - 2x - 8 = (x + 2)(x - 4)$, with roots $-2$ and $4$. The leading coefficient is positive, so the quadratic is $\ge 0$ outside the roots and at them.

## 6 · choice · 4 marks

Solve $\dfrac{x - 1}{x + 2} \le 0$.

- [x] $-2 < x \le 1$
- [ ] $-2 \le x \le 1$
- [ ] $x \le 1$
- [ ] $x < -2$ or $x \ge 1$

### Why

The fraction is zero at $x = 1$ and undefined at $x = -2$. It is negative exactly when top and bottom have opposite signs, which happens between $-2$ and $1$. So the solution is $-2 < x \le 1$: $1$ is included, $-2$ is not, since there the fraction is not defined. Multiplying both sides by $x + 2$ without knowing its sign is the common slip.

## 7 · number · 4 marks

What is the remainder when $x^{100}$ is divided by $x + 1$?

Answer: 1

### Why

By the remainder theorem the remainder is $f(-1) = (-1)^{100} = 1$.

## 8 · number · 4 marks

For which **positive** number $k$ does $x^2 + kx + 9 = 0$ have exactly one (repeated) root?

Answer: 6

### Why

A repeated root needs $\Delta = k^2 - 36 = 0$, so $k = \pm 6$, and the positive value is $6$. Then $x^2 + 6x + 9 = (x + 3)^2$.

## 9 · number · 4 marks

What is the term independent of $x$ in the expansion of $\left(x + \dfrac{2}{x}\right)^6$?

Answer: 160

### Why

The general term is $\binom{6}{k} x^{6 - k} \left(\tfrac{2}{x}\right)^k = \binom{6}{k} 2^k x^{6 - 2k}$. It is independent of $x$ when $k = 3$: $\binom{6}{3} \times 8 = 20 \times 8 = 160$.

## 10 · number · 4 marks

The roots of $x^2 - 5x + 3 = 0$ are $\alpha$ and $\beta$. What is $\alpha^2 + \beta^2$?

Answer: 19

### Why

The sum of the roots is $\alpha + \beta = 5$ and the product $\alpha\beta = 3$. So $\alpha^2 + \beta^2 = (\alpha + \beta)^2 - 2\alpha\beta = 25 - 6 = 19$. There is no need to find the roots themselves.

## 11 · written · 12 marks

(a) Prove that for all real $a, b \ge 0$,

$$
\sqrt{ab} \le \frac{a + b}{2},
$$

with equality if and only if $a = b$.

(b) Deduce that $x + \dfrac{1}{x} \ge 2$ for every $x > 0$, and say when equality holds.

(c) A rectangle has perimeter $P$. Prove that its area is at most $\dfrac{P^2}{16}$, and say which rectangle attains it.

### Solution

(a) Since $a, b \ge 0$, the numbers $\sqrt{a}$ and $\sqrt{b}$ exist, and $(\sqrt{a} - \sqrt{b})^2 \ge 0$ because squares are not negative. Expanding, $a - 2\sqrt{a}\sqrt{b} + b \ge 0$, and $\sqrt{a}\sqrt{b} = \sqrt{ab}$, so $a + b \ge 2\sqrt{ab}$; dividing by $2$ gives the result.

Equality holds exactly when $(\sqrt{a} - \sqrt{b})^2 = 0$, that is $\sqrt{a} = \sqrt{b}$, that is $a = b$ (squaring one way, taking non-negative roots the other).

(b) Apply (a) with $a = x$ and $b = \tfrac{1}{x}$, both positive: $\tfrac{1}{2}\left(x + \tfrac{1}{x}\right) \ge \sqrt{x \cdot \tfrac{1}{x}} = 1$, so $x + \tfrac{1}{x} \ge 2$. Equality holds when $x = \tfrac{1}{x}$, that is $x^2 = 1$, and as $x > 0$, when $x = 1$.

(c) Let the sides be $a, b > 0$, so $2a + 2b = P$ and $a + b = \tfrac{P}{2}$. By (a), $\sqrt{ab} \le \tfrac{a + b}{2} = \tfrac{P}{4}$. Both sides are non-negative, so squaring keeps the order: $ab \le \tfrac{P^2}{16}$. Equality holds when $a = b = \tfrac{P}{4}$: the square.

### Mark scheme

Part (a), 6 marks:
- 2 marks: starting from $(\sqrt{a} - \sqrt{b})^2 \ge 0$ (or an equivalent true statement), with the reason.
- 2 marks: expanding and rearranging correctly to $\sqrt{ab} \le \tfrac{a + b}{2}$.
- 2 marks: the equality case, both directions. One direction only: 1 mark.
- An argument that starts from the inequality to be proved and ends at a true statement earns at most 3 marks unless every step is shown to be reversible.

Part (b), 3 marks:
- 2 marks: applying (a) with $a = x$, $b = 1/x$.
- 1 mark: equality at $x = 1$, with $x = -1$ excluded.

Part (c), 3 marks:
- 1 mark: $a + b = P/2$.
- 1 mark: applying (a) and squaring, noting both sides are non-negative.
- 1 mark: the square attains the bound.

## 12 · written · 12 marks

Let $a \ne 0$, $b$ and $c$ be real numbers, and let $\Delta = b^2 - 4ac$.

(a) By completing the square, prove that if $\Delta \ge 0$ the solutions of $ax^2 + bx + c = 0$ are

$$
x = \frac{-b \pm \sqrt{\Delta}}{2a},
$$

and that if $\Delta < 0$ there are no real solutions.

(b) When $\Delta \ge 0$, let $r_1$ and $r_2$ be the two roots from (a). Prove that $r_1 + r_2 = -\dfrac{b}{a}$ and $r_1 r_2 = \dfrac{c}{a}$.

### Solution

(a) Since $a \ne 0$ we may divide by $a$: the equation is equivalent to $x^2 + \tfrac{b}{a} x + \tfrac{c}{a} = 0$. Completing the square, $x^2 + \tfrac{b}{a}x = \left(x + \tfrac{b}{2a}\right)^2 - \tfrac{b^2}{4a^2}$, so the equation becomes

$$
\left(x + \frac{b}{2a}\right)^2 = \frac{b^2}{4a^2} - \frac{c}{a} = \frac{b^2 - 4ac}{4a^2} = \frac{\Delta}{4a^2}.
$$

If $\Delta < 0$, the right side is negative, while a square is never negative, so there is no real solution.

If $\Delta \ge 0$, then $u^2 = \tfrac{\Delta}{4a^2}$ holds exactly when $u = \pm \tfrac{\sqrt{\Delta}}{2|a|}$, which is the same pair of numbers as $\pm \tfrac{\sqrt{\Delta}}{2a}$. So $x + \tfrac{b}{2a} = \pm\tfrac{\sqrt{\Delta}}{2a}$, and $x = \tfrac{-b \pm \sqrt{\Delta}}{2a}$. Every step was an equivalence, so these are exactly the solutions.

(b) Adding, $r_1 + r_2 = \dfrac{(-b + \sqrt{\Delta}) + (-b - \sqrt{\Delta})}{2a} = \dfrac{-2b}{2a} = -\dfrac{b}{a}$.

Multiplying, by the difference of two squares,

$$
r_1 r_2 = \frac{(-b)^2 - (\sqrt{\Delta})^2}{4a^2} = \frac{b^2 - (b^2 - 4ac)}{4a^2} = \frac{4ac}{4a^2} = \frac{c}{a}. \qquad \blacksquare
$$

### Mark scheme

Part (a), 8 marks:
- 1 mark: dividing by $a$, justified by $a \ne 0$.
- 3 marks: completing the square correctly to reach $\left(x + \tfrac{b}{2a}\right)^2 = \tfrac{\Delta}{4a^2}$.
- 1 mark: the case $\Delta < 0$, because a square is never negative.
- 2 marks: taking square roots with both signs to reach the formula.
- 1 mark: noting that the steps are reversible, so these are all the solutions (or checking that they satisfy the equation). Neglecting the sign of $a$ when taking the root is not penalised if $\pm$ is used.
- Quoting the formula and substituting earns nothing for this part.

Part (b), 4 marks:
- 2 marks: the sum.
- 2 marks: the product, using the difference of two squares or equivalent expansion.
- A proof by comparing coefficients of $a(x - r_1)(x - r_2)$, quoting Theorem 3 (factorisation from the roots), also earns full marks.

## 13 · written · 12 marks

(a) Prove that for all real $a$ and $b$,

$$
|a + b| \le |a| + |b|.
$$

You may use that $-|t| \le t \le |t|$ for every real $t$, and that $|u| \le r$ exactly when $-r \le u \le r$.

(b) Deduce that $|a| - |b| \le |a - b|$ for all real $a$ and $b$.

(c) Solve the equation $|x - 1| + |x + 2| = 5$.

### Solution

(a) We have $-|a| \le a \le |a|$ and $-|b| \le b \le |b|$. Adding, $-(|a| + |b|) \le a + b \le |a| + |b|$. With $r = |a| + |b| \ge 0$, this says $|a + b| \le |a| + |b|$.

(b) Write $a = (a - b) + b$. By (a), $|a| \le |a - b| + |b|$, so $|a| - |b| \le |a - b|$. $\blacksquare$

(c) The expression changes form at $x = 1$ and $x = -2$, so take three cases.

- If $x \ge 1$: both $x - 1 \ge 0$ and $x + 2 > 0$, so the equation is $(x - 1) + (x + 2) = 5$, giving $2x + 1 = 5$ and $x = 2$, which satisfies $x \ge 1$.
- If $-2 \le x < 1$: it is $(1 - x) + (x + 2) = 3 = 5$, which is false, so there is no solution here.
- If $x < -2$: it is $(1 - x) - (x + 2) = -2x - 1 = 5$, so $x = -3$, which satisfies $x < -2$.

So the solutions are $x = -3$ and $x = 2$. (Geometrically: $|x - 1| + |x + 2|$ is the total distance from $x$ to $1$ and to $-2$; between them it is always $3$.)

### Mark scheme

Part (a), 5 marks:
- 2 marks: writing the two double inequalities for $a$ and $b$.
- 2 marks: adding them correctly.
- 1 mark: concluding $|a + b| \le |a| + |b|$ with a reason. A proof by cases on the signs of $a$ and $b$ is equally good if all cases are covered; missing cases cost 1 mark each.

Part (b), 2 marks:
- 2 marks: applying (a) to $(a - b) + b$, or an equivalent.

Part (c), 5 marks:
- 1 mark: splitting at $x = -2$ and $x = 1$.
- 1 mark for each case handled correctly (3 marks).
- 1 mark: the final answer $\{-3, 2\}$, with each solution checked against its case. Answers found by trial alone earn at most 2 marks.

## 14 · written · 12 marks

(a) Using the division theorem for polynomials (dividing $f$ by $x - a$ gives a quotient $q$ and a remainder of degree less than $1$), prove the factor theorem: $x - a$ is a factor of $f$ if and only if $f(a) = 0$.

(b) Let $f(x) = 2x^3 - 3x^2 - 11x + 6$. Factorise $f$ completely into linear factors.

(c) Solve the inequality $f(x) \le 0$.

### Solution

(a) Divide $f$ by $x - a$: $f(x) = (x - a) q(x) + r$, where the remainder $r$ has degree less than $1$, so it is a number. Putting $x = a$ gives $f(a) = 0 \cdot q(a) + r = r$.

If $f(a) = 0$ then $r = 0$, so $f(x) = (x - a) q(x)$ and $x - a$ is a factor.

Conversely, if $x - a$ is a factor, $f(x) = (x - a) h(x)$ for a polynomial $h$, and then $f(a) = 0 \cdot h(a) = 0$. $\blacksquare$

(b) By the rational root theorem, rational roots are among $\pm 1, \pm 2, \pm 3, \pm 6, \pm \tfrac{1}{2}, \pm \tfrac{3}{2}$. Trying: $f(3) = 54 - 27 - 33 + 6 = 0$. So $x - 3$ is a factor, and dividing,

$$
f(x) = (x - 3)(2x^2 + 3x - 2) = (x - 3)(2x - 1)(x + 2).
$$

Check by expanding: $(x - 3)(2x^2 + 3x - 2) = 2x^3 + 3x^2 - 2x - 6x^2 - 9x + 6 = 2x^3 - 3x^2 - 11x + 6$.

(c) The roots are $-2$, $\tfrac{1}{2}$ and $3$. Each linear factor changes sign at its root, and for large $x$ all three factors are positive. So the signs are: negative for $x < -2$, positive for $-2 < x < \tfrac{1}{2}$, negative for $\tfrac{1}{2} < x < 3$, positive for $x > 3$. Including the roots, $f(x) \le 0$ exactly when

$$
x \le -2 \quad \text{or} \quad \tfrac{1}{2} \le x \le 3.
$$

### Mark scheme

Part (a), 5 marks:
- 1 mark: writing $f(x) = (x - a)q(x) + r$ with $r$ a number.
- 1 mark: substituting $x = a$ to get $f(a) = r$.
- 2 marks: the direction $f(a) = 0 \Rightarrow$ factor.
- 1 mark: the converse.

Part (b), 4 marks:
- 1 mark: finding a root, by the rational root theorem or by trial.
- 2 marks: dividing correctly to get $2x^2 + 3x - 2$.
- 1 mark: factorising the quadratic.

Part (c), 3 marks:
- 2 marks: a correct sign analysis (sign table or equivalent).
- 1 mark: the correct solution set with endpoints included. Missing one interval: at most 1 mark for the part.

## 15 · written · 12 marks

You may use the factorial formula $\dbinom{n}{k} = \dfrac{n!}{k!\,(n - k)!}$ for $0 \le k \le n$, and the binomial theorem.

(a) Prove Pascal's rule: for $1 \le k \le n - 1$,

$$
\binom{n}{k} = \binom{n - 1}{k - 1} + \binom{n - 1}{k}.
$$

(b) Prove that $\dbinom{n}{0} + \dbinom{n}{1} + \dots + \dbinom{n}{n} = 2^n$ for every natural number $n$.

(c) Prove that for every $n \ge 1$, $\dbinom{n}{0} - \dbinom{n}{1} + \dbinom{n}{2} - \dots + (-1)^n \dbinom{n}{n} = 0$. Hence show that, for $n \ge 1$, a set of $n$ elements has as many subsets with an even number of elements as with an odd number.

### Solution

(a) By the factorial formula,

$$
\binom{n - 1}{k - 1} + \binom{n - 1}{k} = \frac{(n - 1)!}{(k - 1)!\,(n - k)!} + \frac{(n - 1)!}{k!\,(n - 1 - k)!}.
$$

Put both over $k!\,(n - k)!$: multiply the first by $\tfrac{k}{k}$ and the second by $\tfrac{n - k}{n - k}$. The sum is

$$
\frac{(n - 1)!\,\big(k + (n - k)\big)}{k!\,(n - k)!} = \frac{(n - 1)!\, n}{k!\,(n - k)!} = \frac{n!}{k!\,(n - k)!} = \binom{n}{k}. \qquad \blacksquare
$$

(A counting proof is equally good: choose $k$ of $n$ objects, according to whether a fixed object is chosen or not.)

(b) By the binomial theorem with $a = b = 1$,

$$
2^n = (1 + 1)^n = \sum_{k = 0}^{n} \binom{n}{k} 1^{n - k} 1^k = \sum_{k = 0}^{n} \binom{n}{k}.
$$

(c) With $a = 1$, $b = -1$: $0 = 0^n = (1 + (-1))^n = \sum_{k=0}^n \binom{n}{k} (-1)^k$, using $n \ge 1$ so that $0^n = 0$.

$\binom{n}{k}$ counts the subsets with $k$ elements. So the identity says (number of subsets of even size) $-$ (number of odd size) $= 0$, and the two counts are equal.

### Mark scheme

Part (a), 5 marks:
- 1 mark: writing both terms with the factorial formula.
- 2 marks: a correct common denominator.
- 2 marks: simplifying $k + (n - k) = n$ and reaching $\binom{n}{k}$.
- A correct counting argument earns full marks.

Part (b), 3 marks:
- 2 marks: choosing $a = b = 1$ in the binomial theorem.
- 1 mark: concluding.

Part (c), 4 marks:
- 2 marks: choosing $a = 1$, $b = -1$, and noting $n \ge 1$.
- 2 marks: the interpretation in terms of subsets of even and odd size.
