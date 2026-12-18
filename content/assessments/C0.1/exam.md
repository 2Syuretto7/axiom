---
title: Arithmetic and pre-algebra, final examination
minutes: 120
pass: 50
---

Answer **all** questions. The paper has 100 marks: 40 in Section A and 60 in Section B. The pass mark is 50. No calculator is needed or expected.

**Section A** (questions 1 to 10) asks for short answers, marked as soon as you hand in. Where an answer is a fraction you may type it as $a/b$.

**Section B** (questions 11 to 15) asks for proofs and explained working. Write in full sentences and justify every step. Type your answers, or write on paper and photograph each page. You may quote any theorem from the course, by name or by statement, unless the question asks you to prove it.

## 1 · number · 4 marks

What number is written $(2102)_3$ in base $3$? Give it in ordinary decimal.

Answer: 65

### Why

In base $3$ the places are worth $1, 3, 9, 27$ from the right. So $(2102)_3 = 2 \times 27 + 1 \times 9 + 0 \times 3 + 2 \times 1 = 54 + 9 + 0 + 2 = 65$.

## 2 · number · 4 marks

Work out $-7 \times (3 - 8) - 4^2 \div (-2)$.

Answer: 43

### Why

Brackets: $3 - 8 = -5$. Powers: $4^2 = 16$. Then multiplication and division from left to right: $-7 \times (-5) = 35$ and $16 \div (-2) = -8$. Finally $35 - (-8) = 43$.

## 3 · number · 4 marks

Find $\gcd(252, 198)$.

Answer: 18

### Why

By the Euclidean algorithm: $252 = 1 \times 198 + 54$, $198 = 3 \times 54 + 36$, $54 = 1 \times 36 + 18$, $36 = 2 \times 18 + 0$. So $\gcd(252, 198) = 18$. As a check, $252 = 2^2 \times 3^2 \times 7$ and $198 = 2 \times 3^2 \times 11$ share $2 \times 3^2 = 18$.

## 4 · number · 4 marks

Work out $\tfrac{3}{4} + \tfrac{5}{6} \div \tfrac{10}{9}$.

Answer: 3/2

### Why

Division comes before addition. $\tfrac{5}{6} \div \tfrac{10}{9} = \tfrac{5}{6} \times \tfrac{9}{10} = \tfrac{45}{60} = \tfrac{3}{4}$. Then $\tfrac{3}{4} + \tfrac{3}{4} = \tfrac{3}{2}$.

## 5 · number · 4 marks

Write the repeating decimal $0.1\overline{6} = 0.16666\dots$ as a fraction.

Answer: 1/6

### Why

Let $x = 0.1666\dots$. Then $10x = 1.666\dots$ and $100x = 16.666\dots$, so $90x = 15$ and $x = \tfrac{15}{90} = \tfrac{1}{6}$.

## 6 · multi · 4 marks

Which of these numbers are rational?

- [x] $\sqrt{18} \div \sqrt{2}$
- [x] $\sqrt{2} + (1 - \sqrt{2})$
- [ ] $\tfrac{\sqrt{2}}{2}$
- [ ] $0.101001000100001\dots$, where each block of zeros is one longer than the one before
- [x] $0.\overline{142857}$

### Why

$\sqrt{18} \div \sqrt{2} = \sqrt{9} = 3$ and $\sqrt{2} + (1 - \sqrt{2}) = 1$. A repeating decimal is always a fraction; indeed $0.\overline{142857} = \tfrac{1}{7}$. But $\tfrac{\sqrt{2}}{2} = \tfrac{1}{2} \times \sqrt{2}$ is a non-zero rational times an irrational, so it is irrational (Theorem 5). And the decimal $0.1010010001\dots$ never settles into a repeating block, so it is not a fraction, since the decimal of every fraction terminates or repeats.

## 7 · number · 4 marks

In a sale, a shirt costs ₹$1700$ after a $15\%$ discount. What was its price, in rupees, before the sale?

Answer: 2000

### Why

A $15\%$ decrease multiplies by $0.85$. So the old price $P$ has $0.85 \times P = 1700$, and $P = 1700 \div 0.85 = 2000$. Adding $15\%$ to $1700$ (giving $1955$) is the common slip: the $15\%$ is of the old price, not the new.

## 8 · number · 4 marks

Six workers take $10$ days to build a wall. Working at the same rate, how many days would four workers take?

Answer: 15

### Why

The number of days is inversely proportional to the number of workers: workers $\times$ days is fixed, at $6 \times 10 = 60$ worker-days. So four workers take $60 \div 4 = 15$ days.

## 9 · number · 4 marks

Work out $8^{-2/3} \times 4^{3/2}$.

Answer: 2

### Why

$8^{2/3} = (\sqrt[3]{8})^2 = 4$, so $8^{-2/3} = \tfrac{1}{4}$. And $4^{3/2} = (\sqrt{4})^3 = 8$. The product is $\tfrac{8}{4} = 2$.

## 10 · choice · 4 marks

Which of these is $\dfrac{3.2 \times 10^{5}}{8 \times 10^{-2}}$ in scientific notation?

- [ ] $0.4 \times 10^{7}$
- [x] $4 \times 10^{6}$
- [ ] $4 \times 10^{3}$
- [ ] $2.56 \times 10^{4}$

### Why

$\tfrac{3.2}{8} = 0.4$ and $\tfrac{10^5}{10^{-2}} = 10^{7}$, giving $0.4 \times 10^7$. That has the right value but $0.4 < 1$; moving one power of ten across gives $4 \times 10^6$.

## 11 · written · 12 marks

(a) Show that $10^k - 1$ is divisible by $9$ for every counting number $k \ge 1$.

(b) Let $n = d_m \times 10^m + \dots + d_1 \times 10 + d_0$ be a natural number written in decimal, and let $s = d_m + \dots + d_1 + d_0$ be the sum of its digits. Prove that $n - s$ is divisible by $9$. Deduce that $n$ is divisible by $9$ exactly when $s$ is.

(c) Is $7{,}654{,}321$ divisible by $9$? If not, what is its remainder on division by $9$? Explain using (b).

### Solution

(a) $10^k - 1$ is written as $k$ nines, $99\dots9$, so $10^k - 1 = 9 \times 11\dots1$ (with $k$ ones), a multiple of $9$. (Equally: $10^k - 1 = (10 - 1)(10^{k-1} + \dots + 10 + 1)$, or by induction, since $10^{k+1} - 1 = 10 \times (10^k - 1) + 9$.)

(b) Subtract term by term:

$$
n - s = d_m (10^m - 1) + \dots + d_1 (10 - 1) + d_0 (1 - 1).
$$

By (a) each bracket $10^k - 1$ is a multiple of $9$, say $9 c_k$, so $n - s = 9(d_m c_m + \dots + d_1 c_1)$ is a multiple of $9$.

So $n = s + 9t$ for a whole number $t$. If $9 \mid s$, then $9$ divides $s + 9t = n$. If $9 \mid n$, then $9$ divides $n - 9t = s$. So $9 \mid n$ exactly when $9 \mid s$. (More is true: since $n = s + 9t$, $n$ and $s$ leave the same remainder on division by $9$.)

(c) The digit sum is $7 + 6 + 5 + 4 + 3 + 2 + 1 = 28 = 3 \times 9 + 1$. So $9$ does not divide $28$, and by (b) does not divide $7{,}654{,}321$. Since $n = s + 9t$ and $s = 9 \times 3 + 1$, we get $n = 9(t + 3) + 1$, so the remainder is $1$.

### Mark scheme

Part (a), 3 marks:
- 2 marks: a correct reason, such as $10^k - 1 = 99\dots9 = 9 \times 11\dots1$, a factorisation, or an induction.
- 1 mark: stated clearly for every $k \ge 1$, not only checked for a few values.

Part (b), 6 marks:
- 3 marks: writing $n - s$ as $\sum d_k (10^k - 1)$.
- 1 mark: concluding from (a) that $9 \mid n - s$.
- 2 marks: both directions of "$9 \mid n$ exactly when $9 \mid s$". One direction only: 1 mark.

Part (c), 3 marks:
- 1 mark: digit sum $28$.
- 1 mark: not divisible, using (b).
- 1 mark: remainder $1$, with a reason. Long division alone with the right answer earns 1 mark for the part.

## 12 · written · 12 marks

(a) Prove that for every integer $p$, if $3$ divides $p^2$ then $3$ divides $p$.

(b) Prove that $\sqrt{3}$ is irrational. You may use part (a), but you may not simply quote Theorem 4.

### Solution

(a) We prove the contrapositive: if $3 \nmid p$ then $3 \nmid p^2$. If $3$ does not divide $p$, then dividing by $3$ leaves remainder $1$ or $2$: $p = 3k + 1$ or $p = 3k + 2$ for an integer $k$. In the first case $p^2 = 9k^2 + 6k + 1 = 3(3k^2 + 2k) + 1$. In the second, $p^2 = 9k^2 + 12k + 4 = 3(3k^2 + 4k + 1) + 1$. Either way $p^2$ leaves remainder $1$, so $3 \nmid p^2$.

(b) Suppose, for a contradiction, that $\sqrt{3} = \tfrac{p}{q}$ with $p, q$ integers, $q > 0$, and the fraction in lowest terms. Squaring, $p^2 = 3q^2$, so $3 \mid p^2$ and by (a) $3 \mid p$. Write $p = 3r$. Then $9r^2 = 3q^2$, so $q^2 = 3r^2$, and $3 \mid q^2$, so by (a) $3 \mid q$. Then $3$ divides both $p$ and $q$, contradicting lowest terms. So $\sqrt{3}$ is irrational. $\blacksquare$

(The proof of Theorem 4, building a smaller denominator $q' = p - q$ from $1 < \sqrt{3} < 2$, is equally good.)

### Mark scheme

Part (a), 4 marks:
- 1 mark: choosing the contrapositive (or contradiction) and stating what is assumed.
- 2 marks: the two cases $p = 3k + 1$ and $p = 3k + 2$, each squared correctly. Only one case: 1 mark.
- 1 mark: concluding that $3 \nmid p^2$.

Part (b), 8 marks:
- 1 mark: assuming $\sqrt{3}$ is rational, for a contradiction.
- 2 marks: $\sqrt{3} = p/q$ in lowest terms (or with least positive $q$). Without this, at most 5 marks for the part.
- 2 marks: $p^2 = 3q^2$, so $3 \mid p$ by (a).
- 2 marks: $p = 3r$ gives $q^2 = 3r^2$, so $3 \mid q$.
- 1 mark: naming the contradiction and concluding.
- A correct adaptation of the smaller-denominator proof earns full marks. Merely quoting Theorem 4 earns at most 1 mark for the part.

## 13 · written · 12 marks

(a) Let $a$, $b$, $q$ and $r$ be natural numbers with $a = q \times b + r$. Prove that every common divisor of $a$ and $b$ is a common divisor of $b$ and $r$, and that every common divisor of $b$ and $r$ is a common divisor of $a$ and $b$.

(b) Explain why it follows that $\gcd(a, b) = \gcd(b, r)$ when $a$ and $b$ are not both $0$.

(c) Use the Euclidean algorithm to find $\gcd(1365, 595)$, showing each step.

### Solution

(a) Let $d$ divide both $a$ and $b$: $a = d s$ and $b = d t$ for whole numbers $s, t$. Then $r = a - q b = d s - q d t = d(s - q t)$, and $s - qt$ is an integer (it is $r/d \ge 0$), so $d \mid r$. Hence $d$ is a common divisor of $b$ and $r$.

Conversely let $d$ divide both $b$ and $r$: $b = d t$, $r = d u$. Then $a = q b + r = q d t + d u = d(qt + u)$, so $d \mid a$, and $d$ is a common divisor of $a$ and $b$.

(b) By (a), the pairs $(a, b)$ and $(b, r)$ have exactly the same set of common divisors. So the largest element of that set is the same for both: $\gcd(a, b) = \gcd(b, r)$. (The set is finite and non-empty because $1$ is in it and, as $a$ and $b$ are not both $0$, its elements are bounded.)

(c)

$$
\begin{aligned}
1365 &= 2 \times 595 + 175, \\
595 &= 3 \times 175 + 70, \\
175 &= 2 \times 70 + 35, \\
70 &= 2 \times 35 + 0.
\end{aligned}
$$

So $\gcd(1365, 595) = \gcd(595, 175) = \gcd(175, 70) = \gcd(70, 35) = 35$.

### Mark scheme

Part (a), 6 marks:
- 3 marks: first direction. 1 for writing $a$ and $b$ as multiples of $d$; 2 for showing $r = d(s - qt)$.
- 3 marks: second direction, the same way.
- Checking a numerical example earns at most 1 mark for the part.

Part (b), 2 marks:
- 2 marks: the same set of common divisors, so the same greatest one.

Part (c), 4 marks:
- 3 marks: the four division steps correct (1 mark off for each wrong step, minimum 0).
- 1 mark: the answer $35$. A right answer by prime factorisation alone ($1365 = 3 \times 5 \times 7 \times 13$, $595 = 5 \times 7 \times 17$) earns 2 marks for the part.

## 14 · written · 12 marks

Let $a$, $b$, $c$ and $d$ be integers with $b > 0$ and $d > 0$. You may use that $\tfrac{a}{b} < \tfrac{c}{d}$ exactly when $a d < b c$.

(a) Prove that if $\tfrac{a}{b} < \tfrac{c}{d}$, then

$$
\frac{a}{b} < \frac{a + c}{b + d} < \frac{c}{d}.
$$

(b) Hence find a fraction strictly between $\tfrac{5}{8}$ and $\tfrac{2}{3}$, and check by cross-multiplying that it lies between them.

(c) Explain why there is no "next" fraction after $\tfrac{5}{8}$: that is, no fraction $x > \tfrac{5}{8}$ with nothing in between.

### Solution

(a) Since $\tfrac{a}{b} < \tfrac{c}{d}$, we have $ad < bc$. Note $b + d > 0$.

For the left inequality, by the test with denominators $b$ and $b + d$, $\tfrac{a}{b} < \tfrac{a + c}{b + d}$ exactly when $a(b + d) < b(a + c)$, that is $ab + ad < ab + bc$, that is $ad < bc$, which is true.

For the right inequality, $\tfrac{a + c}{b + d} < \tfrac{c}{d}$ exactly when $(a + c) d < (b + d) c$, that is $ad + cd < bc + cd$, that is $ad < bc$, again true. $\blacksquare$

(b) $\tfrac{5 + 2}{8 + 3} = \tfrac{7}{11}$. Check: $\tfrac{5}{8} < \tfrac{7}{11}$ since $5 \times 11 = 55 < 56 = 8 \times 7$; and $\tfrac{7}{11} < \tfrac{2}{3}$ since $7 \times 3 = 21 < 22 = 11 \times 2$.

(c) Suppose $x$ is a fraction with $x > \tfrac{5}{8}$. Write $x = \tfrac{c}{d}$ with $d > 0$. By (a), $\tfrac{5 + c}{8 + d}$ lies strictly between $\tfrac{5}{8}$ and $x$. So for every fraction above $\tfrac{5}{8}$ there is another fraction strictly between, and no fraction can be the next one.

### Mark scheme

Part (a), 7 marks:
- 1 mark: using $ad < bc$, and noting $b + d > 0$ so the test applies.
- 3 marks: the left inequality, reduced correctly to $ad < bc$.
- 3 marks: the right inequality, reduced correctly to $ad < bc$.
- Working that starts from the conclusion and ends at a true statement earns full marks only if each step is reversible and this is said (for example with "exactly when"); otherwise at most 4 marks for the part.

Part (b), 3 marks:
- 1 mark: a correct fraction between ($\tfrac{7}{11}$ or any other correct one).
- 2 marks: both cross-multiplication checks.

Part (c), 2 marks:
- 2 marks: applying (a) to an arbitrary $x > \tfrac{5}{8}$. Showing only that $\tfrac{7}{11}$ is not next earns 1 mark.

## 15 · written · 12 marks

(a) Let $a \ge 0$ and $b \ge 0$. Using the definition of the square root (the number $x \ge 0$ with $x^2 = a$), prove that $\sqrt{a} \times \sqrt{b} = \sqrt{ab}$.

(b) Prove that increasing a positive quantity $A$ by $p\%$, and then decreasing the result by $p\%$, gives a final amount $\tfrac{p^2}{100}\%$ lower than $A$.

(c) A town's population grows by $10\%$ each year for three years. By what percentage has it grown over the three years altogether? Show how you find it.

### Solution

(a) Let $x = \sqrt{a} \times \sqrt{b}$. Since $\sqrt{a} \ge 0$ and $\sqrt{b} \ge 0$, $x \ge 0$. And $x^2 = (\sqrt{a})^2 (\sqrt{b})^2 = a b$, using $(uv)^2 = u^2 v^2$. So $x$ is a number $\ge 0$ whose square is $ab$, which by definition is $\sqrt{ab}$. (The definition picks out one number: if $x, y \ge 0$ and $x^2 = y^2$, then $(x - y)(x + y) = 0$, so $x = y$ or $x + y = 0$, and the latter forces $x = y = 0$.)

(b) An increase by $p\%$ multiplies by $1 + \tfrac{p}{100}$, and a decrease by $p\%$ multiplies by $1 - \tfrac{p}{100}$. So the final amount is

$$
A \left(1 + \tfrac{p}{100}\right)\left(1 - \tfrac{p}{100}\right) = A \left(1 - \tfrac{p^2}{100^2}\right) = A - \tfrac{p^2}{100^2} A.
$$

The fall is $\tfrac{p^2}{100^2} A = \tfrac{1}{100} \cdot \tfrac{p^2}{100} \times A$, that is $\tfrac{p^2}{100}\%$ of $A$. $\blacksquare$

(c) Each year multiplies the population by $1.1$, so three years multiply it by $1.1^3 = 1.331$. That is a growth of $33.1\%$, not $30\%$, because each year's $10\%$ is of a larger number.

### Mark scheme

Part (a), 4 marks:
- 1 mark: noting $\sqrt{a}\sqrt{b} \ge 0$.
- 2 marks: $(\sqrt{a}\sqrt{b})^2 = ab$, with the reason.
- 1 mark: concluding by the definition (one non-negative number with that square). Squaring both sides of the claimed identity and stopping earns at most 2 marks.

Part (b), 5 marks:
- 2 marks: the two multipliers, applied in turn.
- 2 marks: expanding to $A(1 - p^2/10000)$.
- 1 mark: interpreting the fall as $\tfrac{p^2}{100}\%$ of $A$. Checking one value of $p$ only earns at most 1 mark.

Part (c), 3 marks:
- 2 marks: $1.1^3 = 1.331$ (or the year-by-year amounts from a start of $100$: $110$, $121$, $133.1$).
- 1 mark: $33.1\%$. The answer $30\%$ earns nothing.
