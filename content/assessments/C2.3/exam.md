---
title: Real analysis I, final examination
minutes: 180
pass: 50
---

Answer **all** questions. The paper has 100 marks: 40 in Section A and 60 in Section B. The pass mark is 50. No calculator is needed, though one may be used for the decimal answers.

**Section A** (questions 1 to 10) asks for short answers, marked as soon as you hand in. Where an answer is not a whole number you may type it as a decimal.

**Section B** (questions 11 to 15) asks for proofs and explained working. Write in full sentences and justify every step. Type your answers, or write on paper and photograph each page. You may quote any theorem from the course, by name or by statement, unless the question asks you to prove it.

## 1 · number · 4 marks

Let $s_n = (-1)^n + \frac1n$. What is $\limsup_{n \to \infty} s_n$?

Answer: 1

### Why

The even terms $1 + \frac1n$ decrease to $1$ and the odd terms tend to $-1$. So $\sup_{k \ge n}s_k$ is $1 + \frac1n$ or $1 + \frac1{n + 1}$, which tends to $1$.

## 2 · choice · 4 marks

Which of these sets is countable?

- [x] The set of algebraic numbers
- [ ] The Cantor set
- [ ] The irrationals in $[0, 1]$
- [ ] The set of all sequences of $0$s and $1$s

### Why

There are countably many integer polynomials and each has finitely many roots. The other three sets are in bijection with $\mathbb{R}$ or with the sequences of $0$s and $1$s, which are uncountable by Cantor's diagonal argument.

## 3 · number · 4 marks

Find $\sum_{n = 1}^\infty \frac{1}{n(n + 1)(n + 2)}$. Give a decimal.

Answer: 0.25 ± 0.0005

### Why

$\frac{1}{n(n + 1)(n + 2)} = \frac12\left(\frac{1}{n(n + 1)} - \frac{1}{(n + 1)(n + 2)}\right)$, so the partial sums telescope to $\frac12\left(\frac12 - \frac{1}{(N + 1)(N + 2)}\right) \to \frac14$.

## 4 · multi · 4 marks

Which series converge?

- [x] $\sum \frac{(-1)^n}{\sqrt n}$
- [x] $\sum \frac{n!}{n^n}$
- [ ] $\sum \frac{1}{n\ln n}$ (from $n = 2$)
- [ ] $\sum \frac{1}{n^{1 + 1/n}}$

### Why

The first converges by the alternating series test. The ratio test gives $\left(\frac{n}{n + 1}\right)^n \to \frac1e < 1$ for the second. The third diverges by the condensation or integral test. In the fourth, $n^{1/n} \to 1$, so the terms are comparable with $\frac1n$ and the series diverges by limit comparison.

## 5 · multi · 4 marks

Which subsets of $\mathbb{R}$ are compact?

- [x] The Cantor set
- [x] $\{0\} \cup \{\frac1n : n \in \mathbb{N}\}$
- [ ] $\mathbb{Q} \cap [0, 1]$
- [ ] $[0, \infty)$

### Why

By Heine–Borel, compact means closed and bounded. The Cantor set is an intersection of closed sets, and the second set contains its only limit point $0$. $\mathbb{Q} \cap [0, 1]$ is not closed, and $[0, \infty)$ is not bounded.

## 6 · choice · 4 marks

On which set is $f(x) = x^2$ uniformly continuous?

- [x] $[0, 10]$
- [ ] $\mathbb{R}$
- [ ] $(0, \infty)$
- [ ] $\mathbb{Q}$

### Why

A continuous function on a compact set is uniformly continuous. On the unbounded sets, $x_n = n$ and $y_n = n + \frac1n$ (or rationals close to these) have $|x_n - y_n| \to 0$ but $|f(x_n) - f(y_n)| \ge 2$.

## 7 · number · 4 marks

Using the Lagrange remainder with $e < 3$, what is the smallest degree $n$ for which the Taylor polynomial of $e^x$ at $0$ is guaranteed to approximate $e$ within $10^{-3}$?

Answer: 6

### Why

The remainder at $x = 1$ is $\frac{e^c}{(n + 1)!}$ with $0 < c < 1$, at most $\frac{3}{(n + 1)!}$. This is below $10^{-3}$ when $(n + 1)! > 3000$, first at $n + 1 = 7$ ($7! = 5040$, while $6! = 720$).

## 8 · number · 4 marks

Find $\lim_{x \to 0}\frac{x - \sin x}{x^3}$. Give a decimal to three places.

Answer: 0.167 ± 0.001

### Why

L'Hôpital three times, or Taylor: $x - \sin x = \frac{x^3}{6} - \frac{x^5}{120} + \cdots$, so the limit is $\frac16 \approx 0.1667$.

## 9 · number · 4 marks

For $f(x) = x^2$ on $[0, 2]$ and the partition into $5$ equal pieces, find $U(f, P) - L(f, P)$. Give a decimal.

Answer: 1.6 ± 0.0005

### Why

$f$ is increasing on $[0, 2]$, so on each piece the difference of supremum and infimum is the increase of $f$ across it. Multiplying by the common width $\frac25$ and adding gives $\frac25\bigl(f(2) - f(0)\bigr) = \frac25 \cdot 4 = 1.6$.

## 10 · multi · 4 marks

Which statements about the generalised Riemann (gauge) integral on $[a, b]$ are true?

- [x] Every derivative on $[a, b]$ is gauge integrable
- [x] Every Riemann integrable function is gauge integrable, with the same integral
- [ ] Every gauge integrable function is bounded
- [ ] If $f$ is gauge integrable, so is $|f|$

### Why

The derivative supplies its own gauge, and a constant gauge reproduces Riemann's definition. But $\frac{1}{\sqrt x}$ is gauge integrable and unbounded, and the derivative of $x\cos\frac\pi x$ is gauge integrable while its absolute value is not.

## 11 · written · 12 marks

This question is about the completeness of $\mathbb{R}$.

(a) State the axiom of completeness. Use it to prove the Archimedean property: for every $x \in \mathbb{R}$ there is $n \in \mathbb{N}$ with $n > x$.

(b) Prove the nested interval property: if $I_1 \supseteq I_2 \supseteq \cdots$ are closed bounded intervals $I_n = [a_n, b_n]$, then $\bigcap_n I_n \ne \varnothing$.

(c) Let $S = \{x \in \mathbb{R} : x \ge 0,\ x^2 < 2\}$ and $\alpha = \sup S$. Prove that $\alpha^2 = 2$.

(d) Show that the nested interval property fails in $\mathbb{Q}$: give nested closed bounded intervals of rationals with no rational point in common.

### Solution

(a) Every nonempty subset of $\mathbb{R}$ that is bounded above has a least upper bound. Suppose $\mathbb{N}$ were bounded above, and let $\alpha = \sup\mathbb{N}$. Then $\alpha - 1$ is not an upper bound, so some $n \in \mathbb{N}$ has $n > \alpha - 1$. But then $n + 1 \in \mathbb{N}$ and $n + 1 > \alpha$, a contradiction. So no $x$ bounds $\mathbb{N}$.

(b) Since $I_m \subseteq I_n$ for $m \ge n$, we have $a_n \le a_m \le b_m \le b_n$. In particular every $b_k$ is an upper bound for $A = \{a_n\}$: for any $n$ and $k$, with $m = \max\{n, k\}$, $a_n \le a_m \le b_m \le b_k$. Let $x = \sup A$. Then $a_n \le x$ for all $n$, and $x \le b_k$ for all $k$ since $b_k$ is an upper bound. So $x \in I_n$ for every $n$.

(c) $S$ is nonempty ($1 \in S$) and bounded above by $2$, so $\alpha$ exists, and $\alpha \ge 1$. If $\alpha^2 < 2$, choose $n$ with $\frac{2\alpha + 1}{n} < 2 - \alpha^2$ (Archimedean). Then $\left(\alpha + \frac1n\right)^2 \le \alpha^2 + \frac{2\alpha + 1}{n} < 2$, so $\alpha + \frac1n \in S$, contradicting that $\alpha$ is an upper bound. If $\alpha^2 > 2$, choose $n$ with $\frac{2\alpha}{n} < \alpha^2 - 2$. Then $\left(\alpha - \frac1n\right)^2 > \alpha^2 - \frac{2\alpha}{n} > 2$, so every $x \in S$ has $x < \alpha - \frac1n$ (as $x^2 < 2 < (\alpha - \frac1n)^2$ and both are non-negative), and $\alpha - \frac1n$ is a smaller upper bound, a contradiction. So $\alpha^2 = 2$.

(d) Let $a_n$ and $b_n$ be the decimal truncations of $\sqrt2$ from below and above: $a_n = \frac{\lfloor 10^n\sqrt2\rfloor}{10^n}$ and $b_n = a_n + 10^{-n}$. The rational intervals $[a_n, b_n] \cap \mathbb{Q}$ are nested and closed in $\mathbb{Q}$, and in $\mathbb{R}$ their intersection is $\{\sqrt2\}$ since $b_n - a_n \to 0$. As $\sqrt2 \notin \mathbb{Q}$, no rational lies in all of them.

### Mark scheme

Part (a), 3 marks:
- 1 mark: correct statement of the axiom.
- 2 marks: the Archimedean property by contradiction using $\alpha - 1$.

Part (b), 3 marks:
- 1 mark: every $b_k$ is an upper bound for the $a_n$, with reason.
- 2 marks: the supremum lies in every interval.

Part (c), 4 marks:
- 2 marks: ruling out $\alpha^2 < 2$ with an explicit choice of $n$.
- 2 marks: ruling out $\alpha^2 > 2$.

Part (d), 2 marks:
- 1 mark: a correct example.
- 1 mark: the reason the intersection contains no rational.

## 12 · written · 12 marks

This question is about sequences.

(a) Prove the monotone convergence theorem: a bounded increasing sequence converges to the supremum of its terms.

(b) Let $x_1 = 1$ and $x_{n + 1} = \sqrt{2 + x_n}$. Prove that $(x_n)$ converges and find its limit.

(c) Prove that every sequence of real numbers has a monotone subsequence, and deduce the Bolzano–Weierstrass theorem.

(d) Prove that every Cauchy sequence converges.

### Solution

(a) Let $(a_n)$ be increasing and bounded, and $s = \sup\{a_n\}$. Given $\varepsilon > 0$, $s - \varepsilon$ is not an upper bound, so $a_N > s - \varepsilon$ for some $N$. For $n \ge N$, $s - \varepsilon < a_N \le a_n \le s$, so $|a_n - s| < \varepsilon$.

(b) By induction $1 \le x_n < 2$: true for $n = 1$, and if $x_n < 2$ then $x_{n + 1} < \sqrt4 = 2$. Also $x_{n + 1} > x_n$: $x_{n + 1}^2 - x_n^2 = 2 + x_n - x_n^2 = (2 - x_n)(1 + x_n) > 0$. By (a) $x_n \to L \in [1, 2]$. Letting $n \to \infty$ in $x_{n + 1}^2 = 2 + x_n$ gives $L^2 = 2 + L$, so $L = 2$ (the other root, $-1$, is excluded).

(c) Call $m$ a peak if $a_m \ge a_n$ for all $n > m$. If there are infinitely many peaks $m_1 < m_2 < \cdots$, then $a_{m_1} \ge a_{m_2} \ge \cdots$ is a decreasing subsequence. Otherwise, let $n_1$ be beyond the last peak. Since $n_1$ is not a peak, some $n_2 > n_1$ has $a_{n_2} > a_{n_1}$; $n_2$ is not a peak either, and so on, giving an increasing subsequence. A bounded sequence therefore has a bounded monotone subsequence, which converges by (a): this is Bolzano–Weierstrass.

(d) A Cauchy sequence is bounded: with $\varepsilon = 1$ there is $N$ such that $|a_n| \le |a_N| + 1$ for $n \ge N$, and finitely many earlier terms are bounded. By (c) some subsequence $a_{n_k} \to L$. Given $\varepsilon > 0$, choose $N$ with $|a_m - a_n| < \frac\varepsilon2$ for $m, n \ge N$, and $k$ with $n_k \ge N$ and $|a_{n_k} - L| < \frac\varepsilon2$. Then for $n \ge N$, $|a_n - L| \le |a_n - a_{n_k}| + |a_{n_k} - L| < \varepsilon$.

### Mark scheme

Part (a), 2 marks:
- 1 mark: use of $s - \varepsilon$ not being an upper bound.
- 1 mark: conclusion.

Part (b), 4 marks:
- 1 mark: boundedness by induction.
- 1 mark: monotonicity.
- 2 marks: identifying the limit, with the negative root excluded.

Part (c), 3 marks:
- 2 marks: the peak argument in both cases.
- 1 mark: deduction of Bolzano–Weierstrass.

Part (d), 3 marks:
- 1 mark: Cauchy sequences are bounded.
- 2 marks: the convergent subsequence forces convergence of the whole sequence.

## 13 · written · 12 marks

This question is about continuity and compactness.

(a) Prove that if $f : K \to \mathbb{R}$ is continuous and $K \subseteq \mathbb{R}$ is compact, then $f(K)$ is compact. Deduce that $f$ attains a maximum on $K$.

(b) Prove that a continuous function on a compact set is uniformly continuous.

(c) Show that $g(x) = \sqrt x$ is uniformly continuous on $[0, \infty)$ but not Lipschitz there.

(d) Show that $h(x) = \sin\frac1x$ is not uniformly continuous on $(0, 1)$.

### Solution

(a) Use sequential compactness. Let $(y_n)$ be a sequence in $f(K)$, with $y_n = f(x_n)$, $x_n \in K$. By compactness a subsequence $x_{n_k} \to x \in K$, and by continuity $y_{n_k} = f(x_{n_k}) \to f(x) \in f(K)$. So $f(K)$ is compact, hence closed and bounded. Its supremum $s$ is finite and is a limit of points of $f(K)$, so it belongs to $f(K)$ because the set is closed: $s = f(c)$ for some $c \in K$.

(b) Suppose $f$ is not uniformly continuous on compact $K$. Then for some $\varepsilon_0 > 0$ and every $n$ there are $x_n, y_n \in K$ with $|x_n - y_n| < \frac1n$ and $|f(x_n) - f(y_n)| \ge \varepsilon_0$. A subsequence $x_{n_k} \to x \in K$, and then $y_{n_k} \to x$ too. By continuity $f(x_{n_k}) - f(y_{n_k}) \to f(x) - f(x) = 0$, contradicting $|f(x_{n_k}) - f(y_{n_k})| \ge \varepsilon_0$.

(c) For $x, y \ge 0$, $|\sqrt x - \sqrt y| \le \sqrt{|x - y|}$: if $x \ge y$, then $\sqrt x \le \sqrt y + \sqrt{x - y}$, as squaring shows. So given $\varepsilon$, $\delta = \varepsilon^2$ works everywhere. It is not Lipschitz: $\frac{\sqrt x - \sqrt0}{x - 0} = \frac{1}{\sqrt x}$ is unbounded as $x \to 0^+$.

(d) Let $x_n = \frac{1}{2n\pi + \pi/2}$ and $y_n = \frac{1}{2n\pi}$. Then $|x_n - y_n| \to 0$, but $h(x_n) = 1$ and $h(y_n) = 0$. So no $\delta$ works for $\varepsilon = \frac12$.

### Mark scheme

Part (a), 4 marks:
- 2 marks: sequential proof that $f(K)$ is compact.
- 2 marks: the maximum is attained, using closedness.

Part (b), 4 marks:
- 1 mark: correct negation of uniform continuity.
- 2 marks: the subsequence argument.
- 1 mark: the contradiction.

Part (c), 2 marks:
- 1 mark: the inequality and $\delta = \varepsilon^2$.
- 1 mark: failure of the Lipschitz condition near $0$.

Part (d), 2 marks:
- 1 mark: correct sequences.
- 1 mark: conclusion.

## 14 · written · 12 marks

This question is about derivatives.

(a) State Rolle's theorem, and use it to prove the mean value theorem.

(b) Prove Darboux's theorem: if $f$ is differentiable on $[a, b]$ and $f'(a) < \alpha < f'(b)$, then $f'(c) = \alpha$ for some $c \in (a, b)$.

(c) Deduce from (b) that the function equal to $0$ on $[-1, 0)$ and $1$ on $[0, 1]$ is not the derivative of any function on $[-1, 1]$.

(d) Let $g(x) = \frac x2 + x^2\sin\frac1x$ for $x \ne 0$ and $g(0) = 0$. Show that $g'(0) = \frac12 > 0$, but that $g$ is not increasing on any interval $(-\delta, \delta)$.

### Solution

(a) Rolle: if $f$ is continuous on $[a, b]$, differentiable on $(a, b)$, and $f(a) = f(b)$, then $f'(c) = 0$ for some $c \in (a, b)$. For the mean value theorem, let $h(x) = f(x) - f(a) - \frac{f(b) - f(a)}{b - a}(x - a)$. Then $h(a) = h(b) = 0$, so $h'(c) = 0$ for some $c$, that is, $f'(c) = \frac{f(b) - f(a)}{b - a}$.

(b) Let $g(x) = f(x) - \alpha x$, differentiable with $g'(a) < 0 < g'(b)$. By the extreme value theorem $g$ attains a minimum on $[a, b]$ at some $c$. Since $g'(a) < 0$, $g(x) < g(a)$ for $x$ slightly greater than $a$, so $c \ne a$; since $g'(b) > 0$, $g(x) < g(b)$ for $x$ slightly less than $b$, so $c \ne b$. At an interior minimum $g'(c) = 0$, that is, $f'(c) = \alpha$.

(c) If this function were $F'$ on $[-1, 1]$, then on $[-1, 0]$ we would have $F'(-1) = 0 < \frac12 < 1 = F'(0)$, and by (b) $F'$ would take the value $\frac12$ somewhere, which it does not.

(d) $\frac{g(h) - g(0)}{h} = \frac12 + h\sin\frac1h \to \frac12$. For $x \ne 0$, $g'(x) = \frac12 + 2x\sin\frac1x - \cos\frac1x$. At $x_n = \frac{1}{2n\pi}$, $g'(x_n) = \frac12 - 1 = -\frac12 < 0$. These points lie in every $(-\delta, \delta)$, and since $g'(x_n) < 0$, $g$ is strictly decreasing near each $x_n$ (it takes values below $g(x_n)$ just to the right). So $g$ is not increasing on any such interval.

### Mark scheme

Part (a), 3 marks:
- 1 mark: statement of Rolle's theorem with hypotheses.
- 2 marks: the auxiliary function and conclusion.

Part (b), 4 marks:
- 1 mark: the auxiliary function $f - \alpha x$.
- 2 marks: the minimum is not at an endpoint, with reasons.
- 1 mark: the interior extremum gives $f'(c) = \alpha$.

Part (c), 2 marks:
- 2 marks: correct application of Darboux's theorem.

Part (d), 3 marks:
- 1 mark: $g'(0) = \frac12$.
- 2 marks: points arbitrarily near $0$ with $g' < 0$, and the conclusion.

## 15 · written · 12 marks

This question is about integration.

(a) Prove that a continuous function on $[a, b]$ is Riemann integrable.

(b) Let $f$ be Riemann integrable on $[a, b]$ and $F(x) = \int_a^x f$. Prove that if $f$ is continuous at $c$, then $F'(c) = f(c)$.

(c) Let $t$ be Thomae's function on $[0, 1]$: $t(\frac pq) = \frac1q$ in lowest terms, $t(0) = 1$, and $t(x) = 0$ for irrational $x$. Prove that $t$ is Riemann integrable with $\int_0^1 t = 0$.

(d) Explain why $f(x) = \frac{1}{\sqrt x}$ (with $f(0) = 0$) is not Riemann integrable on $[0, 1]$, and show that it is gauge integrable with $\int_0^1 f = 2$.

### Solution

(a) $f$ is uniformly continuous on $[a, b]$. Given $\varepsilon > 0$, choose $\delta$ with $|f(x) - f(y)| < \frac{\varepsilon}{b - a}$ when $|x - y| < \delta$, and a partition $P$ with all pieces shorter than $\delta$. On each piece $M_k - m_k < \frac{\varepsilon}{b - a}$ (the extremes are attained), so $U(f, P) - L(f, P) < \varepsilon$. By the integrability criterion $f$ is integrable.

(b) For $h \ne 0$ small, $\frac{F(c + h) - F(c)}{h} - f(c) = \frac1h\int_c^{c + h}\bigl(f(x) - f(c)\bigr)dx$ (with the usual orientation convention for $h < 0$). Given $\varepsilon$, choose $\delta$ with $|f(x) - f(c)| < \varepsilon$ for $|x - c| < \delta$. For $0 < |h| < \delta$, the right side is at most $\frac{1}{|h|} \cdot \varepsilon|h| = \varepsilon$ in absolute value. So $F'(c) = f(c)$.

(c) Every lower sum is $0$, since every piece contains irrationals. Given $\varepsilon > 0$, only finitely many points, say $N$ of them, have $t(x) \ge \frac\varepsilon2$. Choose a partition in which these points lie in pieces of total length less than $\frac{\varepsilon}{2}$ (at most $2N$ pieces, each of length less than $\frac{\varepsilon}{4N}$). On those pieces $M_k \le 1$, contributing less than $\frac\varepsilon2$; on the others $M_k < \frac\varepsilon2$, contributing less than $\frac\varepsilon2$. So $U(t, P) < \varepsilon$, and $U - L < \varepsilon$. Hence $t$ is integrable and $\int_0^1 t = \sup L = 0$.

(d) Riemann integrable functions are bounded, and $f$ is unbounded near $0$. But $F(x) = 2\sqrt x$ is continuous on $[0, 1]$ with $F'(x) = \frac{1}{\sqrt x} = f(x)$ for $x \in (0, 1]$. By the fundamental theorem for the gauge integral with the countable exceptional set $\{0\}$, $f$ is gauge integrable and $\int_0^1 f = F(1) - F(0) = 2$.

### Mark scheme

Part (a), 3 marks:
- 1 mark: uniform continuity invoked.
- 2 marks: the estimate $U - L < \varepsilon$.

Part (b), 3 marks:
- 1 mark: the difference quotient written as an average of $f - f(c)$.
- 2 marks: the estimate and conclusion.

Part (c), 4 marks:
- 1 mark: lower sums are $0$.
- 2 marks: the finitely many large values handled with small pieces.
- 1 mark: conclusion with the value of the integral.

Part (d), 2 marks:
- 1 mark: unboundedness rules out Riemann integrability.
- 1 mark: the fundamental theorem with an exceptional point gives the value $2$.
