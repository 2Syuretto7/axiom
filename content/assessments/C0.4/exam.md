---
title: Functions, trigonometry and pre-calculus, final examination
minutes: 180
pass: 50
---

Answer **all** questions. The paper has 100 marks: 40 in Section A and 60 in Section B. The pass mark is 50. No calculator is needed or expected.

**Section A** (questions 1 to 10) asks for short answers, marked as soon as you hand in. Where an answer is a fraction you may type it as $a/b$.

**Section B** (questions 11 to 15) asks for proofs and explained working. Write in full sentences and justify every step. Type your answers, or write on paper and photograph each page. You may quote any theorem from the course, by name or by statement, unless the question asks you to prove it.

## 1 · number · 4 marks

The function $f(x) = (x - 1)^3 + 2$ is a bijection from $\mathbb{R}$ to $\mathbb{R}$. What is $f^{-1}(10)$?

Answer: 3

### Why

$f^{-1}(10)$ is the $x$ with $f(x) = 10$: $(x - 1)^3 = 8$, so $x - 1 = 2$ and $x = 3$.

## 2 · number · 4 marks

What is the largest value of $f(x) = -2x^2 + 12x - 7$?

Answer: 11

### Why

In vertex form, $-2x^2 + 12x - 7 = -2(x^2 - 6x) - 7 = -2\big((x - 3)^2 - 9\big) - 7 = -2(x - 3)^2 + 11$. Since $-2(x - 3)^2 \le 0$, the largest value is $11$, at $x = 3$.

## 3 · number · 4 marks

Solve $5^{x + 1} = 125^{x - 1}$.

Answer: 2

### Why

$125^{x - 1} = (5^3)^{x - 1} = 5^{3x - 3}$. As $5^t$ is one-to-one, $x + 1 = 3x - 3$, so $x = 2$.

## 4 · number · 4 marks

Work out $\log_2 24 - \log_2 3$.

Answer: 3

### Why

$\log_2 24 - \log_2 3 = \log_2 \tfrac{24}{3} = \log_2 8 = 3$.

## 5 · choice · 4 marks

A population grows by $5\%$ a year. Roughly how long does it take to double?

- [ ] About $10$ years
- [x] About $14$ years
- [ ] About $20$ years
- [ ] About $40$ years

### Why

The doubling time $T$ has $1.05^T = 2$, so $T = \dfrac{\ln 2}{\ln 1.05}$. Since $\ln(1 + h) \approx h$ for small $h$, $T \approx \tfrac{0.693}{0.05} \approx 14$ (more exactly $14.2$). This is the rule of $70$ (or $72$): $70 \div 5 = 14$. The answer $20$ comes from adding $5\%$ of the *original* each year, which is simple, not compound, growth.

## 6 · number · 4 marks

Given $\cos\theta = \tfrac{1}{3}$, what is $\cos 2\theta$? You may give a fraction such as $3/4$.

Answer: -7/9

### Why

$\cos 2\theta = 2\cos^2\theta - 1 = 2 \cdot \tfrac{1}{9} - 1 = -\tfrac{7}{9}$.

## 7 · number · 4 marks

How many solutions does $\sin x = \tfrac{1}{3}$ have with $0 \le x < 4\pi$?

Answer: 4

### Why

Let $\alpha = \arcsin\tfrac{1}{3}$, which lies in $\left(0, \tfrac{\pi}{2}\right)$. By the general solution, $x = \alpha + 2k\pi$ or $x = \pi - \alpha + 2k\pi$. In $[0, 2\pi)$ that gives $\alpha$ and $\pi - \alpha$, and in $[2\pi, 4\pi)$ two more. So there are $4$: two in each period.

## 8 · number · 4 marks

A triangle has sides $7$, $8$ and $13$. How many degrees is its largest angle?

Answer: 120

### Why

The largest angle $C$ is opposite the longest side $13$. By the cosine rule, $\cos C = \dfrac{7^2 + 8^2 - 13^2}{2 \cdot 7 \cdot 8} = \dfrac{49 + 64 - 169}{112} = \dfrac{-56}{112} = -\dfrac{1}{2}$. So $C = 120°$.

## 9 · number · 4 marks

The infinite series $1 + x + x^2 + x^3 + \dots$ converges to $3$. What is $x$? You may give a fraction such as $3/4$.

Answer: 2/3

### Why

A geometric series with first term $1$ and ratio $x$ converges only when $|x| < 1$, and then its sum is $\tfrac{1}{1 - x}$. So $\tfrac{1}{1 - x} = 3$, $1 - x = \tfrac{1}{3}$, $x = \tfrac{2}{3}$, which does satisfy $|x| < 1$.

## 10 · number · 4 marks

What is $\displaystyle\lim_{n \to \infty} \frac{2^n + 3^n}{3^n}$?

Answer: 1

### Why

$\dfrac{2^n + 3^n}{3^n} = \left(\tfrac{2}{3}\right)^n + 1$. Since $\left|\tfrac{2}{3}\right| < 1$, $\left(\tfrac{2}{3}\right)^n \to 0$ (Theorem 4 of the limits lesson), so the limit is $0 + 1 = 1$.

## 11 · written · 12 marks

(a) Let $f : A \to B$ and $g : B \to C$ both be one-to-one. Prove that $g \circ f$ is one-to-one.

(b) Let $f(x) = x^2 + 4x$, with domain $[-2, \infty)$. Prove that $f$ is one-to-one, find its range, and find a formula for its inverse function. Check your inverse by composing it with $f$.

### Solution

(a) Let $a_1, a_2 \in A$ with $(g \circ f)(a_1) = (g \circ f)(a_2)$, that is $g(f(a_1)) = g(f(a_2))$. Since $g$ is one-to-one, $f(a_1) = f(a_2)$. Since $f$ is one-to-one, $a_1 = a_2$. So $g \circ f$ is one-to-one. $\blacksquare$

(b) Completing the square, $f(x) = (x + 2)^2 - 4$.

*One-to-one.* Suppose $x_1, x_2 \ge -2$ and $f(x_1) = f(x_2)$. Then $(x_1 + 2)^2 = (x_2 + 2)^2$. Both $x_1 + 2$ and $x_2 + 2$ are $\ge 0$, and a non-negative number is the square root of its square, so $x_1 + 2 = x_2 + 2$ and $x_1 = x_2$.

*Range.* For $x \ge -2$, $(x + 2)^2 \ge 0$, so $f(x) \ge -4$. Conversely, for any $y \ge -4$, the number $x = -2 + \sqrt{y + 4}$ is $\ge -2$ and has $f(x) = (\sqrt{y + 4})^2 - 4 = y$. So the range is $[-4, \infty)$.

*Inverse.* From the last step, $f^{-1} : [-4, \infty) \to [-2, \infty)$ is $f^{-1}(y) = -2 + \sqrt{y + 4}$.

*Check.* For $x \ge -2$: $f^{-1}(f(x)) = -2 + \sqrt{(x + 2)^2} = -2 + |x + 2| = -2 + (x + 2) = x$, using $x + 2 \ge 0$. For $y \ge -4$: $f(f^{-1}(y)) = (\sqrt{y + 4})^2 - 4 = y$.

### Mark scheme

Part (a), 3 marks:
- 1 mark: starting from $g(f(a_1)) = g(f(a_2))$.
- 2 marks: using that $g$, then $f$, is one-to-one, in that order.

Part (b), 9 marks:
- 1 mark: vertex form $(x + 2)^2 - 4$.
- 2 marks: one-to-one, using $x + 2 \ge 0$ (an argument that $f$ is increasing on $[-2, \infty)$ is equally good). Without using the restricted domain: 0 marks for this item.
- 2 marks: the range $[-4, \infty)$, with both inclusions (that $f(x) \ge -4$, and that every $y \ge -4$ is reached). Only one inclusion: 1 mark.
- 2 marks: the inverse $-2 + \sqrt{y + 4}$, with the positive root chosen for a reason. Giving $-2 \pm \sqrt{y + 4}$: at most 1 mark.
- 2 marks: both compositions checked, with $|x + 2| = x + 2$ justified. One composition: 1 mark.

## 12 · written · 12 marks

Let $a > 0$ and $b > 0$, both different from $1$. Recall that for $x > 0$, $\log_a x$ is the one number $y$ with $a^y = x$.

(a) Prove that $\log_a (xy) = \log_a x + \log_a y$ for all $x, y > 0$.

(b) Prove the change of base formula: $\log_a x = \dfrac{\log_b x}{\log_b a}$ for every $x > 0$.

(c) Solve $2^x = 3^{x - 1}$ exactly, giving $x$ in terms of natural logarithms.

### Solution

(a) Let $u = \log_a x$ and $v = \log_a y$, so $a^u = x$ and $a^v = y$. By the laws of exponents, $a^{u + v} = a^u a^v = xy$. So $u + v$ is the number whose power of $a$ is $xy$, that is $\log_a (xy) = u + v = \log_a x + \log_a y$. $\blacksquare$

(b) Let $y = \log_a x$, so $a^y = x$. Take $\log_b$ of both sides: $\log_b (a^y) = \log_b x$. By the power law, $\log_b(a^y) = y \log_b a$ (which follows from $b^{y \log_b a} = (b^{\log_b a})^y = a^y$). So $y \log_b a = \log_b x$. Since $a \ne 1$, $\log_b a \ne 0$, and $y = \dfrac{\log_b x}{\log_b a}$. $\blacksquare$

(c) Both sides are positive, so take natural logarithms: $x \ln 2 = (x - 1)\ln 3$. Then $x \ln 3 - x \ln 2 = \ln 3$, so $x(\ln 3 - \ln 2) = \ln 3$, and as $\ln 3 \ne \ln 2$,

$$
x = \frac{\ln 3}{\ln 3 - \ln 2} = \frac{\ln 3}{\ln \tfrac{3}{2}}.
$$

(Numerically about $2.71$.) Since taking logarithms is reversible ($\ln$ is one-to-one), this is the only solution.

### Mark scheme

Part (a), 4 marks:
- 1 mark: naming $u = \log_a x$, $v = \log_a y$ with $a^u = x$, $a^v = y$.
- 2 marks: $a^{u + v} = xy$ by the laws of exponents.
- 1 mark: concluding from the definition (uniqueness of the exponent).

Part (b), 5 marks:
- 1 mark: setting $y = \log_a x$, $a^y = x$.
- 2 marks: taking $\log_b$ and using the power law (quoted or proved).
- 1 mark: noting $\log_b a \ne 0$ because $a \ne 1$.
- 1 mark: concluding.

Part (c), 3 marks:
- 1 mark: taking logarithms of both sides.
- 1 mark: collecting the $x$ terms.
- 1 mark: the exact answer, in any equivalent form. A decimal only: at most 2 marks.

## 13 · written · 12 marks

You may use, for all real $A$ and $B$, the formula $\cos(A - B) = \cos A \cos B + \sin A \sin B$, together with $\cos(-\theta) = \cos\theta$, $\sin(-\theta) = -\sin\theta$, $\cos\left(\tfrac{\pi}{2} - \theta\right) = \sin\theta$ and $\sin\left(\tfrac{\pi}{2} - \theta\right) = \cos\theta$.

(a) Prove that $\cos(A + B) = \cos A\cos B - \sin A \sin B$ and $\sin(A + B) = \sin A \cos B + \cos A \sin B$.

(b) Prove that $\dfrac{\sin 2x}{1 + \cos 2x} = \tan x$ whenever $\cos x \ne 0$.

(c) Find all $x$ with $0 \le x < 2\pi$ such that $\cos 2x = \sin x$.

### Solution

(a) Replace $B$ by $-B$ in the given formula: $\cos(A + B) = \cos A \cos(-B) + \sin A \sin(-B) = \cos A\cos B - \sin A \sin B$.

For the sine,

$$
\sin(A + B) = \cos\left(\tfrac{\pi}{2} - (A + B)\right) = \cos\left(\left(\tfrac{\pi}{2} - A\right) - B\right) = \cos\left(\tfrac{\pi}{2} - A\right)\cos B + \sin\left(\tfrac{\pi}{2} - A\right)\sin B,
$$

which is $\sin A \cos B + \cos A \sin B$. $\blacksquare$

(b) By (a) with $A = B = x$, $\sin 2x = 2\sin x \cos x$ and $\cos 2x = \cos^2 x - \sin^2 x = 2\cos^2 x - 1$ (using $\sin^2 x + \cos^2 x = 1$). So $1 + \cos 2x = 2\cos^2 x$, which is not zero when $\cos x \ne 0$, and

$$
\frac{\sin 2x}{1 + \cos 2x} = \frac{2\sin x\cos x}{2\cos^2 x} = \frac{\sin x}{\cos x} = \tan x. \qquad \blacksquare
$$

(c) Write $\cos 2x = 1 - 2\sin^2 x$. The equation becomes $1 - 2\sin^2 x = \sin x$, that is $2\sin^2 x + \sin x - 1 = 0$, or $(2\sin x - 1)(\sin x + 1) = 0$. So $\sin x = \tfrac{1}{2}$ or $\sin x = -1$.

In $[0, 2\pi)$: $\sin x = \tfrac{1}{2}$ gives $x = \tfrac{\pi}{6}$ and $x = \tfrac{5\pi}{6}$; $\sin x = -1$ gives $x = \tfrac{3\pi}{2}$. So the solutions are $\tfrac{\pi}{6}$, $\tfrac{5\pi}{6}$ and $\tfrac{3\pi}{2}$.

### Mark scheme

Part (a), 5 marks:
- 2 marks: $\cos(A + B)$ by replacing $B$ with $-B$, using the parity of $\cos$ and $\sin$.
- 3 marks: $\sin(A + B)$ via $\cos\left(\tfrac{\pi}{2} - \theta\right)$ (or an equivalent valid route from the given facts). Quoting the addition formulas earns nothing for this part.

Part (b), 3 marks:
- 1 mark: $\sin 2x = 2\sin x\cos x$.
- 1 mark: $1 + \cos 2x = 2\cos^2 x$.
- 1 mark: simplifying to $\tan x$, noting $\cos x \ne 0$.

Part (c), 4 marks:
- 1 mark: rewriting as a quadratic in $\sin x$.
- 1 mark: factorising, $\sin x = \tfrac{1}{2}$ or $-1$.
- 2 marks: all three solutions in the interval. Each missing or extra solution loses 1 mark.

## 14 · written · 12 marks

Let $\triangle ABC$ have sides $a = BC$, $b = CA$, $c = AB$ and angle $C$ at the vertex $C$.

(a) Place $C$ at the origin and $B$ at $(a, 0)$, with $A$ above the $x$-axis. Explain why $A = (b\cos C, b\sin C)$, and use the distance formula to prove the cosine rule, $c^2 = a^2 + b^2 - 2ab\cos C$.

(b) Using the same coordinates, prove that the area of the triangle is $\tfrac{1}{2}ab\sin C$.

(c) A triangle has $a = 5$, $b = 8$ and $C = 60°$. Find $c$ and the area.

### Solution

(a) The point $A$ is at distance $b$ from the origin $C$, and the ray $\overrightarrow{CA}$ makes the angle $C$ with the positive $x$-axis (the ray $\overrightarrow{CB}$), turning anticlockwise since $A$ is above the axis. By the definition of sine and cosine on a circle of radius $b$ (scaling the unit circle by $b$), $A = (b\cos C, b\sin C)$.

By the distance formula,

$$
c^2 = AB^2 = (b\cos C - a)^2 + (b\sin C - 0)^2 = b^2\cos^2 C - 2ab\cos C + a^2 + b^2\sin^2 C.
$$

Since $\cos^2 C + \sin^2 C = 1$, this is $a^2 + b^2 - 2ab\cos C$. $\blacksquare$

(b) Take $\overline{CB}$, of length $a$, as the base. It lies on the $x$-axis, so the height is the $y$-coordinate of $A$, which is $b\sin C > 0$ (as $0 < C < \pi$). So the area is $\tfrac{1}{2} \cdot a \cdot b\sin C$. $\blacksquare$

(c) $c^2 = 25 + 64 - 2 \cdot 5 \cdot 8 \cdot \tfrac{1}{2} = 89 - 40 = 49$, so $c = 7$. The area is $\tfrac{1}{2} \cdot 5 \cdot 8 \cdot \tfrac{\sqrt{3}}{2} = 10\sqrt{3}$.

### Mark scheme

Part (a), 7 marks:
- 2 marks: justifying $A = (b\cos C, b\sin C)$ from the definition of sine and cosine (distance $b$, angle $C$ from the positive $x$-axis).
- 3 marks: the distance formula applied and expanded correctly.
- 2 marks: using $\cos^2 C + \sin^2 C = 1$ to conclude.
- The proof must cover obtuse $C$ too; a proof that drops a perpendicular and treats only acute $C$ earns at most 5 marks.

Part (b), 2 marks:
- 2 marks: base $a$, height $b\sin C$, with the reason that the base lies on the $x$-axis.

Part (c), 3 marks:
- 1 mark: $c = 7$.
- 2 marks: area $10\sqrt{3}$ (1 mark for $\sin 60° = \tfrac{\sqrt{3}}{2}$, 1 for the answer).

## 15 · written · 12 marks

Recall that $a_n \to L$ means: for every $\varepsilon > 0$ there is a whole number $N$ such that $|a_n - L| < \varepsilon$ for every $n \ge N$. You may use the Archimedean property: for every number $x$ there is a whole number greater than $x$.

(a) Prove from the definition that $\dfrac{2n + 1}{n + 3} \to 2$.

(b) Prove that for every number $x \ne 1$ and every whole number $n \ge 1$,

$$
1 + x + x^2 + \dots + x^{n - 1} = \frac{1 - x^n}{1 - x}.
$$

(c) Deduce that if $|x| < 1$ then $\displaystyle\sum_{k = 0}^{\infty} x^k = \frac{1}{1 - x}$. You may quote that $x^n \to 0$ when $|x| < 1$, and the limit laws.

### Solution

(a) For every $n \ge 1$,

$$
\left|\frac{2n + 1}{n + 3} - 2\right| = \left|\frac{2n + 1 - 2n - 6}{n + 3}\right| = \frac{5}{n + 3} < \frac{5}{n}.
$$

Let $\varepsilon > 0$. By the Archimedean property, choose a whole number $N > \tfrac{5}{\varepsilon}$. Then for every $n \ge N$, $\tfrac{5}{n} \le \tfrac{5}{N} < \varepsilon$, so $\left|\tfrac{2n + 1}{n + 3} - 2\right| < \varepsilon$. Hence $\tfrac{2n + 1}{n + 3} \to 2$. $\blacksquare$

(b) Let $S = 1 + x + \dots + x^{n - 1}$. Then $xS = x + x^2 + \dots + x^n$. Subtracting, all terms but two cancel: $S - xS = 1 - x^n$. So $(1 - x)S = 1 - x^n$, and since $x \ne 1$ we may divide: $S = \dfrac{1 - x^n}{1 - x}$. $\blacksquare$

(c) The partial sums of $\sum_{k \ge 0} x^k$ are $S_n = \dfrac{1 - x^n}{1 - x}$ by (b) (note $x \ne 1$ since $|x| < 1$). As $|x| < 1$, $x^n \to 0$, so by the limit laws $S_n \to \dfrac{1 - 0}{1 - x} = \dfrac{1}{1 - x}$. By the definition of the sum of a series, $\sum_{k = 0}^\infty x^k = \dfrac{1}{1 - x}$. $\blacksquare$

### Mark scheme

Part (a), 6 marks:
- 2 marks: simplifying $|a_n - 2|$ to $\tfrac{5}{n + 3}$.
- 1 mark: a simple bound such as $\tfrac{5}{n + 3} < \tfrac{5}{n}$ (or solving $\tfrac{5}{n + 3} < \varepsilon$ directly).
- 2 marks: choosing $N$ in terms of $\varepsilon$, justified by the Archimedean property.
- 1 mark: verifying that every $n \ge N$ works, in the right logical order ("let $\varepsilon > 0$ ... choose $N$ ... then for all $n \ge N$").
- Using the limit laws instead of the definition earns at most 2 marks for the part.

Part (b), 3 marks:
- 2 marks: the multiply-and-subtract argument (or a correct induction).
- 1 mark: dividing by $1 - x$, noting $x \ne 1$.

Part (c), 3 marks:
- 1 mark: identifying the partial sums with (b).
- 1 mark: $x^n \to 0$ and the limit laws.
- 1 mark: concluding by the definition of the sum of a series.
