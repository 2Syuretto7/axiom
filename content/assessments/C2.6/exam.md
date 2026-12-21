---
title: Multivariable analysis, final examination
minutes: 180
pass: 50
---

Answer **all** questions. The paper has 100 marks: 40 in Section A and 60 in Section B. The pass mark is 50. No calculator is needed, though one may be used for the decimal answers.

**Section A** (questions 1 to 10) asks for short answers, marked as soon as you hand in. Where an answer is not a whole number you may type it as a decimal.

**Section B** (questions 11 to 15) asks for proofs and explained working. Write in full sentences and justify every step. Type your answers, or write on paper and photograph each page. You may quote any theorem from the course, by name or by statement, unless the question asks you to prove it.

## 1 · number · 4 marks

Let $f(x, y) = (x^2 - y^2, 2xy)$. Compute $\det Df(1, 2)$.

Answer: 20

### Why

$Df = \begin{bmatrix}2x & -2y\\ 2y & 2x\end{bmatrix}$, so $\det Df = 4(x^2 + y^2) = 20$ at $(1, 2)$.

## 2 · choice · 4 marks

The function $f(x, y) = x^2 + 3xy + y^2$ has a critical point at the origin. It is

- [ ] a local minimum
- [ ] a local maximum
- [x] a saddle point
- [ ] degenerate, so the second derivative test is inconclusive

### Why

The Hessian is $\begin{bmatrix}2 & 3\\ 3 & 2\end{bmatrix}$, with determinant $-5 < 0$: the quadratic form is indefinite.

## 3 · number · 4 marks

Find the maximum of $x + y$ on the circle $x^2 + y^2 = 2$.

Answer: 2

### Why

Lagrange's condition $(1, 1) = 2\lambda(x, y)$ gives $x = y = \pm1$, and the maximum is at $(1, 1)$.

## 4 · multi · 4 marks

Which of these subsets of $\mathbb R^2$ have measure zero?

- [x] Any countable set
- [x] The graph of a continuous function $f : [0, 1] \to \mathbb R$
- [x] $[0, 1] \times (\mathbb Q \cap [0, 1])$
- [ ] The set of points of $[0, 1]^2$ whose first coordinate is irrational

### Why

The graph is covered by thin rectangles, using uniform continuity. The third set is a countable union of segments, each of measure zero. The last set does not have measure zero: its complement in the square, the points with rational first coordinate, has measure zero, and the square itself does not.

## 5 · number · 4 marks

Compute $\int_{x^2 + y^2 \le 1}e^{x^2 + y^2}$. Give a decimal.

Answer: 5.39819 ± 0.001

### Why

In polar coordinates the integral is $\int_0^{2\pi}\int_0^1e^{r^2}r\,dr\,d\theta = \pi(e - 1)$.

## 6 · number · 4 marks

Compute the $2$-dimensional volume of the parallelogram in $\mathbb R^3$ spanned by $(1, 0, 1)$ and $(0, 1, 1)$. Give a decimal.

Answer: 1.73205 ± 0.001

### Why

$X^{\mathsf T}X = \begin{bmatrix}2 & 1\\ 1 & 2\end{bmatrix}$ has determinant $3$, so $V = \sqrt3$.

## 7 · number · 4 marks

Evaluate $(dx \wedge dz)(v, w)$ for $v = (1, 2, 3)$ and $w = (4, 5, 6)$ in $\mathbb R^3$.

Answer: -6

### Why

It is $\det\begin{bmatrix}v_1 & w_1\\ v_3 & w_3\end{bmatrix} = 1 \cdot 6 - 4 \cdot 3 = -6$.

## 8 · choice · 4 marks

What is $d(x^2y\,dz)$ on $\mathbb R^3$?

- [x] $2xy\,dx \wedge dz + x^2\,dy \wedge dz$
- [ ] $2xy\,dx + x^2\,dy$
- [ ] $2xy\,dz \wedge dx + x^2\,dz \wedge dy$
- [ ] $0$

### Why

$d(f\,dz) = df \wedge dz = (2xy\,dx + x^2\,dy) \wedge dz$.

## 9 · number · 4 marks

Compute the outward flux of $G(x, y, z) = (x, y, z)$ through the sphere of radius $2$ about the origin. Give a decimal.

Answer: 100.53096 ± 0.01

### Why

By the divergence theorem the flux is $\int_B3 = 3 \cdot \frac43\pi \cdot 8 = 32\pi$.

## 10 · number · 4 marks

What is $\dim H^1$ of the plane with two points removed?

Answer: 2

### Why

For $\mathbb R^n$ minus two points, the only nonzero de Rham group is in degree $n - 1$, and it has dimension $2$: one angle form about each point.

## 11 · written · 12 marks

Let $f : \mathbb R^2 \to \mathbb R^2$ be $f(x, y) = (x + y^2, y + x^2)$.

(a) State the inverse function theorem.

(b) Show that $f$ has a smooth inverse on a neighbourhood of $f(0, 0) = (0, 0)$, and compute the derivative of that inverse at $(0, 0)$.

(c) Find the set of points at which $Df$ is not invertible.

(d) Show that $f$ is not one-to-one on $\mathbb R^2$, by finding two distinct points with the same image.

### Solution

(a) Let $A \subseteq \mathbb R^n$ be open and $f : A \to \mathbb R^n$ of class $C^r$, $r \ge 1$. If $Df(a)$ is invertible, then there are open sets $U \ni a$ and $V \ni f(a)$ such that $f$ maps $U$ bijectively onto $V$ and the inverse $g : V \to U$ is of class $C^r$, with $Dg(f(x)) = Df(x)^{-1}$.

(b) $f$ is smooth, and $Df(x, y) = \begin{bmatrix}1 & 2y\\ 2x & 1\end{bmatrix}$, so $Df(0, 0) = I$, which is invertible. By the inverse function theorem $f$ has a smooth local inverse $g$ near $(0, 0)$, and $Dg(0, 0) = Df(0, 0)^{-1} = I$.

(c) $\det Df = 1 - 4xy$, which vanishes exactly on the hyperbola $xy = \frac14$.

(d) $f(1, 0) = (1, 1) = f(0, 1)$. (More generally, $f(x, y) = f(y, x)$ whenever $x + y = 1$.)

### Mark scheme

Part (a), 3 marks:
- 1 mark: hypotheses ($C^r$ on an open set, $Df(a)$ invertible).
- 2 marks: conclusion, including local bijection, $C^r$ inverse and the formula for its derivative.

Part (b), 4 marks:
- 2 marks: computation of $Df$ and $Df(0, 0) = I$.
- 2 marks: application of the theorem and $Dg(0, 0) = I$.

Part (c), 2 marks:
- 1 mark: $\det Df = 1 - 4xy$.
- 1 mark: the hyperbola $xy = \frac14$.

Part (d), 3 marks:
- 2 marks: a correct pair of distinct points with equal images.
- 1 mark: verification.

## 12 · written · 12 marks

(a) Find and classify the critical points of $g(x, y) = x^3 - 3x + y^2$.

(b) Explain why $f(x, y, z) = x + 2y + 2z$ attains a maximum and a minimum on the sphere $S = \{x^2 + y^2 + z^2 = 1\}$.

(c) Use Lagrange multipliers to find these extreme values and the points where they occur. Justify that $S$ is a manifold to which the method applies.

### Solution

(a) $\nabla g = (3x^2 - 3, 2y)$ vanishes at $(1, 0)$ and $(-1, 0)$. The Hessian is $\begin{bmatrix}6x & 0\\ 0 & 2\end{bmatrix}$. At $(1, 0)$ it is $\operatorname{diag}(6, 2)$, positive definite: a strict local minimum, with $g = -2$. At $(-1, 0)$ it is $\operatorname{diag}(-6, 2)$, indefinite: a saddle point.

(b) $S$ is closed and bounded in $\mathbb R^3$, hence compact, and $f$ is continuous, so it attains a maximum and a minimum on $S$ by the extreme value theorem.

(c) $S = \{G = 0\}$ for $G = x^2 + y^2 + z^2 - 1$, and $\nabla G = 2(x, y, z) \neq 0$ on $S$, so $S$ is a $2$-manifold and at an extremum of $f|_S$ there is $\lambda$ with $\nabla f = \lambda\nabla G$. This gives $(1, 2, 2) = 2\lambda(x, y, z)$, so $(x, y, z) = (1, 2, 2)/(2\lambda)$, and $x^2 + y^2 + z^2 = 1$ forces $2\lambda = \pm3$. The candidates are $\pm\frac13(1, 2, 2)$, with $f = \pm3$. The maximum is $3$ at $\frac13(1, 2, 2)$ and the minimum is $-3$ at $-\frac13(1, 2, 2)$.

### Mark scheme

Part (a), 5 marks:
- 2 marks: both critical points.
- 1 mark: Hessian.
- 2 marks: correct classification of each.

Part (b), 2 marks:
- 1 mark: compactness of $S$.
- 1 mark: extreme value theorem.

Part (c), 5 marks:
- 1 mark: $\nabla G \neq 0$ on $S$, so the method applies.
- 2 marks: Lagrange equations solved.
- 2 marks: values $\pm3$ and the points.

## 13 · written · 12 marks

(a) Compute $\int_0^1\int_y^1e^{x^2}\,dx\,dy$, justifying any change in the order of integration.

(b) Using polar coordinates on the discs $x^2 + y^2 \le R^2$, show that $\int_{\mathbb R^2}e^{-(x^2 + y^2)} = \pi$, and deduce $\int_{-\infty}^\infty e^{-x^2}\,dx = \sqrt\pi$. Explain which results from the course you use.

(c) Let $f : [0, 1]^2 \to \mathbb R$ be $1$ at points with both coordinates rational and $0$ elsewhere. Show that $f$ is not integrable.

### Solution

(a) The region is the triangle $T = \{0 \le y \le x \le 1\}$, and $e^{x^2}$ is continuous on it, so by Fubini's theorem the integral over $T$ can be computed in either order. In the other order,

$$
\int_0^1\int_0^xe^{x^2}\,dy\,dx = \int_0^1xe^{x^2}\,dx = \tfrac12(e - 1).
$$

(b) The integrand is positive and continuous, so the improper integral over $\mathbb R^2$ is the limit of the integrals over any exhausting sequence of compact rectifiable sets, here the discs $D_R$. By the change of variables theorem, applied to polar coordinates on $(0, R) \times (0, 2\pi)$ (the omitted set has measure zero),

$$
\int_{D_R}e^{-(x^2 + y^2)} = \int_0^{2\pi}\int_0^Re^{-r^2}r\,dr\,d\theta = \pi(1 - e^{-R^2}) \to \pi.
$$

Exhausting instead by squares $[-R, R]^2$ and using Fubini, the same integral is $\lim_R\big(\int_{-R}^Re^{-x^2}\,dx\big)^2 = I^2$, so $I = \sqrt\pi$, since $I > 0$.

(c) Every rectangle of positive area contains points with both coordinates rational and points with an irrational coordinate, so $f$ is discontinuous at every point of the square. The set of discontinuities is the whole square, which does not have measure zero, so by Lebesgue's criterion $f$ is not integrable. Equivalently, every upper sum is $1$ and every lower sum is $0$.

### Mark scheme

Part (a), 4 marks:
- 1 mark: correct description of the region.
- 1 mark: justification by Fubini's theorem and continuity.
- 2 marks: computation.

Part (b), 5 marks:
- 1 mark: improper integral as a limit over an exhaustion.
- 2 marks: polar coordinates and the value $\pi(1 - e^{-R^2})$.
- 2 marks: the square exhaustion, Fubini, and $I = \sqrt\pi$.

Part (c), 3 marks:
- 1 mark: discontinuity everywhere.
- 2 marks: Lebesgue's criterion (or upper and lower sums).

## 14 · written · 12 marks

(a) State the generalised Stokes theorem for a compact oriented $k$-manifold $M$ in $\mathbb R^n$.

(b) Let $B$ be the closed unit ball in $\mathbb R^3$, oriented naturally, and $\omega = x\,dy \wedge dz$. Compute $\int_{\partial B}\omega$ twice: by Stokes' theorem, and directly by writing $\int_{\partial B}\omega = \int_{\partial B}\lambda\,dA$ for a suitable function $\lambda$, using the symmetry of the sphere.

(c) Deduce from Stokes' theorem that if $M$ is compact without boundary and $\eta$ is exact near $M$, then $\int_M\eta = 0$. Use this to show that

$$
\eta_0 = \frac{x\,dy \wedge dz + y\,dz \wedge dx + z\,dx \wedge dy}{(x^2 + y^2 + z^2)^{3/2}}
$$

is not exact on $\mathbb R^3 - 0$, given that it is closed.

### Solution

(a) If $\omega$ is a $(k-1)$-form on an open set containing $M$ and $\partial M$ carries the induced orientation, then $\int_Md\omega = \int_{\partial M}\omega$, the right side being $0$ when $\partial M$ is empty.

(b) $d\omega = dx \wedge dy \wedge dz$, so by Stokes' theorem and Lemma 38.6, $\int_{\partial B}\omega = v(B) = \frac43\pi$. Directly: the induced orientation of $S^2$ is given by the outward normal $N(p) = p$, and $\omega$ is the flux form of $F = (x, 0, 0)$, so $\lambda = F \cdot N = x^2$. By symmetry $\int_{S^2}x^2\,dA = \int_{S^2}y^2\,dA = \int_{S^2}z^2\,dA$, and their sum is $\int_{S^2}1\,dA = 4\pi$, so $\int_{\partial B}\omega = \frac{4\pi}3$.

(c) If $\eta = d\theta$ near $M$, then $\int_M\eta = \int_Md\theta = \int_{\partial M}\theta = 0$, as $\partial M = \varnothing$. On $S^2$ with the outward orientation, $\eta_0$ is the flux form of $x/\lVert x\rVert^3$, which equals $N$ on $S^2$, so $\lambda = 1$ and $\int_{S^2}\eta_0 = 4\pi \neq 0$. As $S^2$ is compact without boundary, $\eta_0$ is not exact on any open set containing $S^2$, in particular not on $\mathbb R^3 - 0$.

### Mark scheme

Part (a), 3 marks:
- 1 mark: compact oriented manifold and form of the right degree defined near $M$.
- 1 mark: induced orientation of $\partial M$.
- 1 mark: the equation, and the case of empty boundary.

Part (b), 5 marks:
- 2 marks: Stokes computation giving $\frac43\pi$.
- 2 marks: $\lambda = x^2$ with the correct orientation.
- 1 mark: symmetry argument.

Part (c), 4 marks:
- 1 mark: integral of an exact form over a closed manifold vanishes.
- 2 marks: $\int_{S^2}\eta_0 = 4\pi$.
- 1 mark: conclusion.

## 15 · written · 12 marks

(a) State the Poincaré lemma. Show that $\omega = (2xy + z)\,dx + x^2\,dy + x\,dz$ is closed on $\mathbb R^3$, and find $f$ with $df = \omega$.

(b) Show that the angle form $\omega_0 = (-y\,dx + x\,dy)/(x^2 + y^2)$ is closed but not exact on $\mathbb R^2 - 0$. Why does this not contradict the Poincaré lemma?

(c) Prove that there is no smooth map $r : B^2 \to S^1$, defined near the closed unit disc $B^2$, with $r(x) = x$ for $x \in S^1$. You may use $\omega_0$.

(d) Deduce that every smooth map $f : B^2 \to B^2$ has a fixed point. You may assume that the map $r$ you construct is smooth.

### Solution

(a) If $A \subseteq \mathbb R^n$ is open and star-convex, every closed $k$-form on $A$ with $k \ge 1$ is exact. Here $d\omega = 2x\,dy \wedge dx + dz \wedge dx + 2x\,dx \wedge dy + dx \wedge dz = 0$. Integrating, $f = x^2y + xz$, and indeed $df = (2xy + z)\,dx + x^2\,dy + x\,dz$.

(b) $D_x\big(x/(x^2 + y^2)\big) = (y^2 - x^2)/(x^2 + y^2)^2 = D_y\big(-y/(x^2 + y^2)\big)$, so $d\omega_0 = 0$. Pulled back by $t \mapsto (\cos t, \sin t)$, $\omega_0$ becomes $dt$, so its integral round the circle is $2\pi$; the integral of an exact form round a closed curve is $0$. There is no contradiction, because $\mathbb R^2 - 0$ is not star-convex: for any $p$, the segment from $p$ to $-p$ passes through $0$.

(c) Suppose $r$ exists. Shrinking its domain, $r$ maps a neighbourhood $U$ of $B^2$ into $\mathbb R^2 - 0$. Then $r^*\omega_0$ is a closed $1$-form on $U$, since $d(r^*\omega_0) = r^*d\omega_0 = 0$, and its restriction to $S^1$ equals that of $\omega_0$, because $r \circ i = i$ for the inclusion $i : S^1 \to \mathbb R^2$. By Stokes' theorem,

$$
2\pi = \int_{S^1}\omega_0 = \int_{S^1}r^*\omega_0 = \int_{B^2}d(r^*\omega_0) = 0,
$$

a contradiction.

(d) If $f(x) \neq x$ for all $x \in B^2$, let $r(x)$ be the point where the ray from $f(x)$ through $x$ meets $S^1$, namely $r(x) = x + t(x)(x - f(x))$ with $t(x) \ge 0$ the root of $\lVert x + t(x - f(x))\rVert = 1$. Then $r$ maps $B^2$ into $S^1$, and for $\lVert x\rVert = 1$ the root is $t = 0$, so $r(x) = x$. Since $r$ is smooth (as assumed), this contradicts (c). So $f$ has a fixed point.

### Mark scheme

Part (a), 3 marks:
- 1 mark: statement.
- 1 mark: closedness.
- 1 mark: a correct potential.

Part (b), 3 marks:
- 1 mark: closedness.
- 1 mark: integral $2\pi$ and conclusion.
- 1 mark: failure of star-convexity.

Part (c), 4 marks:
- 1 mark: $r^*\omega_0$ closed.
- 1 mark: restriction to $S^1$ equals that of $\omega_0$.
- 2 marks: Stokes and the contradiction.

Part (d), 2 marks:
- 1 mark: construction of $r$ from the rays.
- 1 mark: $r$ fixes $S^1$ and the contradiction.
