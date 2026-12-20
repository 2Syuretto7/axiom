---
title: Linear algebra II, final examination
minutes: 180
pass: 50
---

Answer **all** questions. The paper has 100 marks: 40 in Section A and 60 in Section B. The pass mark is 50. No calculator is needed, though one may be used for the decimal answers.

**Section A** (questions 1 to 10) asks for short answers, marked as soon as you hand in. Where an answer is not a whole number you may type it as a decimal.

**Section B** (questions 11 to 15) asks for proofs and explained working. Write in full sentences and justify every step. Type your answers, or write on paper and photograph each page. You may quote any theorem from the course, by name or by statement, unless the question asks you to prove it.

## 1 · number · 4 marks

Let $V = \mathcal P_5(\mathbb R)$ and $U = \{p \in V : p(1) = p(2) = 0\}$. What is $\dim V/U$?

Answer: 2

### Why

$\dim V = 6$. The map $p \mapsto (p(1), p(2))$ from $V$ onto $\mathbb R^2$ is linear and surjective with null space $U$, so $\dim U = 4$ and $\dim V/U = \dim V - \dim U = 2$.

## 2 · number · 4 marks

A nilpotent operator $N$ on $\mathbb C^7$ has $\dim\operatorname{null}N = 3$, $\dim\operatorname{null}N^2 = 5$ and $N^3 = 0$. How many Jordan blocks of size exactly $3$ does $N$ have?

Answer: 2

### Why

The number of blocks of size at least $k$ is $\dim\operatorname{null}N^k - \dim\operatorname{null}N^{k-1}$: $3$ blocks of size $\ge 1$, $5 - 3 = 2$ of size $\ge 2$, $7 - 5 = 2$ of size $\ge 3$. So the sizes are $3, 3, 1$.

## 3 · number · 4 marks

What is the largest singular value of $\begin{bmatrix} 3 & 0 \\ 4 & 5 \end{bmatrix}$?

Answer: 6.708 ± 0.001

### Why

$A^{\mathsf T}A = \begin{bmatrix} 25 & 20 \\ 20 & 25 \end{bmatrix}$ has eigenvalues $45$ and $5$, so the singular values are $\sqrt{45} = 3\sqrt5 \approx 6.708$ and $\sqrt5$.

## 4 · multi · 4 marks

A $3 \times 3$ complex matrix $A$ has characteristic polynomial $(x - 2)^3$ and minimal polynomial $(x - 2)^2$. Which statements are true?

- [x] Its invariant factors are $x - 2$ and $(x - 2)^2$
- [x] Its Jordan form is $J_2(2) \oplus J_1(2)$
- [x] $\dim\operatorname{null}(A - 2I) = 2$
- [ ] $A$ has a cyclic vector
- [ ] $A$ is diagonalisable

### Why

The minimal polynomial is the largest invariant factor and the product of the invariant factors is the characteristic polynomial, so they are $x - 2$ and $(x - 2)^2$; the Jordan blocks are $2 \times 2$ and $1 \times 1$, giving two independent eigenvectors. A cyclic vector exists only when the minimal and characteristic polynomials agree, and diagonalisability needs a minimal polynomial with distinct roots.

## 5 · number · 4 marks

What is the signature $p - m$ of the real quadratic form $q(x, y, z) = 2xy + 2yz + 2zx$?

Answer: -1

### Why

The matrix $\begin{bmatrix} 0 & 1 & 1 \\ 1 & 0 & 1 \\ 1 & 1 & 0 \end{bmatrix}$ has eigenvalues $2, -1, -1$, so the inertia is $(1, 2)$ and the signature is $1 - 2 = -1$ (Sylvester's law of inertia).

## 6 · number · 4 marks

A $4 \times 4$ real matrix $A$ has $\det A = 3$. What is $\det(\operatorname{adj}A)$?

Answer: 27

### Why

From $A\operatorname{adj}A = (\det A)I$, $\det A\det(\operatorname{adj}A) = (\det A)^4$, so $\det(\operatorname{adj}A) = (\det A)^3 = 27$.

## 7 · number · 4 marks

Operators $S$ on $\mathbb R^3$ and $T$ on $\mathbb R^2$ have $\det S = 2$ and $\det T = 3$. What is $\det(S \otimes T)$ on $\mathbb R^3 \otimes \mathbb R^2$?

Answer: 108

### Why

$\det(S \otimes T) = (\det S)^{\dim W}(\det T)^{\dim V} = 2^2 \cdot 3^3 = 108$.

## 8 · number · 4 marks

Let $x\colon \mathbb R \to \mathbb R^2$ solve $x' = Ax$ with $A = \begin{bmatrix} -1 & 1 \\ 0 & -1 \end{bmatrix}$ and $x(0) = (0, 1)$. What is the first coordinate of $x(1)$?

Answer: 0.368 ± 0.001

### Why

$e^{tA} = e^{-t}\begin{bmatrix} 1 & t \\ 0 & 1 \end{bmatrix}$, so $x(t) = (te^{-t}, e^{-t})$ and $x_1(1) = e^{-1} \approx 0.368$.

## 9 · multi · 4 marks

Which statements about an operator $T$ on a finite-dimensional complex inner product space are true?

- [x] If $\langle Tv, v\rangle = 0$ for every $v$, then $T = 0$
- [x] $T$ is normal if and only if $\|Tv\| = \|T^*v\|$ for every $v$
- [x] If $T$ is normal, then $\|T\|$ is the largest absolute value of an eigenvalue
- [ ] If $T$ is self-adjoint, then every matrix of $T$ is symmetric
- [ ] Every operator has an orthonormal basis of eigenvectors

### Why

The first holds over $\mathbb C$ by polarisation; the second is a standard characterisation of normality; the third follows from the spectral theorem. Matrices of a self-adjoint operator are Hermitian only in orthonormal bases, and the shear $\begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}$ is not even diagonalisable.

## 10 · number · 4 marks

What is the dimension of the space of alternating $3$-linear forms on $\mathbb R^6$?

Answer: 20

### Why

$\dim V^{(m)}_{\mathrm{alt}} = \binom nm = \binom63 = 20$.

## 11 · written · 12 marks

Let
$$
A = \begin{bmatrix} 2 & 1 & 0 & -1 \\ 0 & 2 & 0 & 1 \\ 0 & 0 & 2 & 1 \\ 0 & 0 & 0 & 2 \end{bmatrix}, \qquad N = A - 2I.
$$

(a) Find $\dim\operatorname{null}N^k$ for $k = 1, 2, 3$.

(b) Deduce the Jordan form of $A$ and its minimal polynomial.

(c) Find a Jordan basis: a basis $v_1, \dots, v_4$ of $\mathbb C^4$ in which the matrix of $A$ is the Jordan form.

(d) Explain why every operator on a finite-dimensional complex space with a single eigenvalue $\lambda$ is $\lambda I$ plus a nilpotent operator, and why this fails over $\mathbb R$ for $\begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}$.

### Solution

(a) $N = \begin{bmatrix} 0 & 1 & 0 & -1 \\ 0 & 0 & 0 & 1 \\ 0 & 0 & 0 & 1 \\ 0 & 0 & 0 & 0 \end{bmatrix}$ has rank $2$ (rows $1$ and $2$ are independent, row $3$ equals row $2$). $N^2$ has only one nonzero entry: its $(1, 4)$ entry is $1$ (row $1$ of $N$ times column $4$ of $N$ is $1\cdot1 + (-1)\cdot0 = 1$), so $\operatorname{rank}N^2 = 1$. And $N^3 = 0$, since $N^2N$ has first row equal to row $4$ of $N$, which is $0$. So $\dim\operatorname{null}N^k = 2, 3, 4$ for $k = 1, 2, 3$.

(b) Blocks of size $\ge 1$: $2$; of size $\ge 2$: $3 - 2 = 1$; of size $\ge 3$: $4 - 3 = 1$. So the Jordan form is $J_3(2) \oplus J_1(2)$, and the minimal polynomial is $(x - 2)^3$.

(c) Take $v_3 = e_4$, which is not in $\operatorname{null}N^2$ since $N^2e_4 = e_1$. Then $v_2 = Ne_4 = (-1, 1, 1, 0)$ and $v_1 = N^2e_4 = e_1$, with $Nv_1 = 0$. For the block of size $1$ choose an eigenvector independent of $e_1$: $\operatorname{null}N = \operatorname{span}(e_1, e_3)$, so $v_4 = e_3$. In the basis $e_1, (-1, 1, 1, 0), e_4, e_3$, we have $Av_1 = 2v_1$, $Av_2 = 2v_2 + v_1$, $Av_3 = 2v_3 + v_2$, $Av_4 = 2v_4$, which is the matrix $J_3(2) \oplus J_1(2)$.

(d) Over $\mathbb C$, $V = G(\lambda, T) = \operatorname{null}(T - \lambda I)^n$ when $\lambda$ is the only eigenvalue (the generalised eigenspace decomposition), so $N = T - \lambda I$ satisfies $N^n = 0$. Over $\mathbb R$ the rotation by $90°$ has no eigenvalues at all, so there is no $\lambda$ with $T - \lambda I$ nilpotent: a nilpotent $T - \lambda I$ would make $\lambda$ an eigenvalue.

### Mark scheme

Part (a), 3 marks:
- 1 mark each for the three dimensions, with working.

Part (b), 3 marks:
- 2 marks: the Jordan form, justified from the dimension counts.
- 1 mark: the minimal polynomial.

Part (c), 4 marks:
- 2 marks: a correct chain of length $3$.
- 1 mark: a correct extra eigenvector.
- 1 mark: verification that the matrix in this basis is the Jordan form.

Part (d), 2 marks:
- 1 mark: the generalised eigenspace argument over $\mathbb C$.
- 1 mark: the real counterexample explained.

## 12 · written · 12 marks

Let $A = \begin{bmatrix} 3 & 0 \\ 4 & 5 \end{bmatrix}$ act on $\mathbb R^2$ with the standard inner product.

(a) Find the singular value decomposition $A = U\Sigma V^{\mathsf T}$.

(b) Find $\|A\|$, and the best approximation to $A$ of rank one in the operator norm, with the error.

(c) Find the polar decomposition $A = QP$ with $Q$ orthogonal and $P$ positive, and show that $P$ is unique.

(d) Find the area of the image of the unit disc under $A$.

### Solution

(a) $A^{\mathsf T}A = \begin{bmatrix} 25 & 20 \\ 20 & 25 \end{bmatrix}$ has eigenvalues $45$ and $5$ with unit eigenvectors $v_1 = \frac1{\sqrt2}(1, 1)$ and $v_2 = \frac1{\sqrt2}(1, -1)$. So $\sigma_1 = 3\sqrt5$, $\sigma_2 = \sqrt5$. Then $u_1 = Av_1/\sigma_1 = \frac1{3\sqrt5}\cdot\frac1{\sqrt2}(3, 9) = \frac1{\sqrt{10}}(1, 3)$ and $u_2 = Av_2/\sigma_2 = \frac1{\sqrt5}\cdot\frac1{\sqrt2}(3, -1) = \frac1{\sqrt{10}}(3, -1)$. So $A = U\Sigma V^{\mathsf T}$ with $U = [u_1\ u_2]$, $\Sigma = \operatorname{diag}(3\sqrt5, \sqrt5)$ and $V = [v_1\ v_2]$.

(b) $\|A\| = \sigma_1 = 3\sqrt5$. The best rank one approximation is $\sigma_1u_1v_1^{\mathsf T} = \frac{3\sqrt5}{\sqrt{20}}\begin{bmatrix} 1 & 1 \\ 3 & 3 \end{bmatrix} = \frac32\begin{bmatrix} 1 & 1 \\ 3 & 3 \end{bmatrix}$, with error $\|A - \sigma_1u_1v_1^{\mathsf T}\| = \sigma_2 = \sqrt5$.

(c) $P = \sqrt{A^{\mathsf T}A} = 3\sqrt5\,v_1v_1^{\mathsf T} + \sqrt5\,v_2v_2^{\mathsf T} = \sqrt5\begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$. Then $Q = AP^{-1}$ with $P^{-1} = \frac1{3\sqrt5}\begin{bmatrix} 2 & -1 \\ -1 & 2 \end{bmatrix}$, giving $Q = \frac1{3\sqrt5}\begin{bmatrix} 6 & -3 \\ 3 & 6 \end{bmatrix} = \frac1{\sqrt5}\begin{bmatrix} 2 & -1 \\ 1 & 2 \end{bmatrix}$, a rotation. Uniqueness: if $A = QP$ with $Q$ orthogonal and $P \ge 0$, then $A^{\mathsf T}A = PQ^{\mathsf T}QP = P^2$, and a positive operator has a unique positive square root, so $P = \sqrt{A^{\mathsf T}A}$.

(d) The area is $|\det A|\pi = 15\pi$ (equivalently $\sigma_1\sigma_2\pi$).

### Mark scheme

Part (a), 4 marks:
- 1 mark: eigenvalues of $A^{\mathsf T}A$ and singular values.
- 1 mark: $v_1, v_2$.
- 2 marks: $u_1, u_2$ and the factorisation.

Part (b), 3 marks:
- 1 mark: $\|A\|$.
- 1 mark: the rank one approximation.
- 1 mark: the error $\sigma_2$, quoting the approximation theorem.

Part (c), 4 marks:
- 2 marks: $P$ and $Q$.
- 2 marks: uniqueness of $P$ via the uniqueness of positive square roots.

Part (d), 1 mark.

## 13 · written · 12 marks

(a) State and prove Sylvester's law of inertia for a symmetric bilinear form $f$ on a finite-dimensional real vector space. You may assume that $f$ has a basis in which its matrix is diagonal.

(b) Find the inertia of $q(x, y, z) = x^2 + 2xy - 2xz + 2y^2 - 4yz + z^2$ by completing the square.

(c) Show that every operator preserving a non-degenerate bilinear form $f$ is invertible, with determinant $\pm1$. Give a non-orthogonal $2 \times 2$ real matrix that preserves $t^2 - x^2$.

### Solution

(a) Statement: there is a basis in which the matrix of $f$ is $\operatorname{diag}(1, \dots, 1, -1, \dots, -1, 0, \dots, 0)$, with $p$ entries $1$ and $m$ entries $-1$, and $p$ and $m$ do not depend on the basis. Existence: diagonalise and divide each basis vector $v_j$ with $f(v_j, v_j) \ne 0$ by $\sqrt{|f(v_j, v_j)|}$. Uniqueness: let $V_+$, $V_-$, $V_0$ be the spans of the basis vectors with values $1$, $-1$, $0$. Then $f(v, v) > 0$ for nonzero $v \in V_+$ and $f(v, v) \le 0$ on $V_- \oplus V_0$. If $W$ is any subspace with $f(w, w) > 0$ for all nonzero $w \in W$, then $W \cap (V_- \oplus V_0) = 0$, so $\dim W \le n - (n - p) = p$. Hence $p$ is the largest dimension of a subspace on which $f$ is positive definite, which does not depend on the basis. Applying this to $-f$ shows that $m$ is also an invariant.

(b) $q = (x + y - z)^2 - (y - z)^2 + 2y^2 - 4yz + z^2 = (x + y - z)^2 + y^2 - 2yz$, since $(x + y - z)^2 = x^2 + y^2 + z^2 + 2xy - 2xz - 2yz$. Then $y^2 - 2yz = (y - z)^2 - z^2$. So $q = (x + y - z)^2 + (y - z)^2 - z^2$, with inertia $(2, 1)$.

(c) If $f(Tu, Tw) = f(u, w)$ for all $u, w$ and $Tu = 0$, then $f(u, w) = f(0, Tw) = 0$ for all $w$, so $u = 0$ by non-degeneracy: $T$ is invertible. In a basis with matrix $A$ for $f$ and $M$ for $T$, $M^{\mathsf T}AM = A$, so $(\det M)^2\det A = \det A$ with $\det A \ne 0$, giving $\det M = \pm1$. The boost $\begin{bmatrix} \cosh1 & \sinh1 \\ \sinh1 & \cosh1 \end{bmatrix}$ preserves $t^2 - x^2$ (its columns $c_1, c_2$ have $q(c_1) = -1$, $q(c_2) = 1$ and are $f$-orthogonal), but it is not orthogonal: its first column has Euclidean length $\sqrt{\cosh^21 + \sinh^21} > 1$.

### Mark scheme

Part (a), 6 marks:
- 1 mark: correct statement.
- 1 mark: existence by scaling.
- 3 marks: the maximal positive definite subspace argument.
- 1 mark: the same for $m$.

Part (b), 3 marks:
- 2 marks: a correct completion of squares.
- 1 mark: inertia $(2, 1)$.

Part (c), 3 marks:
- 1 mark: invertibility.
- 1 mark: determinant $\pm1$.
- 1 mark: a correct example with verification.

## 14 · written · 12 marks

Let $V$ be an $n$-dimensional vector space over a field $\mathbb F$ with $2 \ne 0$.

(a) Show that an alternating $n$-linear form $\alpha$ on $V$ changes sign when two arguments are swapped, and that $\alpha(v_1, \dots, v_n) = 0$ whenever $v_1, \dots, v_n$ is linearly dependent.

(b) Show that the alternating $n$-linear forms on $V$ form a space of dimension at most $1$. (You may quote that a nonzero one exists.)

(c) Define $\det T$ for an operator $T$ on $V$ without choosing a basis, and use your definition to prove $\det(ST) = \det S\det T$ and that $T$ is invertible if and only if $\det T \ne 0$.

(d) Show that for any $n \times n$ matrix $A$ over a commutative ring, $A\operatorname{adj}A = (\det A)I$ implies that $A$ is invertible over the ring exactly when $\det A$ is a unit. Give an integer matrix with nonzero determinant and no integer inverse.

### Solution

(a) Put $u + w$ in both slots $j$ and $k$: $0 = \alpha(\dots, u + w, \dots, u + w, \dots) = \alpha(\dots, u, \dots, w, \dots) + \alpha(\dots, w, \dots, u, \dots)$, the terms with repeated vectors vanishing. If the list is dependent, some $v_k = \sum_{j \ne k}a_jv_j$; expanding in slot $k$ gives a sum of terms each with a repeated vector.

(b) Fix a basis $e_1, \dots, e_n$. For $v_k = \sum_jb_{jk}e_j$, multilinearity gives a sum over all lists $(j_1, \dots, j_n)$ of $b_{j_11}\cdots b_{j_nn}\alpha(e_{j_1}, \dots, e_{j_n})$. Lists with repeats contribute $0$; for a permutation $\sigma$, $\alpha(e_{\sigma(1)}, \dots, e_{\sigma(n)}) = \operatorname{sgn}(\sigma)\alpha(e_1, \dots, e_n)$ by (a). So $\alpha$ is determined by the single number $\alpha(e_1, \dots, e_n)$, and the space has dimension at most $1$.

(c) For nonzero alternating $\alpha$, $\alpha_T(v_1, \dots, v_n) = \alpha(Tv_1, \dots, Tv_n)$ is alternating $n$-linear, so $\alpha_T = d\alpha$ for a unique scalar $d$, independent of $\alpha$ since the space is a line; define $\det T = d$. Then $(\det ST)\alpha(v_1, \dots) = \alpha(STv_1, \dots) = (\det S)\alpha(Tv_1, \dots) = (\det S)(\det T)\alpha(v_1, \dots)$, and choosing a basis with $\alpha(v_1, \dots, v_n) \ne 0$ gives multiplicativity. If $T$ is invertible, $1 = \det I = \det T\det T^{-1}$, so $\det T \ne 0$. If not, $Tv_1, \dots, Tv_n$ is dependent for a basis $v_j$, so $\det T\,\alpha(v_1, \dots, v_n) = 0$ with $\alpha(v_1, \dots, v_n) \ne 0$, and $\det T = 0$.

(d) If $AB = I$ over the ring, then $\det A\det B = 1$, so $\det A$ is a unit. Conversely if $u\det A = 1$, then $u\operatorname{adj}A$ has entries in the ring and $A(u\operatorname{adj}A) = (u\operatorname{adj}A)A = I$. Example: $\begin{bmatrix} 2 & 0 \\ 0 & 1 \end{bmatrix}$ has determinant $2$, not a unit of $\mathbb Z$, and inverse $\operatorname{diag}(\frac12, 1)$.

### Mark scheme

Part (a), 3 marks:
- 2 marks: the sign change.
- 1 mark: dependent lists.

Part (b), 3 marks:
- 2 marks: the expansion and use of signs.
- 1 mark: the conclusion.

Part (c), 4 marks:
- 1 mark: the basis-free definition, with why it is well defined.
- 2 marks: multiplicativity.
- 1 mark: invertibility criterion.

Part (d), 2 marks:
- 1 mark: both directions.
- 1 mark: example.

## 15 · written · 12 marks

(a) Let $A$ be an operator on a finite-dimensional complex vector space. Prove that $A^k \to 0$ as $k \to \infty$ if and only if every eigenvalue of $A$ has absolute value less than $1$.

(b) Let $U$ be an isometry on a finite-dimensional inner product space and $M = \{x : Ux = x\}$. Prove that $\frac1n(I + U + \cdots + U^{n-1})$ converges to the orthogonal projection onto $M$.

(c) Let $A = \begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}$. Compute $e^{tA}$, and use (b) to find the limit of $\frac1n\sum_{k<n}e^{kA}$.

### Solution

(a) If $Av = \lambda v$ with $v \ne 0$ and $|\lambda| \ge 1$, then $\|A^kv\| = |\lambda|^k\|v\| \ge \|v\|$, so $A^k \not\to 0$. Conversely, suppose all $|\lambda| < 1$. In a Jordan basis it suffices to treat a block $J = \lambda I + N$ of size $m$, $N^m = 0$. Since $\lambda I$ and $N$ commute, $J^k = \sum_{i<m}\binom ki\lambda^{k-i}N^i$, and $\binom ki|\lambda|^{k-i} \le k^i|\lambda|^{k-i} \to 0$ for each fixed $i < m$, because $|\lambda| < 1$. So every entry of $J^k$ tends to $0$; in finite dimensions this is convergence in norm.

(b) Let $V_n = \frac1n\sum_{k<n}U^k$ and $R = \operatorname{range}(I - U)$. For $x = y - Uy \in R$, the sum telescopes: $V_nx = \frac1n(y - U^ny)$, so $\|V_nx\| \le \frac2n\|y\| \to 0$. For $x \in M$, $V_nx = x$. Finally $x \perp R$ means $\langle x - U^*x, y\rangle = 0$ for all $y$, that is $U^*x = x$, that is $Ux = x$ since $U^* = U^{-1}$; so $R^\perp = M$ and $V = M \oplus R$ orthogonally. Writing $x = P_Mx + r$, $V_nx = P_Mx + V_nr \to P_Mx$ for every $x$, which is convergence of operators in finite dimensions.

(c) $A^2 = -I$, so $e^{tA} = \cos t\,I + \sin t\,A$, the rotation by $t$. The averages $\frac1n\sum_{k<n}e^{kA} = \frac1n\sum_{k<n}U^k$ with $U = e^A$ the rotation by $1$ radian, an isometry whose only fixed vector is $0$ (since $1 \notin 2\pi\mathbb Z$). By (b) the limit is $0$.

### Mark scheme

Part (a), 5 marks:
- 1 mark: the necessity direction.
- 1 mark: reduction to Jordan blocks.
- 2 marks: the binomial formula for $J^k$ with $N^m = 0$.
- 1 mark: the limit argument.

Part (b), 5 marks:
- 2 marks: the telescoping estimate on $\operatorname{range}(I - U)$.
- 2 marks: $\operatorname{range}(I - U)^\perp = M$.
- 1 mark: conclusion.

Part (c), 2 marks:
- 1 mark: $e^{tA}$.
- 1 mark: the limit $0$ with reason.
