---
title: Linear algebra I, final examination
minutes: 180
pass: 50
---

Answer **all** questions. The paper has 100 marks: 40 in Section A and 60 in Section B. The pass mark is 50. No calculator is needed or expected.

**Section A** (questions 1 to 10) asks for short answers, marked as soon as you hand in. Where an answer is not a whole number you may type it as a decimal or as $a/b$.

**Section B** (questions 11 to 15) asks for proofs and explained working. Write in full sentences and justify every step. Type your answers, or write on paper and photograph each page. You may quote any theorem from the course, by name or by statement, unless the question asks you to prove it.

## 1 · number · 4 marks

What is the rank of $\begin{bmatrix} 1 & 2 & 3 \\ 2 & 4 & 6 \\ 1 & 1 & 1 \end{bmatrix}$?

Answer: 2

### Why

Row $2$ is twice row $1$. Rows $1$ and $3$ are independent, since $(1, 1, 1)$ is not a multiple of $(1, 2, 3)$. Elimination leaves two pivots.

## 2 · number · 4 marks

A $3 \times 5$ matrix has rank $2$. What is the dimension of its left nullspace?

Answer: 1

### Why

The left nullspace $N(A^{\mathsf T})$ lies in $\mathbb R^m = \mathbb R^3$ and has dimension $m - r = 3 - 2 = 1$. (The nullspace has dimension $n - r = 3$.)

## 3 · number · 4 marks

What is the determinant of $\begin{bmatrix} 2 & 1 & 0 \\ 1 & 2 & 1 \\ 0 & 1 & 2 \end{bmatrix}$?

Answer: 4

### Why

Expanding along the first row: $2(4 - 1) - 1(2 - 0) + 0 = 6 - 2 = 4$. The pivots are $2$, $\frac32$, $\frac43$, with product $4$.

## 4 · number · 4 marks

The projection of $\mathbf b = (1, 2, 2)$ onto the line through $\mathbf a = (1, 1, 0)$ is $\mathbf p = (p_1, p_2, p_3)$. What is $p_1$?

Answer: 1.5

### Why

$\mathbf p = \dfrac{\mathbf a^{\mathsf T}\mathbf b}{\mathbf a^{\mathsf T}\mathbf a}\mathbf a = \dfrac32(1, 1, 0)$, so $p_1 = \frac32$. The error $\mathbf b - \mathbf p = (-\frac12, \frac12, 2)$ is perpendicular to $\mathbf a$.

## 5 · number · 4 marks

The best least squares line $C + Dt$ through the points $(0, 6)$, $(1, 0)$, $(2, 0)$ has slope $D$. What is $D$?

Answer: -3

### Why

The normal equations are $\begin{bmatrix} 3 & 3 \\ 3 & 5 \end{bmatrix}\begin{bmatrix} C \\ D \end{bmatrix} = \begin{bmatrix} 6 \\ 0 \end{bmatrix}$, with solution $C = 5$, $D = -3$.

## 6 · number · 4 marks

The Markov matrix $A = \begin{bmatrix} 0.8 & 0.3 \\ 0.2 & 0.7 \end{bmatrix}$ has a steady state $\mathbf u_\infty = (a, 1 - a)$ with $A\mathbf u_\infty = \mathbf u_\infty$. What is $a$?

Answer: 0.6

### Why

$(A - I)\mathbf u = \mathbf 0$ gives $-0.2a + 0.3(1 - a) = 0$, so $0.5a = 0.3$ and $a = 0.6$. The other eigenvalue is $0.5$, so every starting vector with components adding to $1$ approaches $(0.6, 0.4)$.

## 7 · number · 4 marks

What is the largest eigenvalue of $\begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}^{10}$?

Answer: 59049

### Why

The eigenvalues of $\begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$ are $3$ and $1$, so those of its tenth power are $3^{10} = 59049$ and $1$.

## 8 · number · 4 marks

What is $\sigma_1^2$, the square of the largest singular value of $\begin{bmatrix} 3 & 0 \\ 4 & 5 \end{bmatrix}$?

Answer: 45

### Why

$A^{\mathsf T}A = \begin{bmatrix} 25 & 20 \\ 20 & 25 \end{bmatrix}$ has eigenvalues $45$ and $5$. As a check, $\sigma_1\sigma_2 = \sqrt{225} = 15 = |\det A|$.

## 9 · multi · 4 marks

Which of these symmetric matrices are positive definite?

- [x] $\begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$
- [ ] $\begin{bmatrix} 1 & 2 \\ 2 & 1 \end{bmatrix}$
- [x] $\begin{bmatrix} 2 & -1 & 0 \\ -1 & 2 & -1 \\ 0 & -1 & 2 \end{bmatrix}$
- [ ] $\begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix}$

### Why

The first has pivots $2$, $\frac32$. The second has determinant $-3$, so one eigenvalue is negative. The third has pivots $2$, $\frac32$, $\frac43$. The fourth is singular, with eigenvalues $2$ and $0$: positive semidefinite but not definite.

## 10 · number · 4 marks

What is the maximum of $3x + 4y$ subject to $x + 3y \le 12$, $x + 2y \le 9$, $2x + y \le 12$, $x \ge 0$, $y \ge 0$?

Answer: 23

### Why

The corners of the feasible set are $(0, 0)$, $(6, 0)$, $(5, 2)$, $(3, 3)$ and $(0, 4)$, with values $0$, $18$, $23$, $21$ and $16$. A linear function on a polygon is largest at a corner.

## 11 · written · 12 marks

Let
$$
A = \begin{bmatrix} 1 & 2 & 0 & 1 \\ 2 & 4 & 1 & 4 \\ 3 & 6 & 1 & 5 \end{bmatrix}.
$$

(a) Find the reduced row echelon form $R$ of $A$ and the rank of $A$.

(b) Find a basis for each of the four fundamental subspaces of $A$, and check that their dimensions agree with the fundamental theorem.

(c) For which $\mathbf b = (b_1, b_2, b_3)$ does $A\mathbf x = \mathbf b$ have a solution? Find the complete solution when $\mathbf b = (1, 3, 4)$.

### Solution

(a) Subtract $2$ times row $1$ from row $2$ and $3$ times row $1$ from row $3$: the rows become $(1, 2, 0, 1)$, $(0, 0, 1, 2)$, $(0, 0, 1, 2)$. Subtracting row $2$ from row $3$ gives
$$
R = \begin{bmatrix} 1 & 2 & 0 & 1 \\ 0 & 0 & 1 & 2 \\ 0 & 0 & 0 & 0 \end{bmatrix}.
$$
There are two pivots, in columns $1$ and $3$, so the rank is $r = 2$.

(b) Column space: the pivot columns of $A$, $(1, 2, 3)$ and $(0, 1, 1)$, dimension $2$. Row space: the nonzero rows of $R$, $(1, 2, 0, 1)$ and $(0, 0, 1, 2)$, dimension $2$. Nullspace: the special solutions, from the free variables $x_2$ and $x_4$: $(-2, 1, 0, 0)$ and $(-1, 0, -2, 1)$, dimension $n - r = 2$. Left nullspace: row $3$ of $A$ minus rows $1$ and $2$ is zero, so $(-1, -1, 1)$ spans $N(A^{\mathsf T})$, dimension $m - r = 1$. The dimensions $2, 2, 2, 1$ agree with $r$, $r$, $n - r$, $m - r$ for $m = 3$, $n = 4$, $r = 2$.

(c) $A\mathbf x = \mathbf b$ is solvable exactly when $\mathbf b$ is perpendicular to the left nullspace: $b_3 = b_1 + b_2$. For $\mathbf b = (1, 3, 4)$ this holds. Elimination on $[A\ \mathbf b]$ gives $x_1 + 2x_2 + x_4 = 1$ and $x_3 + 2x_4 = 1$. With the free variables zero, $\mathbf x_p = (1, 0, 1, 0)$. The complete solution is
$$
\mathbf x = (1, 0, 1, 0) + s(-2, 1, 0, 0) + t(-1, 0, -2, 1).
$$

### Mark scheme

Part (a), 3 marks:
- 2 marks: correct $R$.
- 1 mark: rank $2$.

Part (b), 5 marks:
- 1 mark each for correct bases of the column space, row space, nullspace and left nullspace.
- 1 mark: the dimension check $r, r, n - r, m - r$.

Part (c), 4 marks:
- 1 mark: the condition $b_3 = b_1 + b_2$, with a reason.
- 1 mark: a particular solution.
- 2 marks: the complete solution as particular plus nullspace.

## 12 · written · 12 marks

Let $A = \begin{bmatrix} 1 & 0 \\ 1 & 1 \\ 1 & 2 \end{bmatrix}$ and $\mathbf b = (6, 0, 0)$.

(a) Apply Gram–Schmidt to the columns of $A$ to find $A = QR$, with $Q$ having orthonormal columns and $R$ upper triangular.

(b) Use $R\hat{\mathbf x} = Q^{\mathsf T}\mathbf b$ to find the least squares solution $\hat{\mathbf x}$ of $A\mathbf x = \mathbf b$.

(c) Find the projection $\mathbf p = A\hat{\mathbf x}$ and the error $\mathbf e = \mathbf b - \mathbf p$, and verify that $\mathbf e$ is perpendicular to both columns of $A$. Explain why this perpendicularity characterises the least squares solution.

### Solution

(a) $\mathbf a_1 = (1, 1, 1)$ has length $\sqrt3$, so $\mathbf q_1 = \frac1{\sqrt3}(1, 1, 1)$. Then $\mathbf a_2 - (\mathbf q_1^{\mathsf T}\mathbf a_2)\mathbf q_1 = (0, 1, 2) - (1, 1, 1) = (-1, 0, 1)$, of length $\sqrt2$, so $\mathbf q_2 = \frac1{\sqrt2}(-1, 0, 1)$. With $\mathbf q_1^{\mathsf T}\mathbf a_1 = \sqrt3$, $\mathbf q_1^{\mathsf T}\mathbf a_2 = \sqrt3$ and $\mathbf q_2^{\mathsf T}\mathbf a_2 = \sqrt2$,
$$
Q = \begin{bmatrix} 1/\sqrt3 & -1/\sqrt2 \\ 1/\sqrt3 & 0 \\ 1/\sqrt3 & 1/\sqrt2 \end{bmatrix}, \qquad R = \begin{bmatrix} \sqrt3 & \sqrt3 \\ 0 & \sqrt2 \end{bmatrix}.
$$

(b) $Q^{\mathsf T}\mathbf b = (6/\sqrt3, -6/\sqrt2) = (2\sqrt3, -3\sqrt2)$. Back substitution: $\sqrt2\hat x_2 = -3\sqrt2$ gives $\hat x_2 = -3$, and $\sqrt3\hat x_1 + \sqrt3(-3) = 2\sqrt3$ gives $\hat x_1 = 5$. So $\hat{\mathbf x} = (5, -3)$: the best line is $5 - 3t$.

(c) $\mathbf p = (5, 2, -1)$ and $\mathbf e = (1, -2, 1)$. Then $\mathbf e \cdot (1, 1, 1) = 0$ and $\mathbf e \cdot (0, 1, 2) = -2 + 2 = 0$. The squared error $\|A\mathbf x - \mathbf b\|^2$ is smallest when $A\mathbf x$ is the point of the column space closest to $\mathbf b$, which is the orthogonal projection: the error must be perpendicular to every column, $A^{\mathsf T}(\mathbf b - A\hat{\mathbf x}) = \mathbf 0$, which is the normal equation $A^{\mathsf T}A\hat{\mathbf x} = A^{\mathsf T}\mathbf b$. By Pythagoras, any other $A\mathbf x$ differs from $\mathbf p$ by a vector in the column space, perpendicular to $\mathbf e$, so it is farther from $\mathbf b$.

### Mark scheme

Part (a), 5 marks:
- 1 mark: $\mathbf q_1$.
- 2 marks: subtracting the projection to get $(-1, 0, 1)$ and normalising.
- 2 marks: correct $R$ (1 mark for the diagonal, 1 for the off-diagonal entry).

Part (b), 3 marks:
- 1 mark: $Q^{\mathsf T}\mathbf b$.
- 2 marks: back substitution to $\hat{\mathbf x} = (5, -3)$. Solving the normal equations instead earns at most 2 marks.

Part (c), 4 marks:
- 1 mark: $\mathbf p$ and $\mathbf e$.
- 1 mark: both perpendicularity checks.
- 2 marks: the explanation through projection or the normal equations, with the Pythagoras argument for minimality.

## 13 · written · 12 marks

Let $A = \begin{bmatrix} 1 & 2 \\ 2 & 1 \end{bmatrix}$.

(a) Find the eigenvalues and unit eigenvectors of $A$, and write $A = Q\Lambda Q^{\mathsf T}$.

(b) Solve $\dfrac{d\mathbf u}{dt} = A\mathbf u$ with $\mathbf u(0) = (1, 0)$. Is the zero solution stable?

(c) Prove that for any real symmetric matrix $S$, eigenvectors belonging to different eigenvalues are orthogonal.

### Solution

(a) $\det(A - \lambda I) = (1 - \lambda)^2 - 4 = 0$ gives $\lambda = 3$ and $\lambda = -1$. For $\lambda = 3$, $(A - 3I)\mathbf x = \mathbf 0$ gives $\mathbf x = (1, 1)$; for $\lambda = -1$, $\mathbf x = (1, -1)$. Normalising,
$$
Q = \frac1{\sqrt2}\begin{bmatrix} 1 & 1 \\ 1 & -1 \end{bmatrix}, \qquad \Lambda = \begin{bmatrix} 3 & 0 \\ 0 & -1 \end{bmatrix}, \qquad A = Q\Lambda Q^{\mathsf T}.
$$

(b) Write $\mathbf u(0) = \frac12(1, 1) + \frac12(1, -1)$. Each eigenvector grows or decays with its own exponential:
$$
\mathbf u(t) = \tfrac12e^{3t}(1, 1) + \tfrac12e^{-t}(1, -1).
$$
Check: $\mathbf u(0) = (1, 0)$, and each term solves the equation since $A\mathbf x = \lambda\mathbf x$. The zero solution is unstable, because the eigenvalue $3$ is positive and the $e^{3t}$ term grows without bound.

(c) Let $S\mathbf x = \lambda\mathbf x$ and $S\mathbf y = \mu\mathbf y$ with $\lambda \ne \mu$. Then $\lambda\mathbf y^{\mathsf T}\mathbf x = \mathbf y^{\mathsf T}S\mathbf x = (S^{\mathsf T}\mathbf y)^{\mathsf T}\mathbf x = (S\mathbf y)^{\mathsf T}\mathbf x = \mu\mathbf y^{\mathsf T}\mathbf x$, using $S^{\mathsf T} = S$. So $(\lambda - \mu)\mathbf y^{\mathsf T}\mathbf x = 0$, and since $\lambda \ne \mu$, $\mathbf y^{\mathsf T}\mathbf x = 0$. $\blacksquare$

### Mark scheme

Part (a), 4 marks:
- 2 marks: the eigenvalues from the characteristic equation.
- 1 mark: the eigenvectors.
- 1 mark: normalising and writing $Q\Lambda Q^{\mathsf T}$.

Part (b), 4 marks:
- 1 mark: expanding $\mathbf u(0)$ in eigenvectors.
- 2 marks: the solution $\mathbf u(t)$.
- 1 mark: instability, with the reason.

Part (c), 4 marks:
- 2 marks: computing $\mathbf y^{\mathsf T}S\mathbf x$ in two ways, using symmetry.
- 2 marks: concluding orthogonality from $\lambda \ne \mu$.

## 14 · written · 12 marks

Let $A = \begin{bmatrix} 3 & 0 \\ 4 & 5 \end{bmatrix}$.

(a) Find the singular value decomposition $A = U\Sigma V^{\mathsf T}$.

(b) Find the closest rank one matrix to $A$, and the size of the error in the matrix norm.

(c) Prove that for any $m \times n$ matrix $B$, the matrix $B^{\mathsf T}B$ is positive semidefinite, and that it is positive definite exactly when the columns of $B$ are independent.

### Solution

(a) $A^{\mathsf T}A = \begin{bmatrix} 25 & 20 \\ 20 & 25 \end{bmatrix}$ has eigenvalues $45$ and $5$, with unit eigenvectors $\mathbf v_1 = \frac1{\sqrt2}(1, 1)$ and $\mathbf v_2 = \frac1{\sqrt2}(-1, 1)$. So $\sigma_1 = \sqrt{45} = 3\sqrt5$ and $\sigma_2 = \sqrt5$. Then $\mathbf u_i = A\mathbf v_i/\sigma_i$: $A\mathbf v_1 = \frac1{\sqrt2}(3, 9)$, so $\mathbf u_1 = \frac1{\sqrt{10}}(1, 3)$; $A\mathbf v_2 = \frac1{\sqrt2}(-3, 1)$, so $\mathbf u_2 = \frac1{\sqrt{10}}(-3, 1)$. Thus
$$
U = \frac1{\sqrt{10}}\begin{bmatrix} 1 & -3 \\ 3 & 1 \end{bmatrix}, \quad \Sigma = \begin{bmatrix} 3\sqrt5 & 0 \\ 0 & \sqrt5 \end{bmatrix}, \quad V = \frac1{\sqrt2}\begin{bmatrix} 1 & -1 \\ 1 & 1 \end{bmatrix}.
$$
Check: $\sigma_1\sigma_2 = 15 = |\det A|$.

(b) Keep the largest singular value: $A_1 = \sigma_1\mathbf u_1\mathbf v_1^{\mathsf T} = 3\sqrt5 \cdot \frac1{\sqrt{20}}\begin{bmatrix} 1 & 1 \\ 3 & 3 \end{bmatrix} = \begin{bmatrix} 1.5 & 1.5 \\ 4.5 & 4.5 \end{bmatrix}$. The error $A - A_1 = \sigma_2\mathbf u_2\mathbf v_2^{\mathsf T}$ has norm $\sigma_2 = \sqrt5$, and no rank one matrix comes closer (Eckart–Young).

(c) For any $\mathbf x$, $\mathbf x^{\mathsf T}B^{\mathsf T}B\mathbf x = (B\mathbf x)^{\mathsf T}(B\mathbf x) = \|B\mathbf x\|^2 \ge 0$, and $B^{\mathsf T}B$ is symmetric, so it is positive semidefinite. It is positive definite when $\|B\mathbf x\|^2 > 0$ for every $\mathbf x \ne \mathbf 0$, that is when $B\mathbf x = \mathbf 0$ only for $\mathbf x = \mathbf 0$, which says the columns of $B$ are independent. $\blacksquare$

### Mark scheme

Part (a), 6 marks:
- 2 marks: $A^{\mathsf T}A$ and its eigenvalues, giving $\sigma_1, \sigma_2$.
- 1 mark: $V$.
- 2 marks: $U$ from $\mathbf u_i = A\mathbf v_i/\sigma_i$ (or from $AA^{\mathsf T}$ with consistent signs).
- 1 mark: the assembled factorisation.

Part (b), 3 marks:
- 2 marks: $A_1 = \sigma_1\mathbf u_1\mathbf v_1^{\mathsf T}$ computed.
- 1 mark: error norm $\sqrt5$.

Part (c), 3 marks:
- 2 marks: $\mathbf x^{\mathsf T}B^{\mathsf T}B\mathbf x = \|B\mathbf x\|^2$ and symmetry.
- 1 mark: the equivalence with independent columns.

## 15 · written · 12 marks

Consider the linear program: maximise $3x_1 + 4x_2$ subject to
$$
x_1 + 3x_2 \le 12, \qquad x_1 + 2x_2 \le 9, \qquad 2x_1 + x_2 \le 12, \qquad x_1, x_2 \ge 0.
$$

(a) Write the dual problem.

(b) Prove weak duality for this pair: every feasible value of the primal is at most every feasible value of the dual.

(c) The primal optimum is $\mathbf x^* = (5, 2)$. Use complementary slackness to find the dual optimum $\mathbf y^*$, and verify that the two optimal values are equal.

(d) Interpret $y_1^*$ as a shadow price: what happens to the maximum if the first right side, $12$, is increased slightly?

### Solution

(a) With $A = \begin{bmatrix} 1 & 3 \\ 1 & 2 \\ 2 & 1 \end{bmatrix}$, $\mathbf b = (12, 9, 12)$ and $\mathbf c = (3, 4)$, the dual is: minimise $12y_1 + 9y_2 + 12y_3$ subject to $y_1 + y_2 + 2y_3 \ge 3$, $3y_1 + 2y_2 + y_3 \ge 4$ and $\mathbf y \ge \mathbf 0$, that is $\mathbf yA \ge \mathbf c$.

(b) Let $\mathbf x$ be primal feasible and $\mathbf y$ dual feasible. Since $\mathbf x \ge \mathbf 0$ and $\mathbf yA \ge \mathbf c$, we have $\mathbf c\mathbf x \le (\mathbf yA)\mathbf x$. Since $\mathbf y \ge \mathbf 0$ and $A\mathbf x \le \mathbf b$, we have $\mathbf y(A\mathbf x) \le \mathbf y\mathbf b$. So $\mathbf c\mathbf x \le \mathbf yA\mathbf x \le \mathbf y\mathbf b$. $\blacksquare$

(c) At $\mathbf x^* = (5, 2)$ the constraints give $11 < 12$, $9 = 9$, $12 = 12$. The first is loose, so $y_1^* = 0$. Both $x_1^*$ and $x_2^*$ are positive, so both dual constraints are tight: $y_2 + 2y_3 = 3$ and $2y_2 + y_3 = 4$, giving $y_2^* = \frac53$ and $y_3^* = \frac23$. These are nonnegative, so $\mathbf y^* = (0, \frac53, \frac23)$ is dual feasible. Its value is $9 \cdot \frac53 + 12 \cdot \frac23 = 15 + 8 = 23$, and the primal value is $3 \cdot 5 + 4 \cdot 2 = 23$. By weak duality both are optimal.

(d) $y_1^* = 0$: the first constraint is not binding at the optimum, so a small increase in its right side leaves the optimal corner and the maximum $23$ unchanged. (Increasing the second right side by $\delta$ would raise the maximum by about $\frac53\delta$.)

### Mark scheme

Part (a), 2 marks: the dual objective and constraints, including $\mathbf y \ge \mathbf 0$.

Part (b), 3 marks:
- 1 mark each for the two inequalities, with the sign conditions that justify them.
- 1 mark: combining them.

Part (c), 5 marks:
- 1 mark: identifying the loose constraint and $y_1^* = 0$.
- 2 marks: the tight dual constraints and their solution.
- 1 mark: checking dual feasibility.
- 1 mark: equal values $23$ and the conclusion of optimality.

Part (d), 2 marks: the shadow price interpretation with the correct conclusion.
