---
title: "Calculus II: calculus with proofs, final examination"
minutes: 180
pass: 50
---

Answer **all** questions. The paper has 100 marks: 30 in Section A and 70 in Section B. The pass mark is 50. No calculator is needed or expected.

**Section A** (questions 1 to 10) asks for short answers, marked as soon as you hand in. Where an answer is a fraction you may type it as $a/b$.

**Section B** (questions 11 to 16) asks for proofs. Write them as you would in a university examination: full sentences, every step justified, each given and goal clear. Type them, or write on paper and photograph each page. You may quote any theorem from the course, by name or by statement, unless the question asks you to prove it.

## 1 · choice · 3 marks

Which statement says that $f$ is *not* continuous at $a$?

- [x] There is $\varepsilon > 0$ such that for every $\delta > 0$ some $x$ with $|x - a| < \delta$ has $|f(x) - f(a)| \ge \varepsilon$.
- [ ] For every $\varepsilon > 0$ and every $\delta > 0$, some $x$ with $|x - a| < \delta$ has $|f(x) - f(a)| \ge \varepsilon$.
- [ ] There is $\delta > 0$ such that every $x$ with $|x - a| < \delta$ has $|f(x) - f(a)| \ge \varepsilon$.
- [ ] For every $\varepsilon > 0$ there is $\delta > 0$ with $|f(x) - f(a)| \ge \varepsilon$ whenever $|x - a| < \delta$.

### Why

Negate "for every $\varepsilon$ there is $\delta$ such that for all $x$, $|x - a| < \delta$ implies $|f(x) - f(a)| < \varepsilon$": each quantifier flips, and the implication $P \to Q$ becomes $P \land \lnot Q$. The second option demands a bad $x$ for *every* $\varepsilon$, including very large ones, which no bounded function satisfies; it is far stronger than discontinuity.

## 2 · number · 3 marks

What is the least upper bound of $\left\{\dfrac{n}{n + 1} + \dfrac{(-1)^n}{n} \;\middle|\; n = 1, 2, 3, \dots\right\}$? You may type a fraction as $a/b$.

Answer: 7/6

### Why

For even $n$ the term is $\frac{n}{n + 1} + \frac1n = 1 + \frac1n - \frac1{n + 1} = 1 + \frac1{n(n + 1)}$, which decreases as $n$ grows, so the largest even term is at $n = 2$: $1 + \frac16 = \frac76$. Every odd term is $\frac{n}{n + 1} - \frac1n < 1$. So the supremum is $\frac76$, attained at $n = 2$.

## 3 · number · 3 marks

Let $f(x) = x^2\sin\frac1x$ for $x \ne 0$ and $f(0) = 0$. What is $f'(0)$?

Answer: 0

### Why

$\left|\dfrac{f(h)}h\right| = \left|h\sin\frac1h\right| \le |h| \to 0$.

## 4 · number · 3 marks

Evaluate $\displaystyle\lim_{x \to 0}\frac{\log(1 + x) - x}{x^2}$. You may type a fraction as $a/b$.

Answer: -1/2

### Why

$\log(1 + x) = x - \dfrac{x^2}2 + R(x)$ with $\dfrac{R(x)}{x^2} \to 0$, so the quotient tends to $-\dfrac12$. (L'Hôpital twice gives the same.)

## 5 · number · 3 marks

Let $F(x) = \displaystyle\int_0^{\sin x} \sqrt{1 + t^2}\,dt$. What is $F'(0)$?

Answer: 1

### Why

By the first fundamental theorem and the chain rule, $F'(x) = \sqrt{1 + \sin^2x}\cdot\cos x$, which is $1$ at $0$.

## 6 · number · 3 marks

What is the radius of convergence of $\displaystyle\sum_{n=1}^\infty \frac{n!}{n^n}x^n$? Give your answer to three decimal places.

Answer: 2.718 ± 0.001

### Why

$\dfrac{a_{n+1}}{a_n} = \dfrac{(n + 1)!\,n^n}{(n + 1)^{n+1}\,n!} = \left(\dfrac{n}{n + 1}\right)^n \to \dfrac1e$, so the radius is $e \approx 2.718$.

## 7 · multi · 3 marks

Which sequences of functions converge uniformly on $[0, 1]$?

- [x] $f_n(x) = \dfrac{x}{n}$
- [ ] $f_n(x) = x^n$
- [x] $f_n(x) = \dfrac{\sin nx}{n}$
- [ ] $f_n(x) = nxe^{-nx}$

### Why

$\left|\frac xn\right| \le \frac1n$ and $\left|\frac{\sin nx}n\right| \le \frac1n$, uniformly. $x^n$ has a discontinuous limit. $nxe^{-nx} \to 0$ pointwise, but at $x = \frac1n$ it equals $e^{-1}$, so $\sup|f_n| \not\to 0$.

## 8 · number · 3 marks

Let $f(x, y) = x^2y - y^3$. What is the directional derivative of $f$ at $(1, 1)$ in the direction of the unit vector $\left(\frac35, \frac45\right)$? You may type a fraction as $a/b$.

Answer: -2/5

### Why

$\nabla f = (2xy, x^2 - 3y^2) = (2, -2)$ at $(1, 1)$. The derivative is $\frac{6}{5} - \frac85 = -\frac25$.

## 9 · number · 3 marks

The equation $x^3 + y^3 + z^3 + xyz = 4$ defines $z$ as a function of $(x, y)$ near $(1, 1, 1)$. What is $\dfrac{\partial z}{\partial x}$ there?

Answer: -1

### Why

$F_x = 3x^2 + yz = 4$ and $F_z = 3z^2 + xy = 4$ at $(1, 1, 1)$, so $\dfrac{\partial z}{\partial x} = -\dfrac{F_x}{F_z} = -1$.

## 10 · number · 3 marks

Use the divergence theorem to find the outward flux of $\mathbf F = (x, y, z)$ through the surface of the cube $[0, 1]^3$.

Answer: 3

### Why

$\operatorname{div}\mathbf F = 3$, and the cube has volume $1$.

## 11 · written · 10 marks

Prove from the definition that $\displaystyle\lim_{x \to 3} x^2 = 9$.

### Solution

Let $\varepsilon > 0$. Set $\delta = \min\left(1, \dfrac\varepsilon7\right)$, which is positive. Suppose $0 < |x - 3| < \delta$. Since $|x - 3| < 1$, we have $2 < x < 4$, so $|x + 3| < 7$. Then
$$
|x^2 - 9| = |x - 3||x + 3| < \frac\varepsilon7 \cdot 7 = \varepsilon.
$$
So for every $\varepsilon > 0$ there is $\delta > 0$ such that $0 < |x - 3| < \delta$ implies $|x^2 - 9| < \varepsilon$, which is the definition. $\blacksquare$

### Mark scheme

- 1 mark: starting from an arbitrary $\varepsilon > 0$.
- 2 marks: factoring $|x^2 - 9| = |x - 3||x + 3|$.
- 3 marks: bounding $|x + 3|$ by first requiring $|x - 3| < 1$ (or another fixed bound), with the bound justified.
- 3 marks: choosing $\delta$ as a minimum and checking the inequality.
- 1 mark: the conclusion.
- Choosing $\delta = \varepsilon/(x + 3)$, a $\delta$ that depends on $x$, earns at most 4 marks.

## 12 · written · 12 marks

(a) State Rolle's theorem, and use it to prove the mean value theorem.

(b) Prove that if $f'(x) = 0$ for all $x$ in an interval $I$, then $f$ is constant on $I$.

(c) Prove that $|\sin a - \sin b| \le |a - b|$ for all real $a$ and $b$.

### Solution

(a) *Rolle's theorem.* If $f$ is continuous on $[a, b]$, differentiable on $(a, b)$, and $f(a) = f(b)$, then $f'(x) = 0$ for some $x$ in $(a, b)$.

*Mean value theorem.* Let $f$ be continuous on $[a, b]$ and differentiable on $(a, b)$. Define
$$
h(x) = f(x) - \frac{f(b) - f(a)}{b - a}(x - a).
$$
Then $h$ is continuous on $[a, b]$ and differentiable on $(a, b)$, and $h(a) = f(a)$, $h(b) = f(b) - (f(b) - f(a)) = f(a)$. By Rolle's theorem there is $x$ in $(a, b)$ with $0 = h'(x) = f'(x) - \dfrac{f(b) - f(a)}{b - a}$, that is, $f'(x) = \dfrac{f(b) - f(a)}{b - a}$. $\blacksquare$

(b) Let $a < b$ be any two points of $I$. Then $[a, b] \subseteq I$, $f$ is differentiable (hence continuous) there, and by the mean value theorem $f(b) - f(a) = f'(x)(b - a)$ for some $x$ in $(a, b)$. Since $f'(x) = 0$, $f(b) = f(a)$. As $a$ and $b$ were arbitrary, $f$ is constant on $I$. $\blacksquare$

(c) If $a = b$ there is nothing to prove. Otherwise, by the mean value theorem applied to $\sin$ on the interval between $a$ and $b$, $\sin a - \sin b = \cos x\,(a - b)$ for some $x$, and $|\cos x| \le 1$, so $|\sin a - \sin b| \le |a - b|$. $\blacksquare$

### Mark scheme

Part (a), 6 marks:
- 1 mark: a correct statement of Rolle's theorem, with all hypotheses.
- 2 marks: the auxiliary function $h$ (subtracting the chord or the secant line).
- 2 marks: checking $h(a) = h(b)$ and the continuity and differentiability of $h$.
- 1 mark: concluding from $h'(x) = 0$.

Part (b), 3 marks:
- 1 mark: arbitrary points $a < b$ in $I$.
- 2 marks: the mean value theorem applied correctly, and the conclusion.

Part (c), 3 marks:
- 2 marks: the mean value theorem for $\sin$, with $\sin' = \cos$.
- 1 mark: $|\cos x| \le 1$, and handling $a = b$ (or noting the order of $a$ and $b$ does not matter).

## 13 · written · 12 marks

Let $f$ be integrable on $[a, b]$ and define $F(x) = \displaystyle\int_a^x f$ for $x$ in $[a, b]$.

(a) Prove that $F$ is continuous on $[a, b]$.

(b) Prove that if $f$ is continuous at $c$ in $(a, b)$, then $F$ is differentiable at $c$ and $F'(c) = f(c)$.

### Solution

(a) An integrable function is bounded, so there is $M > 0$ with $|f(t)| \le M$ on $[a, b]$. For $x, y$ in $[a, b]$ with $x < y$,
$$
|F(y) - F(x)| = \left|\int_x^y f\right| \le M(y - x).
$$
Given $\varepsilon > 0$, take $\delta = \varepsilon/M$: then $|y - x| < \delta$ gives $|F(y) - F(x)| < \varepsilon$. So $F$ is continuous (indeed uniformly). $\blacksquare$

(b) Let $h \ne 0$ with $c + h$ in $[a, b]$. Then
$$
\frac{F(c + h) - F(c)}h - f(c) = \frac1h\int_c^{c + h}\big(f(t) - f(c)\big)\,dt,
$$
using $\displaystyle\int_c^{c + h} f(c)\,dt = hf(c)$ (which holds for $h < 0$ too, with the convention $\int_c^{c + h} = -\int_{c + h}^c$). Let $\varepsilon > 0$. Since $f$ is continuous at $c$, there is $\delta > 0$ with $|f(t) - f(c)| < \varepsilon$ whenever $|t - c| < \delta$. If $0 < |h| < \delta$, every $t$ between $c$ and $c + h$ satisfies $|t - c| < \delta$, so
$$
\left|\frac{F(c + h) - F(c)}h - f(c)\right| \le \frac1{|h|}\cdot\varepsilon|h| = \varepsilon.
$$
Hence the difference quotient tends to $f(c)$: $F'(c) = f(c)$. $\blacksquare$

### Mark scheme

Part (a), 4 marks:
- 1 mark: noting that $f$ is bounded, by $M$.
- 2 marks: the estimate $|F(y) - F(x)| \le M|y - x|$.
- 1 mark: concluding continuity.

Part (b), 8 marks:
- 2 marks: writing the difference quotient minus $f(c)$ as $\frac1h\int_c^{c + h}(f(t) - f(c))\,dt$.
- 2 marks: using continuity at $c$ to get $\delta$.
- 3 marks: the estimate, valid for $h$ of either sign.
- 1 mark: the conclusion.
- An argument assuming $f$ is continuous on the whole interval and using the mean value theorem for integrals earns at most 5 marks for the part.

## 14 · written · 12 marks

(a) Prove that a bounded increasing sequence $\{a_n\}$ converges to $\sup\{a_n \mid n \ge 1\}$.

(b) Let $a_1 = 1$ and $a_{n+1} = \sqrt{2 + a_n}$. Prove by induction that $1 \le a_n < a_{n+1} < 2$ for all $n$, and deduce that $\{a_n\}$ converges. Find its limit.

### Solution

(a) The set $\{a_n\}$ is non-empty and bounded above, so by the least upper bound property it has a supremum $l$. Let $\varepsilon > 0$. Since $l - \varepsilon$ is not an upper bound, some $a_N > l - \varepsilon$. For $n > N$, $a_n \ge a_N$ because the sequence increases, and $a_n \le l$ because $l$ is an upper bound. So $l - \varepsilon < a_n \le l$, and $|a_n - l| < \varepsilon$. Hence $a_n \to l$. $\blacksquare$

(b) *Claim:* $1 \le a_n < a_{n+1} < 2$ for all $n \ge 1$.

*Base case.* $a_1 = 1$ and $a_2 = \sqrt3$, and $1 \le 1 < \sqrt3 < 2$.

*Inductive step.* Suppose $1 \le a_n < a_{n+1} < 2$. Then $a_{n+1} > 1$, and adding $2$ and taking square roots (an increasing function), $\sqrt{2 + a_n} < \sqrt{2 + a_{n+1}} < \sqrt{4}$, that is $a_{n+1} < a_{n+2} < 2$. So the claim holds for $n + 1$.

So $\{a_n\}$ is increasing and bounded above by $2$, and by (a) it converges, to some $l$ with $1 \le l \le 2$. Since $\sqrt{\ }$ is continuous, $a_{n+1} = \sqrt{2 + a_n} \to \sqrt{2 + l}$, while also $a_{n+1} \to l$. So $l = \sqrt{2 + l}$, $l^2 - l - 2 = 0$, $(l - 2)(l + 1) = 0$, and since $l \ge 1$, $l = 2$. $\blacksquare$

### Mark scheme

Part (a), 5 marks:
- 1 mark: the supremum exists, by the least upper bound property.
- 2 marks: finding $N$ with $a_N > l - \varepsilon$, since $l - \varepsilon$ is not an upper bound.
- 2 marks: using monotonicity and the upper bound to conclude $|a_n - l| < \varepsilon$ for $n > N$.

Part (b), 7 marks:
- 1 mark: base case.
- 3 marks: inductive step, using that the square root is increasing.
- 1 mark: invoking (a).
- 2 marks: finding the limit, justifying the passage to the limit (continuity of $\sqrt{\ }$) and rejecting $-1$.
- Finding $l = 2$ by solving $l = \sqrt{2 + l}$ without first proving convergence earns at most 2 marks for the part.

## 15 · written · 12 marks

Let $f_n$ be continuous on $[a, b]$ for each $n$, and suppose $f_n \to f$ uniformly on $[a, b]$.

(a) Prove that $f$ is continuous on $[a, b]$.

(b) Prove that $\displaystyle\int_a^b f_n \to \int_a^b f$. You may use that $f$ is integrable, since it is continuous.

(c) Give an example of continuous functions $f_n$ on $[0, 1]$ converging pointwise to $0$ with $\displaystyle\int_0^1 f_n = 1$ for every $n$. Justify both claims.

### Solution

(a) Let $c \in [a, b]$ and $\varepsilon > 0$. By uniform convergence choose $n$ with $|f_n(x) - f(x)| < \frac\varepsilon3$ for all $x$ in $[a, b]$. Since $f_n$ is continuous at $c$, choose $\delta > 0$ with $|f_n(x) - f_n(c)| < \frac\varepsilon3$ when $|x - c| < \delta$. Then for such $x$,
$$
|f(x) - f(c)| \le |f(x) - f_n(x)| + |f_n(x) - f_n(c)| + |f_n(c) - f(c)| < \varepsilon.
$$
So $f$ is continuous at $c$. $\blacksquare$

(b) Let $\varepsilon > 0$, and choose $N$ with $|f_n(x) - f(x)| < \dfrac{\varepsilon}{b - a}$ for all $n > N$ and all $x$. Then for $n > N$,
$$
\left|\int_a^b f_n - \int_a^b f\right| \le \int_a^b |f_n - f| \le \frac{\varepsilon}{b - a}(b - a) = \varepsilon. \qquad \blacksquare
$$

(c) Let $f_n$ be the "tent" with $f_n(0) = 0$, $f_n\left(\frac1{2n}\right) = 2n$, $f_n\left(\frac1n\right) = 0$, linear in between, and $f_n = 0$ on $\left[\frac1n, 1\right]$. Each $f_n$ is continuous, and its integral is the area of a triangle with base $\frac1n$ and height $2n$, which is $1$. For $x = 0$, $f_n(0) = 0$ for all $n$. For $x > 0$, once $\frac1n < x$ we have $f_n(x) = 0$. So $f_n \to 0$ pointwise, while $\int_0^1 f_n = 1 \not\to 0 = \int_0^1 0$. (Necessarily the convergence is not uniform: $\sup f_n = 2n$.)

### Mark scheme

Part (a), 5 marks:
- 2 marks: choosing $n$ from uniform convergence, independent of $x$.
- 1 mark: choosing $\delta$ from the continuity of $f_n$ at $c$.
- 2 marks: the three-term ($\varepsilon/3$) estimate and conclusion.
- Choosing $n$ depending on $x$ (only pointwise convergence) earns at most 1 mark.

Part (b), 4 marks:
- 2 marks: choosing $N$ with the bound $\frac\varepsilon{b - a}$, uniformly in $x$.
- 2 marks: the integral estimate.

Part (c), 3 marks:
- 1 mark: a fully specified example.
- 1 mark: checking each integral is $1$.
- 1 mark: checking pointwise convergence to $0$, including at $x = 0$.

## 16 · written · 12 marks

Let $f(x, y) = x^3 + y^3 - 3xy$.

(a) Find all critical points of $f$.

(b) Classify each critical point, justifying your answer with the second-derivative test.

(c) Show that $f$ has no absolute maximum or minimum on $\mathbb{R}^2$.

### Solution

(a) $D_1f = 3x^2 - 3y$ and $D_2f = 3y^2 - 3x$. Both vanish when $y = x^2$ and $x = y^2$, so $x = x^4$, $x(x^3 - 1) = 0$, and $x = 0$ or $x = 1$. The critical points are $(0, 0)$ and $(1, 1)$.

(b) The second partials are $D_{11}f = 6x$, $D_{22}f = 6y$, $D_{12}f = -3$. The Hessian determinant is $\Delta = 36xy - 9$.

At $(0, 0)$: $\Delta = -9 < 0$, so the Hessian has eigenvalues of opposite signs and $(0, 0)$ is a saddle point.

At $(1, 1)$: $\Delta = 27 > 0$ and $D_{11}f = 6 > 0$, so the Hessian is positive definite and $(1, 1)$ is a relative minimum, with $f(1, 1) = -1$.

(c) Along the $x$-axis, $f(x, 0) = x^3$, which tends to $+\infty$ as $x \to \infty$ and to $-\infty$ as $x \to -\infty$. So $f$ is unbounded above and below, and has neither an absolute maximum nor an absolute minimum.

### Mark scheme

Part (a), 4 marks:
- 1 mark: both partial derivatives correct.
- 3 marks: solving the system to find exactly $(0, 0)$ and $(1, 1)$. Missing one loses 2 marks.

Part (b), 5 marks:
- 1 mark: the second partials and the Hessian determinant.
- 2 marks: $(0, 0)$ a saddle, with reason.
- 2 marks: $(1, 1)$ a relative minimum, with reason, and its value.

Part (c), 3 marks:
- 2 marks: exhibiting a path along which $f$ is unbounded in both directions.
- 1 mark: concluding that no absolute extremum exists.
