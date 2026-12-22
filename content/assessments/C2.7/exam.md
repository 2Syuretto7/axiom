---
title: Ordinary differential equations, final examination
minutes: 180
pass: 50
---

Answer **all** questions. The paper has 100 marks: 40 in Section A and 60 in Section B. The pass mark is 50. No calculator is needed, though one may be used for the decimal answers.

**Section A** (questions 1 to 10) asks for short answers, marked as soon as you hand in. Where an answer is not a whole number you may type it as a decimal.

**Section B** (questions 11 to 15) asks for proofs and explained working. Write in full sentences and justify every step. Type your answers, or write on paper and photograph each page. You may quote any theorem from the course, by name or by statement, unless the question asks you to prove it.

## 1 · number · 4 marks

The solution of $x' = x(1 - x)$ with $x(0) = \frac12$ satisfies $x(t) = \frac{1}{1 + e^{-t}}$. Find $x(\ln 3)$.

Answer: 0.75 ± 0.001

### Why

$e^{-\ln3} = \frac13$, so $x = \frac{1}{1 + \frac13} = \frac34$.

## 2 · choice · 4 marks

The equation $x' = r + x^2$ undergoes which bifurcation at $r = 0$?

- [x] A saddle-node bifurcation
- [ ] A transcritical bifurcation
- [ ] A supercritical pitchfork bifurcation
- [ ] A Hopf bifurcation

### Why

For $r < 0$ there are two fixed points $\pm\sqrt{-r}$, one stable and one unstable; they merge at $r = 0$ and disappear for $r > 0$.

## 3 · number · 4 marks

The linear system $X' = AX$ has $\operatorname{tr}A = -3$ and $\det A = 2$. What is the larger of the two eigenvalues of $A$?

Answer: -1 ± 0.001

### Why

The eigenvalues solve $\lambda^2 + 3\lambda + 2 = 0$, so they are $-1$ and $-2$, and the origin is a stable node.

## 4 · number · 4 marks

Let $A = \begin{pmatrix} 0 & 1 \\ 0 & 0\end{pmatrix}$. The matrix $e^{2A}$ has entries $\begin{pmatrix} 1 & c \\ 0 & 1\end{pmatrix}$. Find $c$.

Answer: 2 ± 0.001

### Why

$A^2 = 0$, so $e^{2A} = I + 2A$.

## 5 · multi · 4 marks

Which of these initial value problems have a unique solution on some interval about $t = 0$?

- [x] $x' = \sin x$, $x(0) = 1$
- [x] $x' = t^2 + x^2$, $x(0) = 0$
- [ ] $x' = 3x^{2/3}$, $x(0) = 0$
- [x] $x' = |x| + 1$, $x(0) = 0$

### Why

The first, second and fourth right-hand sides are Lipschitz in $x$ near the initial point, so Picard's theorem applies. For $x' = 3x^{2/3}$ both $x = 0$ and $x = t^3$ solve the problem.

## 6 · number · 4 marks

The equilibrium $(0, 0)$ of $x' = -y + x(x^2 + y^2)$, $y' = x + y(x^2 + y^2)$ has the Lyapunov-type function $L = x^2 + y^2$. Compute $\dot L$ at the point $(1, 0)$.

Answer: 2 ± 0.001

### Why

$\dot L = 2xx' + 2yy' = 2(x^2 + y^2)^2$, which is $2$ at $(1, 0)$. Since $\dot L > 0$ away from the origin, the origin is unstable, although its linearisation is a centre.

## 7 · number · 4 marks

The Van der Pol oscillator $x'' + \mu(x^2 - 1)x' + x = 0$ has, for small $\mu > 0$, a limit cycle close to a circle. What is its amplitude, to the nearest whole number?

Answer: 2 ± 0.01

### Why

Averaging gives $r' = \frac\mu2r\bigl(1 - \frac{r^2}{4}\bigr)$, which has the stable fixed point $r = 2$.

## 8 · number · 4 marks

Find the Feigenbaum ratio $\delta$ estimated from the first period-doubling values $r_1 = 3$, $r_2 = 3.449$ and $r_3 = 3.544$ of the logistic map, to one decimal place.

Answer: 4.7 ± 0.1

### Why

$\frac{r_2 - r_1}{r_3 - r_2} = \frac{0.449}{0.095} \approx 4.7$, already close to the limiting value $4.669$.

## 9 · number · 4 marks

What is the box dimension of the attractor of the baker's map with $a = \frac14$? Give two decimal places.

Answer: 1.5 ± 0.01

### Why

$1 + \frac{\ln2}{\ln4} = 1 + \frac12 = 1.5$.

## 10 · number · 4 marks

A vector field on the torus $T^2$ has exactly two zeros, one of them a saddle. What is the index of the other?

Answer: 1 ± 0.001

### Why

The indices add up to $\chi(T^2) = 0$, so the other zero has index $0 - (-1) = 1$.

## 11 · written · 12 marks

Consider the linear system
$$
X' = AX, \qquad A = \begin{pmatrix} 1 & 1 \\ 4 & 1\end{pmatrix}.
$$

(a) Find the eigenvalues and eigenvectors of $A$, and classify the equilibrium at the origin.

(b) Find the general solution, and the solution with $X(0) = (1, 0)$.

(c) Compute $e^{tA}$.

(d) Sketch the phase portrait, showing the stable and unstable lines, and describe the behaviour of solutions as $t \to \pm\infty$.

### Solution

(a) $\det(A - \lambda I) = (1 - \lambda)^2 - 4 = 0$ gives $\lambda = 3$ and $\lambda = -1$. For $\lambda = 3$, $(A - 3I)v = 0$ gives $-2v_1 + v_2 = 0$, so $v = (1, 2)$; for $\lambda = -1$, $2v_1 + v_2 = 0$, so $v = (1, -2)$. Real eigenvalues of opposite sign: the origin is a saddle.

(b) $X(t) = c_1e^{3t}(1, 2) + c_2e^{-t}(1, -2)$. With $X(0) = (1, 0)$: $c_1 + c_2 = 1$ and $2c_1 - 2c_2 = 0$, so $c_1 = c_2 = \frac12$ and
$$
X(t) = \Bigl(\tfrac12(e^{3t} + e^{-t}),\ e^{3t} - e^{-t}\Bigr).
$$

(c) The columns of $e^{tA}$ are the solutions with initial values $(1, 0)$ and $(0, 1)$. The second has $c_1 + c_2 = 0$, $2c_1 - 2c_2 = 1$, so $c_1 = \frac14$, $c_2 = -\frac14$, giving $\bigl(\frac14(e^{3t} - e^{-t}), \frac12(e^{3t} + e^{-t})\bigr)$. So
$$
e^{tA} = \begin{pmatrix} \frac12(e^{3t} + e^{-t}) & \frac14(e^{3t} - e^{-t}) \\ e^{3t} - e^{-t} & \frac12(e^{3t} + e^{-t})\end{pmatrix}.
$$

(d) The unstable line is spanned by $(1, 2)$ and the stable line by $(1, -2)$. Solutions on the stable line tend to $0$ as $t \to \infty$; those on the unstable line tend to $0$ as $t \to -\infty$. Every other solution comes in along a direction asymptotic to the stable line as $t \to -\infty$ (from infinity) and leaves asymptotic to the unstable line as $t \to \infty$, on hyperbola-like curves.

### Mark scheme

Part (a), 3 marks:
- 1 mark: eigenvalues.
- 1 mark: eigenvectors.
- 1 mark: saddle.

Part (b), 3 marks:
- 2 marks: general solution.
- 1 mark: particular solution.

Part (c), 3 marks:
- 1 mark: method (columns are solutions from the basis vectors, or diagonalisation).
- 2 marks: correct matrix.

Part (d), 3 marks:
- 1 mark: stable and unstable lines correctly placed.
- 2 marks: correct description of the other orbits and of the limits.

## 12 · written · 12 marks

Let $f: \mathbb R\times\mathbb R^n \to \mathbb R^n$ be continuous, and Lipschitz in $x$ with constant $K$: $|f(t, x) - f(t, y)| \le K|x - y|$.

(a) State Gronwall's inequality.

(b) Let $x(t)$ and $y(t)$ be solutions of $x' = f(t, x)$ on $0 \le t \le T$. Prove that $|x(t) - y(t)| \le |x(0) - y(0)|e^{Kt}$.

(c) Deduce that the initial value problem has at most one solution.

(d) Show by an example that the conclusion of (c) can fail if $f$ is only continuous.

### Solution

(a) If $u$ is continuous and nonnegative on $[0, T]$, $C \ge 0$, $K \ge 0$, and $u(t) \le C + \int_0^tKu(s)\,ds$ for all $t$, then $u(t) \le Ce^{Kt}$.

(b) Writing the equations in integral form, $x(t) - y(t) = x(0) - y(0) + \int_0^t\bigl(f(s, x(s)) - f(s, y(s))\bigr)ds$, so $u(t) = |x(t) - y(t)|$ satisfies $u(t) \le u(0) + \int_0^tKu(s)\,ds$. Gronwall's inequality gives $u(t) \le u(0)e^{Kt}$.

(c) If $x$ and $y$ solve the same initial value problem, $u(0) = 0$, so $u(t) = 0$ for all $t \ge 0$; the same argument with time reversed covers $t \le 0$. So $x = y$.

(d) $x' = 3x^{2/3}$, $x(0) = 0$, with the continuous but not Lipschitz right-hand side $3x^{2/3}$, has the two solutions $x = 0$ and $x = t^3$.

### Mark scheme

Part (a), 3 marks:
- 1 mark: hypotheses.
- 2 marks: conclusion.

Part (b), 4 marks:
- 2 marks: integral form and the Lipschitz estimate.
- 2 marks: application of Gronwall.

Part (c), 2 marks:
- 1 mark: $u(0) = 0$ gives $u \equiv 0$.
- 1 mark: both directions of time.

Part (d), 3 marks:
- 1 mark: a continuous non-Lipschitz example.
- 2 marks: two distinct solutions, verified.

## 13 · written · 12 marks

Consider the system
$$
x' = x - y - x(x^2 + y^2), \qquad y' = x + y - y(x^2 + y^2).
$$

(a) Write the system in polar coordinates.

(b) Show that the circle $r = 1$ is a closed orbit, and that every other solution except the equilibrium tends to it as $t \to \infty$.

(c) Find the linearisation at the origin and classify the equilibrium.

(d) State the Poincaré–Bendixson theorem, and explain how it would give the existence of a closed orbit in the annulus $\frac12 \le r \le 2$ even without solving the equations.

### Solution

(a) $rr' = xx' + yy' = r^2 - r^4$ and $r^2\theta' = xy' - yx' = r^2$, so $r' = r(1 - r^2)$ and $\theta' = 1$.

(b) At $r = 1$, $r' = 0$ and $\theta' = 1$, so the circle is a closed orbit, traversed in time $2\pi$. For $0 < r < 1$, $r' > 0$, and for $r > 1$, $r' < 0$; the equation $r' = r(1 - r^2)$ on the half-line has the stable fixed point $r = 1$, so $r(t) \to 1$ for every $r(0) > 0$, and the orbit spirals onto the circle.

(c) The linearisation at $0$ is $\begin{pmatrix} 1 & -1 \\ 1 & 1\end{pmatrix}$, with eigenvalues $1 \pm i$: an unstable focus.

(d) If a forward orbit stays in a compact region of the plane containing no equilibria, its $\omega$-limit set is a closed orbit. On $r = \frac12$, $r' = \frac12\cdot\frac34 > 0$, and on $r = 2$, $r' = -6 < 0$, so the annulus is positively invariant (a trapping region), and it contains no equilibria since the only equilibrium is the origin. So the $\omega$-limit set of any orbit in it is a closed orbit in the annulus.

### Mark scheme

Part (a), 3 marks:
- 2 marks: $r' = r(1 - r^2)$.
- 1 mark: $\theta' = 1$.

Part (b), 3 marks:
- 1 mark: the circle is an orbit.
- 2 marks: convergence of all other orbits, with the sign argument.

Part (c), 2 marks:
- 1 mark: the Jacobian.
- 1 mark: unstable focus.

Part (d), 4 marks:
- 2 marks: statement of the theorem.
- 2 marks: trapping region and absence of equilibria.

## 14 · written · 12 marks

The Lorenz equations are
$$
x' = \sigma(y - x), \qquad y' = rx - y - xz, \qquad z' = xy - bz,
$$
with $\sigma, r, b > 0$.

(a) Show that the system is invariant under $(x, y, z) \mapsto (-x, -y, z)$, and that the $z$-axis is invariant.

(b) Show that the flow contracts volumes, and find the rate.

(c) Find the equilibria, and show that the origin is globally stable for $r < 1$, using the function $V = \frac{x^2}{\sigma} + y^2 + z^2$.

(d) Explain why the Lorenz system cannot have a repelling fixed point or a repelling closed orbit, and why its attractor has zero volume.

### Solution

(a) Replacing $(x, y, z)$ by $(-x, -y, z)$ changes the signs of $x'$ and $y'$ and leaves $z'$ unchanged, so solutions are taken to solutions. On the $z$-axis, $x = y = 0$ gives $x' = y' = 0$ and $z' = -bz$: solutions starting there stay there.

(b) The divergence is $\frac{\partial x'}{\partial x} + \frac{\partial y'}{\partial y} + \frac{\partial z'}{\partial z} = -\sigma - 1 - b < 0$, so a volume $V(t)$ satisfies $V' = -(\sigma + 1 + b)V$ and shrinks as $e^{-(\sigma + 1 + b)t}$.

(c) Equilibria: $y = x$, $x(r - 1 - z) = 0$ and $x^2 = bz$. So the origin, and for $r > 1$ also $C^\pm = \bigl(\pm\sqrt{b(r - 1)}, \pm\sqrt{b(r - 1)}, r - 1\bigr)$. Along solutions,
$$
\tfrac12V' = \tfrac{xx'}{\sigma} + yy' + zz' = (r + 1)xy - x^2 - y^2 - bz^2 = -\Bigl(x - \tfrac{r + 1}{2}y\Bigr)^2 - \Bigl(1 - \bigl(\tfrac{r + 1}{2}\bigr)^2\Bigr)y^2 - bz^2.
$$
For $r < 1$, $\frac{r + 1}{2} < 1$, so $V' < 0$ except at the origin, where $V' = 0$. $V$ is a strict Lyapunov function, defined on all of $\mathbb R^3$ and tending to infinity at infinity, so every solution tends to the origin.

(d) A repelling fixed point or closed orbit would have a small neighbourhood whose volume grows under the flow, contradicting (b). Any bounded attracting set $A$ lies inside a region of finite volume $V_0$ whose images contain $A$, so $\operatorname{vol}A \le V_0e^{-(\sigma + 1 + b)t}$ for all $t$, which forces $\operatorname{vol}A = 0$.

### Mark scheme

Part (a), 2 marks:
- 1 mark: symmetry.
- 1 mark: invariant axis.

Part (b), 2 marks:
- 1 mark: divergence.
- 1 mark: exponential decay of volume.

Part (c), 5 marks:
- 1 mark: equilibria.
- 2 marks: computation of $V'$ and completing the square.
- 2 marks: conclusion of global stability.

Part (d), 3 marks:
- 1 mark: repelling sets excluded.
- 2 marks: zero volume of the attractor.

## 15 · written · 12 marks

This question is about vector fields on the sphere $S^2$, with stereographic charts $u$ and $v = \frac1u$ (as complex coordinates), and the index of an isolated zero.

(a) Show that a field $u' = f(u)$ in the first chart becomes $v' = -v^2f(\frac1v)$ in the second.

(b) For $f(u) = iu$, find the zeros of the field on the sphere and their indices, and check that the indices add up to $2$.

(c) For $f(u) = \bar u$, find the field near the pole $v = 0$, and the indices of its two zeros.

(d) Deduce that every vector field on $S^2$ has a zero, and that a smooth function on $S^2$ with nondegenerate critical points has at least two of them.

### Solution

(a) Differentiating $v = u^{-1}$ along a solution, $v' = -u^{-2}u' = -v^2f(u) = -v^2f(\frac1v)$.

(b) In the $u$-chart, $f = iu$ vanishes only at $u = 0$, where it is the rotation field, a centre of index $1$. In the $v$-chart the field is $-v^2\cdot\frac{i}{v} = -iv$, again a centre at $v = 0$, of index $1$. There are no other zeros, and $1 + 1 = 2$.

(c) $f(u) = \bar u$ is the saddle $(x, -y)$, index $-1$ at $u = 0$. Near the pole, $v' = -v^2\overline{(1/v)} = -\frac{v^2}{\bar v}$. On $v = \varepsilon e^{i\theta}$ this is $-\varepsilon e^{3i\theta}$, which turns $3$ times, so the pole is a zero of index $3$. Again $-1 + 3 = 2$.

(d) By the theorem on the sum of the indices, every field on $S^2$ with isolated zeros has indices adding up to $\chi(S^2) = 2 \ne 0$, so it has a zero; a field with non-isolated zeros has zeros anyway. For a function $f$ with nondegenerate critical points, the gradient field has zeros exactly at the critical points, with index $+1$ at maxima and minima and $-1$ at saddles, so $m_0 - m_1 + m_2 = 2$; in particular $m_0 + m_2 \ge 2$. (Directly: $f$ attains a maximum and a minimum on the compact sphere, and they are distinct unless $f$ is constant, which has degenerate critical points.)

### Mark scheme

Part (a), 2 marks:
- 2 marks: the derivative of $v = \frac1u$ and the formula.

Part (b), 3 marks:
- 1 mark: zero and index in the first chart.
- 1 mark: the transformed field and its index.
- 1 mark: check of the sum.

Part (c), 4 marks:
- 1 mark: index $-1$ at $u = 0$.
- 1 mark: the field $-\frac{v^2}{\bar v}$.
- 2 marks: index $3$ at the pole.

Part (d), 3 marks:
- 1 mark: existence of a zero from the index sum.
- 2 marks: the count of critical points.
