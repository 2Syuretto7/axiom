---
title: Real analysis II, final examination
minutes: 180
pass: 50
---

Answer **all** questions. The paper has 100 marks: 40 in Section A and 60 in Section B. The pass mark is 50. No calculator is needed, though one may be used for the decimal answers.

**Section A** (questions 1 to 10) asks for short answers, marked as soon as you hand in. Where an answer is not a whole number you may type it as a decimal.

**Section B** (questions 11 to 15) asks for proofs and explained working. Write in full sentences and justify every step. Type your answers, or write on paper and photograph each page. You may quote any theorem from the course, by name or by statement, unless the question asks you to prove it.

## 1 · number · 4 marks

In $\mathbb R^2$ with the taxicab metric $d_1(\mathbf x, \mathbf y) = |x_1 - y_1| + |x_2 - y_2|$, what is the distance from $(1, 2)$ to $(4, -2)$?

Answer: 7

### Why

$|1 - 4| + |2 - (-2)| = 3 + 4 = 7$.

## 2 · multi · 4 marks

Which of these subsets of $\mathbb R^2$ are compact?

- [x] The closed unit disc $\{x^2 + y^2 \le 1\}$
- [x] $\left\{\left(\frac1n, 0\right) : n \ge 1\right\} \cup \{(0, 0)\}$
- [ ] $\left\{\left(x, \sin\frac1x\right) : 0 < x \le 1\right\}$
- [ ] The $x$-axis

### Why

By Heine–Borel, compact means closed and bounded. The first two are. The graph of $\sin\frac1x$ is bounded but not closed (its closure contains the segment $\{0\} \times [-1, 1]$), and the $x$-axis is closed but unbounded.

## 3 · choice · 4 marks

What does the Baire category theorem say?

- [ ] Every complete metric space is compact
- [x] A nonempty complete metric space is not a countable union of nowhere dense sets
- [ ] Every metric space has a completion
- [ ] Every closed subset of a complete metric space is compact

### Why

Equivalently, a countable intersection of dense open sets in a complete metric space is dense. It is the tool behind the existence of continuous nowhere-differentiable functions as the typical case.

## 4 · multi · 4 marks

Which of these subsets of $\mathbb R^2$ (or of $\mathbb R$) are connected?

- [ ] $\mathbb Q$, as a subset of $\mathbb R$
- [ ] $[0, 1] \cup [2, 3]$
- [x] The closure of $\left\{\left(x, \sin\frac1x\right) : 0 < x \le 1\right\}$
- [x] The unit circle

### Why

$\mathbb Q$ splits at any irrational, and the union of two disjoint closed intervals is disconnected. The circle is path-connected. The closed topologist's sine curve is connected (the closure of a connected set), although it is not path-connected.

## 5 · number · 4 marks

What is the total variation of $\sin x$ on $[0, 2\pi]$?

Answer: 4

### Why

$\sin$ rises from $0$ to $1$, falls to $-1$ and rises to $0$, so the variation is $1 + 2 + 1 = 4$. Equivalently $\int_0^{2\pi}|\cos x|\,dx = 4$.

## 6 · number · 4 marks

Let $\alpha(x) = \lfloor x\rfloor$. What is the Riemann–Stieltjes integral $\int_0^3x\,d\alpha(x)$?

Answer: 6

### Why

$\alpha$ is a step function with unit jumps at $1$, $2$ and $3$, and $x$ is continuous there. So the integral is $1 + 2 + 3 = 6$.

## 7 · multi · 4 marks

Which sequences converge uniformly on $[0, 1]$?

- [x] $\frac{x^n}n$
- [ ] $x^n$
- [x] $\frac{\sin nx}n$
- [ ] $\frac{nx}{1 + n^2x^2}$

### Why

The first and third are bounded by $\frac1n$. The limit of $x^n$ is discontinuous at $1$, so convergence cannot be uniform. The last tends to $0$ pointwise but takes the value $\frac12$ at $x = \frac1n$.

## 8 · number · 4 marks

What is the radius of convergence of $\sum_{n \ge 0}(2^n + 3^n)x^n$? Give a decimal.

Answer: 0.3333 ± 0.001

### Why

$(2^n + 3^n)^{1/n} \to 3$, so $R = \frac13$ by the root test.

## 9 · number · 4 marks

The Fourier series of $x^2$ on $[-\pi, \pi]$ is $a_0 + \sum_{n \ge 1}a_n\cos nx$. What is $a_1$?

Answer: -4

### Why

$a_n = \frac{4(-1)^n}{n^2}$, so $a_1 = -4$. At $x = \pi$ this series gives $\sum\frac1{n^2} = \frac{\pi^2}6$.

## 10 · number · 4 marks

What is $\frac{\Gamma(7/2)}{\sqrt\pi}$? Give a decimal.

Answer: 1.875 ± 0.001

### Why

$\Gamma\left(\frac72\right) = \frac52\cdot\frac32\cdot\frac12\Gamma\left(\frac12\right) = \frac{15}8\sqrt\pi$.

## 11 · written · 12 marks

This question is about compactness and continuity. Throughout, $(X, d)$ and $(Y, \rho)$ are metric spaces.

(a) Prove that if $K \subseteq X$ is compact and $f : X \to Y$ is continuous, then $f(K)$ is compact.

(b) Prove that if $X$ is compact and $f : X \to Y$ is continuous, then $f$ is uniformly continuous.

(c) Prove that if $X$ is compact and $f : X \to Y$ is a continuous bijection, then $f^{-1}$ is continuous.

(d) Show that $f(t) = (\cos t, \sin t)$ is a continuous bijection from $[0, 2\pi)$ onto the unit circle whose inverse is not continuous. Which hypothesis of (c) fails?

### Solution

(a) Let $\{V_\alpha\}$ be an open cover of $f(K)$. Each $f^{-1}(V_\alpha)$ is open, since $f$ is continuous, and these sets cover $K$. By compactness, finitely many, $f^{-1}(V_{\alpha_1}), \ldots, f^{-1}(V_{\alpha_n})$, cover $K$. Then $V_{\alpha_1}, \ldots, V_{\alpha_n}$ cover $f(K)$.

(b) Let $\varepsilon > 0$. For each $p \in X$ choose $\delta_p > 0$ with $\rho(f(q), f(p)) < \frac\varepsilon2$ whenever $d(q, p) < \delta_p$. The balls $B\left(p, \frac{\delta_p}2\right)$ cover $X$; choose a finite subcover with centres $p_1, \ldots, p_n$, and let $\delta = \min_i\frac{\delta_{p_i}}2 > 0$. If $d(p, q) < \delta$, pick $i$ with $d(p, p_i) < \frac{\delta_{p_i}}2$. Then $d(q, p_i) < \delta + \frac{\delta_{p_i}}2 \le \delta_{p_i}$, so $\rho(f(p), f(q)) \le \rho(f(p), f(p_i)) + \rho(f(p_i), f(q)) < \varepsilon$.

(c) It suffices to show that $f$ maps closed sets to closed sets, since then $(f^{-1})^{-1}(F) = f(F)$ is closed for each closed $F \subseteq X$. A closed subset $F$ of the compact space $X$ is compact, so $f(F)$ is compact by (a), hence closed in $Y$.

(d) $f$ is continuous, and it is a bijection because each point of the circle is $(\cos t, \sin t)$ for exactly one $t \in [0, 2\pi)$ (Rudin 8.7). The points $f\left(2\pi - \frac1n\right)$ converge to $(1, 0) = f(0)$, but $f^{-1}$ of them is $2\pi - \frac1n$, which does not converge to $0 = f^{-1}(1, 0)$. So $f^{-1}$ is not continuous at $(1, 0)$. The domain $[0, 2\pi)$ is not compact (it is not closed in $\mathbb R$).

### Mark scheme

Part (a), 3 marks:
- 1 mark: preimages of the open sets cover $K$.
- 2 marks: finite subcover and its images cover $f(K)$.

Part (b), 4 marks:
- 1 mark: choice of $\delta_p$ with $\frac\varepsilon2$.
- 2 marks: finite subcover of half-radius balls and the minimum $\delta$.
- 1 mark: triangle inequality argument.

Part (c), 3 marks:
- 1 mark: reduction to closed sets mapping to closed sets.
- 2 marks: closed subset of compact is compact, compact image is closed.

Part (d), 2 marks:
- 1 mark: sequence showing discontinuity of the inverse.
- 1 mark: noncompactness of the domain identified.

## 12 · written · 12 marks

This question is about completeness and fixed points. Let $(X, d)$ be a metric space and $f : X \to X$.

(a) Suppose $X$ is complete and there is $c < 1$ with $d(f(x), f(y)) \le c\,d(x, y)$ for all $x, y$. Prove that $f$ has exactly one fixed point.

(b) Show that the equation $x = \frac12\cos x$ has exactly one real solution.

(c) Let $X = [1, \infty)$ with the usual metric and $f(x) = x + \frac1x$. Show that $|f(x) - f(y)| < |x - y|$ for $x \ne y$, but that $f$ has no fixed point.

(d) Suppose instead that $X$ is compact and $d(f(x), f(y)) < d(x, y)$ whenever $x \ne y$. Prove that $f$ has a fixed point.

### Solution

(a) *Uniqueness.* If $f(p) = p$ and $f(q) = q$, then $d(p, q) = d(f(p), f(q)) \le c\,d(p, q)$, so $d(p, q) = 0$.
*Existence.* Pick $x_0$ and let $x_{n+1} = f(x_n)$. By induction $d(x_{n+1}, x_n) \le c^nd(x_1, x_0)$, so for $m > n$,
$$
d(x_m, x_n) \le \sum_{k=n}^{m-1}c^kd(x_1, x_0) \le \frac{c^n}{1 - c}d(x_1, x_0) \to 0 .
$$
So $(x_n)$ is Cauchy, and converges to some $p$ by completeness. $f$ is continuous (it is Lipschitz), so $f(p) = \lim f(x_n) = \lim x_{n+1} = p$.

(b) Let $g(x) = \frac12\cos x$ on $\mathbb R$, which is complete. By the mean value theorem $|g(x) - g(y)| = \frac12|\sin\xi||x - y| \le \frac12|x - y|$. By (a), $g$ has exactly one fixed point.

(c) For $x \ne y$ in $[1, \infty)$, $f(x) - f(y) = (x - y)\left(1 - \frac1{xy}\right)$, and $0 \le 1 - \frac1{xy} < 1$, so $|f(x) - f(y)| < |x - y|$. A fixed point would satisfy $\frac1x = 0$, which is impossible. (Here $X$ is complete, but no uniform $c < 1$ exists.)

(d) The function $g(x) = d(x, f(x))$ is continuous, as $|g(x) - g(y)| \le d(x, y) + d(f(x), f(y)) \le 2d(x, y)$. Since $X$ is compact, $g$ attains its minimum at some $p$. If $f(p) \ne p$, then $g(f(p)) = d(f(p), f(f(p))) < d(p, f(p)) = g(p)$, contradicting minimality. So $f(p) = p$.

### Mark scheme

Part (a), 5 marks:
- 1 mark: uniqueness.
- 3 marks: the geometric bound and the Cauchy property.
- 1 mark: the limit is a fixed point, using continuity.

Part (b), 2 marks:
- 1 mark: Lipschitz constant $\frac12$ via the mean value theorem.
- 1 mark: completeness of $\mathbb R$ and appeal to (a).

Part (c), 2 marks:
- 1 mark: the strict inequality.
- 1 mark: no fixed point.

Part (d), 3 marks:
- 1 mark: continuity of $d(x, f(x))$.
- 1 mark: minimum attained by compactness.
- 1 mark: contradiction if the minimum is positive.

## 13 · written · 12 marks

This question is about uniform convergence.

(a) Let $f_n : [a, b] \to \mathbb R$ be continuous and suppose $f_n \to f$ uniformly. Prove that $f$ is continuous and that $\int_a^bf_n \to \int_a^bf$.

(b) Let $f_n(x) = 2n^2xe^{-n^2x^2}$ on $[0, 1]$. Show that $f_n \to 0$ pointwise, compute $\lim\int_0^1f_n$, and deduce that the convergence is not uniform.

(c) Show that $F(x) = \sum_{n \ge 1}\frac{\sin nx}{n^3}$ is continuously differentiable on $\mathbb R$, and find $F'$ as a series.

(d) Show that $G(x) = \sum_{n \ge 1}\frac{\sin nx}{n^2}$ is continuous on $\mathbb R$. Explain why the argument of (c) does not show that $G$ is differentiable.

### Solution

(a) Let $x_0 \in [a, b]$ and $\varepsilon > 0$. Choose $N$ with $|f_N - f| < \frac\varepsilon3$ on $[a, b]$, then $\delta$ with $|f_N(x) - f_N(x_0)| < \frac\varepsilon3$ for $|x - x_0| < \delta$. Then $|f(x) - f(x_0)| \le |f(x) - f_N(x)| + |f_N(x) - f_N(x_0)| + |f_N(x_0) - f(x_0)| < \varepsilon$. So $f$ is continuous, hence integrable, and $\left|\int_a^bf_n - \int_a^bf\right| \le (b - a)\sup|f_n - f| \to 0$.

(b) $f_n(0) = 0$. For $x > 0$, $f_n(x) = 2xn^2e^{-n^2x^2} \to 0$, since $n^2e^{-n^2x^2} \to 0$ (exponentials beat powers). But $\int_0^1f_n = \left[-e^{-n^2x^2}\right]_0^1 = 1 - e^{-n^2} \to 1 \ne 0 = \int_0^10$. If the convergence were uniform, (a) would force the limit of the integrals to be $0$. So it is not uniform. (Indeed $f_n\left(\frac1n\right) = 2ne^{-1} \to \infty$.)

(c) The series for $F$ and its termwise derivative $\sum\frac{\cos nx}{n^2}$ are dominated by $\sum\frac1{n^3}$ and $\sum\frac1{n^2}$, so both converge uniformly on $\mathbb R$ by the M-test. By the theorem on differentiating series (Rudin 7.17), $F$ is differentiable with $F'(x) = \sum\frac{\cos nx}{n^2}$, which is continuous by (a), as a uniform limit of continuous functions.

(d) $\left|\frac{\sin nx}{n^2}\right| \le \frac1{n^2}$, so the series converges uniformly by the M-test and $G$ is continuous by (a). The termwise derivative is $\sum\frac{\cos nx}n$, which is not dominated by a convergent series and does not converge uniformly (at $x = 0$ it is the harmonic series, which diverges). So the hypothesis of Rudin 7.17, uniform convergence of the derivatives, fails.

### Mark scheme

Part (a), 4 marks:
- 2 marks: the $\frac\varepsilon3$ argument for continuity.
- 2 marks: the integral estimate.

Part (b), 3 marks:
- 1 mark: pointwise limit.
- 1 mark: integrals tend to $1$.
- 1 mark: conclusion via (a).

Part (c), 3 marks:
- 2 marks: M-test for both series.
- 1 mark: termwise differentiation theorem and continuity of $F'$.

Part (d), 2 marks:
- 1 mark: continuity via the M-test.
- 1 mark: the derivative series fails to converge uniformly, with a reason.

## 14 · written · 12 marks

This question is about power series.

(a) Let $\sum c_nx^n$ have radius of convergence $R > 0$, and let $0 < r < R$. Prove that the series converges uniformly on $[-r, r]$.

(b) Find the radius of convergence of $\sum_{n \ge 1}\frac{n!}{n^n}x^n$.

(c) Let $f(x) = \sum_{n \ge 1}\frac{x^n}{n^2}$. Show that $f$ is continuous on $[-1, 1]$, and that $xf'(x) = -\log(1 - x)$ for $|x| < 1$.

(d) Using Abel's theorem and $\arctan x = \sum_{n \ge 0}\frac{(-1)^nx^{2n+1}}{2n + 1}$ for $|x| < 1$, prove that $\sum_{n \ge 0}\frac{(-1)^n}{2n + 1} = \frac\pi4$.

### Solution

(a) Choose $s$ with $r < s < R$. Since $s < R$, the series $\sum c_ns^n$ converges, so $|c_ns^n| \le M$ for some $M$. For $|x| \le r$, $|c_nx^n| \le M\left(\frac rs\right)^n$, and $\sum\left(\frac rs\right)^n < \infty$. By the M-test the convergence is uniform on $[-r, r]$.

(b) $\frac{a_{n+1}}{a_n} = \frac{(n + 1)!}{(n + 1)^{n+1}}\cdot\frac{n^n}{n!} = \left(\frac n{n + 1}\right)^n \to \frac1e$. By the ratio test the radius is $e$.

(c) $\left|\frac{x^n}{n^2}\right| \le \frac1{n^2}$ on $[-1, 1]$, so the series converges uniformly there and $f$ is continuous. The radius is $1$, and for $|x| < 1$ termwise differentiation gives $f'(x) = \sum_{n \ge 1}\frac{x^{n-1}}n$, so $xf'(x) = \sum_{n \ge 1}\frac{x^n}n = -\log(1 - x)$.

(d) $\sum\frac{(-1)^n}{2n + 1}$ converges by the alternating series test. Abel's theorem, applied to the power series $\sum\frac{(-1)^n}{2n + 1}x^{2n+1}$ (whose coefficients form a convergent series), gives $\sum\frac{(-1)^n}{2n + 1} = \lim_{x \to 1^-}\arctan x = \arctan 1 = \frac\pi4$, by continuity of $\arctan$.

### Mark scheme

Part (a), 4 marks:
- 1 mark: choice of $s$ between $r$ and $R$.
- 1 mark: boundedness of $c_ns^n$.
- 2 marks: geometric domination and the M-test.

Part (b), 2 marks:
- 1 mark: ratio computed.
- 1 mark: radius $e$.

Part (c), 3 marks:
- 1 mark: continuity on $[-1, 1]$ by the M-test.
- 2 marks: termwise differentiation and identification of the logarithm series.

Part (d), 3 marks:
- 1 mark: convergence at $x = 1$.
- 2 marks: correct use of Abel's theorem and the value $\frac\pi4$.

## 15 · written · 12 marks

This question is about Fourier series. Let $f(x) = |x|$ on $[-\pi, \pi]$, extended to have period $2\pi$.

(a) Show that $f(x) = \frac\pi2 - \frac4\pi\sum_{k \ge 1}\frac{\cos(2k - 1)x}{(2k - 1)^2}$ as a formal Fourier series, by computing the coefficients.

(b) Prove that the series converges uniformly on $\mathbb R$ and that its sum is $f$. Deduce $\sum_{k \ge 1}\frac1{(2k - 1)^2} = \frac{\pi^2}8$, and hence $\sum_{n \ge 1}\frac1{n^2} = \frac{\pi^2}6$.

(c) Use Parseval's theorem to show that $\sum_{k \ge 1}\frac1{(2k - 1)^4} = \frac{\pi^4}{96}$, and deduce $\sum_{n \ge 1}\frac1{n^4} = \frac{\pi^4}{90}$.

(d) Explain why the Fourier series of the square wave $\operatorname{sgn}x$ cannot converge uniformly on $\mathbb R$.

### Solution

(a) $f$ is even, so $b_n = 0$. $a_0 = \frac1{2\pi}\int_{-\pi}^\pi|x|\,dx = \frac\pi2$. For $n \ge 1$, $a_n = \frac2\pi\int_0^\pi x\cos nx\,dx = \frac2\pi\left(\left[\frac{x\sin nx}n\right]_0^\pi - \frac1n\int_0^\pi\sin nx\,dx\right) = \frac2\pi\cdot\frac{(-1)^n - 1}{n^2}$, which is $-\frac4{\pi n^2}$ for odd $n$ and $0$ for even $n$.

(b) The terms are bounded by $\frac4{\pi(2k - 1)^2}$, so by the M-test the series converges uniformly to a continuous function $g$. The periodic extension of $|x|$ is continuous and Lipschitz everywhere, so its Fourier series converges to it at every point (Rudin 8.14). So $g = f$. At $x = 0$: $0 = \frac\pi2 - \frac4\pi\sum\frac1{(2k - 1)^2}$, so $\sum\frac1{(2k - 1)^2} = \frac{\pi^2}8$. Writing $S = \sum\frac1{n^2}$, the even terms contribute $\frac S4$, so $S - \frac S4 = \frac{\pi^2}8$ and $S = \frac{\pi^2}6$.

(c) In real form, Parseval reads $\frac1{2\pi}\int_{-\pi}^\pi|f|^2 = a_0^2 + \frac12\sum_{n \ge 1}a_n^2$. The left side is $\frac1\pi\int_0^\pi x^2\,dx = \frac{\pi^2}3$. So $\frac{\pi^2}3 = \frac{\pi^2}4 + \frac12\cdot\frac{16}{\pi^2}\sum\frac1{(2k - 1)^4}$, giving $\sum\frac1{(2k - 1)^4} = \frac{\pi^2}{12}\cdot\frac{\pi^2}8 = \frac{\pi^4}{96}$. With $T = \sum\frac1{n^4}$, the even terms contribute $\frac T{16}$, so $\frac{15T}{16} = \frac{\pi^4}{96}$ and $T = \frac{\pi^4}{90}$.

(d) Each partial sum is continuous, and a uniform limit of continuous functions is continuous. The pointwise limit of the series is $\operatorname{sgn}x$ away from multiples of $\pi$ and $0$ at them, which is discontinuous at $0$. So the convergence cannot be uniform. (The Gibbs phenomenon shows the failure quantitatively: the partial sums overshoot by about $9\%$ of the jump near $0$, for every $N$.)

### Mark scheme

Part (a), 3 marks:
- 1 mark: $b_n = 0$ and $a_0$.
- 2 marks: $a_n$ by integration by parts, with the odd and even cases.

Part (b), 4 marks:
- 1 mark: uniform convergence by the M-test.
- 1 mark: the sum is $f$, citing a pointwise convergence theorem.
- 2 marks: both series evaluated.

Part (c), 3 marks:
- 2 marks: Parseval applied with the correct normalisation.
- 1 mark: deduction of $\frac{\pi^4}{90}$.

Part (d), 2 marks:
- 1 mark: uniform limit of continuous functions is continuous.
- 1 mark: the limit is discontinuous.
