---
title: Complex analysis, final examination
minutes: 180
pass: 50
---

Answer **all** questions. The paper has 100 marks: 40 in Section A and 60 in Section B. The pass mark is 50. No calculator is needed.

**Section A** (questions 1 to 10) asks for short answers, marked as soon as you hand in.

**Section B** (questions 11 to 15) asks for proofs and explained working. Write in full sentences and justify every step. Type your answers, or write on paper and photograph each page. You may quote any theorem from the course, by name or by statement, unless the question asks you to prove it.

## 1 · number · 4 marks

What is $\displaystyle\frac1{2\pi i}\oint_{|z| = 3}\frac{z^3}{(z - 1)(z - 2)}dz$, run once anticlockwise?

Answer: 7

### Why

The residues are $\frac1{1 - 2} = -1$ and $\frac8{2 - 1} = 8$.

## 2 · choice · 4 marks

$f(z) = z^2$ near $z = 1 + i$. By $f$ a small figure there is

- [ ] turned by $90°$ and enlarged by $2$
- [x] turned by $45°$ and enlarged by $2\sqrt2$
- [ ] turned by $45°$ and enlarged by $2$
- [ ] enlarged by $2\sqrt2$ without being turned

### Why

The amplitwist is $f'(1 + i) = 2(1 + i) = 2\sqrt2\,e^{i\pi/4}$.

## 3 · number · 4 marks

What is the radius of convergence of the Taylor series of $\frac1{z^2 + 16}$ about $z = 3$?

Answer: 5

### Why

The distance to the nearest singularity, $\pm4i$: $\sqrt{9 + 16}$.

## 4 · number · 4 marks

How many zeros has $z^5 + 7z^2 + 1$ in the ring $1 < |z| < 2$?

Answer: 3

### Why

On $|z| = 1$, $7 > 1 + 1$: two zeros inside. On $|z| = 2$, $32 > 28 + 1$: five inside.

## 5 · multi · 4 marks

Mark the true statements.

- [x] If $f$ is holomorphic and bounded in $0 < |z| < 1$, it extends holomorphically to $0$
- [x] Near an essential singularity $f$ comes as near as you like to every complex number
- [ ] $e^{1/z}$ has a pole at $0$
- [ ] If $f$ has a pole at $0$, then $e^{f}$ has a pole at $0$

### Why

Riemann's theorem and the theorem of Casorati and Weierstrass. $e^{1/z}$ has an essential singularity, and so has $e^f$.

## 6 · choice · 4 marks

A Möbius map $f$ has the fixed points $0$ and $\infty$ and $f(1) = 2i$. Then $f$ is

- [ ] elliptic
- [ ] parabolic
- [ ] hyperbolic
- [x] loxodromic

### Why

$f(z) = 2iz$. The multiplier $2i$ has a modulus different from $1$ and is not positive.

## 7 · number · 4 marks

What is $\zeta(0)$?

Answer: -0.5

### Why

From the functional equation, or $\zeta(s) = \frac s{s - 1} - s\int_1^\infty\frac{\{x\}}{x^{s + 1}}dx$, continued.

## 8 · multi · 4 marks

Which regions are conformally equivalent to the unit disc?

- [x] $\{\operatorname{Re} z > 0\}$
- [x] $\mathbb C \setminus [0, \infty)$
- [ ] $\{1 < |z| < 2\}$
- [ ] $\mathbb C$

### Why

Simply connected and different from $\mathbb C$.

## 9 · number · 4 marks

A triangle in the hyperbolic plane of curvature $-1$ has the angles $30°, 45°, 60°$. Its area is $c\,\pi$. What is $c$?

Answer: 0.25

### Why

$\pi$ minus the sum of the angles, $180° - 135° = 45°$.

## 10 · number · 4 marks

In how many ways can $6$ be written as a sum of four squares of whole numbers, with order and signs counted?

Answer: 96

### Why

$8(1 + 2 + 3 + 6)$; no divisor is divisible by $4$. Directly: $4 + 1 + 1 + 0$ has $12$ orders and $8$ signs.

## 11 · written · 12 marks

This question is about Cauchy's integral formula.

(a) State Cauchy's integral formula for a disc and for the $n$-th derivative. Deduce Cauchy's inequality $|f^{(n)}(z_0)| \le \frac{n!\,M}{R^n}$, where $|f| \le M$ on the circle $|z - z_0| = R$.

(b) Prove Liouville's theorem, and deduce that every nonconstant polynomial has a complex root.

(c) Let $f$ be entire with $|f(z)| \le A + B|z|^{3/2}$ for all $z$. What can you say about $f$? Prove it.

(d) Let $f$ be entire with $\operatorname{Re} f(z) \le 0$ for all $z$. Prove that $f$ is constant.

### Solution

(a) Let $f$ be holomorphic in a neighbourhood of the closed disc with the centre $z_0$ and boundary $C$. For $z$ inside $f(z) = \frac1{2\pi i}\oint_C\frac{f(\zeta)}{\zeta - z}d\zeta$ and $f^{(n)}(z) = \frac{n!}{2\pi i}\oint_C\frac{f(\zeta)}{(\zeta - z)^{n + 1}}d\zeta$. At $z = z_0$, $|\zeta - z_0| = R$ and the length of $C$ is $2\pi R$. So $|f^{(n)}(z_0)| \le \frac{n!}{2\pi}\cdot\frac M{R^{n + 1}}\cdot2\pi R$.

(b) Let $f$ be entire, $|f| \le M$. By (a) with $n = 1$, $|f'(z_0)| \le \frac MR$ for every $R$, so $f'(z_0) = 0$ for every $z_0$, and $f$ is constant. Let $P$ be a polynomial of degree $\ge 1$ without a root. Then $\frac1P$ is entire. As $|P(z)| \to \infty$ for $|z| \to \infty$, $\frac1P$ is bounded outside a disc, and in the closed disc it is bounded because it is continuous. So $\frac1P$ is constant, and $P$ too: a contradiction.

(c) $f(z) = a + bz$. For $n \ge 2$, by (a) at $z_0 = 0$: $|f^{(n)}(0)| \le \frac{n!(A + BR^{3/2})}{R^n} \to 0$ as $R \to \infty$. So in the Taylor series at $0$, which converges in the whole plane, only the terms with $n = 0, 1$ are left.

(d) $g = e^f$ is entire and $|g| = e^{\operatorname{Re} f} \le 1$. By Liouville $g$ is constant. So $0 = g' = f'e^f$, and $f' = 0$. $f$ is constant.

### Mark scheme

Part (a), 3 marks:
- 2 marks: the two formulas with correct assumptions.
- 1 mark: the estimate.

Part (b), 4 marks:
- 2 marks: Liouville from Cauchy's inequality.
- 2 marks: the root of a polynomial, including why $\frac1P$ is bounded.

Part (c), 3 marks:
- 1 mark: polynomial of degree at most $1$.
- 2 marks: proof with Cauchy's inequality for $n \ge 2$.

Part (d), 2 marks:
- 1 mark: consider $e^f$.
- 1 mark: conclude that $f$ itself is constant.

## 12 · written · 12 marks

Compute with residues, and explain in each case the path and why the additional parts of the path tend to $0$.

(a) $\displaystyle\int_{-\infty}^\infty\frac{dx}{x^4 + 1}$

(b) $\displaystyle\int_0^\infty\frac{x^{a - 1}}{1 + x}dx$ for $0 < a < 1$

(c) $\displaystyle\sum_{n = 1}^\infty\frac1{n^4}$

### Solution

(a) Take the segment $[-R, R]$ and the upper half circle. On the half circle the integrand is at most $\frac1{R^4 - 1}$ and the length is $\pi R$: the contribution tends to $0$. The poles in the upper half-plane are $\alpha = e^{i\pi/4}$ and $\beta = e^{3i\pi/4}$, simple, with the residues $\frac1{4\alpha^3} = \frac\alpha{4\alpha^4} = -\frac\alpha4$ and $-\frac\beta4$. $\alpha + \beta = i\sqrt2$. So the integral is $2\pi i\cdot\left(-\frac{i\sqrt2}4\right) = \frac\pi{\sqrt2}$.

(b) Use the plane cut along the positive real axis, $z^{a - 1} = e^{(a - 1)\log z}$ with $0 < \arg z < 2\pi$, and the keyhole: from $\varepsilon$ to $R$ above the cut, the circle $|z| = R$, back below the cut, and the circle $|z| = \varepsilon$ clockwise. Above the cut the integrand is $\frac{x^{a - 1}}{1 + x}$, below it has the factor $e^{2\pi i(a - 1)} = e^{2\pi ia}$. Large circle: at most $2\pi R\cdot\frac{R^{a - 1}}{R - 1} \to 0$, since $a < 1$. Small circle: at most $2\pi\varepsilon\cdot\frac{\varepsilon^{a - 1}}{1 - \varepsilon} \to 0$, since $a > 0$. The only pole inside is $-1 = e^{i\pi}$ with the residue $e^{i\pi(a - 1)} = -e^{i\pi a}$. So $\left(1 - e^{2\pi ia}\right)I = -2\pi ie^{i\pi a}$, and $I = \frac{2\pi i}{e^{i\pi a} - e^{-i\pi a}} = \frac\pi{\sin\pi a}$.

(c) Integrate $f(z) = \frac{\pi\cot\pi z}{z^4}$ over the square $C_N$ with the corners $(N + \frac12)(\pm1 \pm i)$. On $C_N$ the function $\cot\pi z$ is bounded by a constant that does not depend on $N$, so the integral is $O\left(N\cdot\frac1{N^4}\right) \to 0$. At $n \ne 0$ the residue is $\frac1{n^4}$. At $0$: $\pi z\cot\pi z = 1 - \frac{(\pi z)^2}3 - \frac{(\pi z)^4}{45} - \cdots$, so $f = \frac1{z^5}\left(1 - \cdots - \frac{\pi^4z^4}{45}\right)$ has the residue $-\frac{\pi^4}{45}$. The sum of all residues is $0$: $2\sum\frac1{n^4} = \frac{\pi^4}{45}$, and $\sum\frac1{n^4} = \frac{\pi^4}{90}$.

### Mark scheme

Part (a), 3 marks:
- 1 mark: path and estimate.
- 1 mark: the residues.
- 1 mark: the value $\frac\pi{\sqrt2}$.

Part (b), 5 marks:
- 1 mark: a correct cut and path (another correct path, such as a rectangle after $x = e^t$, counts fully).
- 1 mark: the factor between the two sides.
- 1 mark: both circles tend to $0$, with the use of $0 < a < 1$.
- 1 mark: the residue with the right branch.
- 1 mark: the value.

Part (c), 4 marks:
- 1 mark: the function with $\cot$ and its residues at $n \ne 0$.
- 1 mark: the integral over the squares tends to $0$.
- 1 mark: the residue at $0$.
- 1 mark: the value.

## 13 · written · 12 marks

This question is about conformal mappings.

(a) Find a conformal equivalence of the upper half-disc $\{|z| < 1,\ \operatorname{Im} z > 0\}$ with the upper half-plane. Explain each step.

(b) State and prove Schwarz's lemma for holomorphic $f: \mathbb D \to \mathbb D$ with $f(0) = 0$ (the inequalities for $|f(z)|$ and $|f'(0)|$ and the case of equality).

(c) Let $g: \mathbb H \to \mathbb H$ be holomorphic with $g(i) = i$. Prove $|g'(i)| \le 1$, and describe all $g$ with $|g'(i)| = 1$.

### Solution

(a) $w = \frac{1 + z}{1 - z}$ maps $-1 \mapsto 0$, $1 \mapsto \infty$, $0 \mapsto 1$, $i \mapsto i$. The segment $(-1, 1)$ goes to the positive real axis. The half circle through $1$, $i$, $-1$ goes to a line through $0$ and $\infty$, containing $i$: the positive imaginary axis. The half-disc goes to one of the regions bounded by the two half-lines; as $\frac i2 \mapsto \frac{(1 + \frac i2)^2}{1 + \frac14}$ has positive real and imaginary part, it is the first quadrant. $w \mapsto w^2$ is one-to-one on the first quadrant and maps it onto the upper half-plane. So $z \mapsto \left(\frac{1 + z}{1 - z}\right)^2$.

(b) *Then $|f(z)| \le |z|$ in $\mathbb D$ and $|f'(0)| \le 1$. If $|f(z_0)| = |z_0|$ for some $z_0 \ne 0$, or $|f'(0)| = 1$, then $f(z) = e^{i\theta}z$.* Proof: $h(z) = \frac{f(z)}z$ has a removable singularity at $0$, with $h(0) = f'(0)$. On $|z| = r < 1$, $|h| \le \frac1r$, so by the maximum principle $|h| \le \frac1r$ for $|z| \le r$. Let $r \to 1$: $|h| \le 1$ in $\mathbb D$. These are the two inequalities. In the case of equality $|h|$ takes its maximum $1$ inside, so $h$ is constant, of modulus $1$.

(c) Let $F(z) = \frac{i - z}{i + z}$, the equivalence $\mathbb H \to \mathbb D$ with $F(i) = 0$. $f = F \circ g \circ F^{-1}$ maps $\mathbb D$ to $\mathbb D$ with $f(0) = 0$. By the chain rule $f'(0) = F'(i)g'(i)\frac1{F'(i)} = g'(i)$. So $|g'(i)| \le 1$. Equality holds exactly if $f$ is a rotation, that is, $g$ is an automorphism of $\mathbb H$ that fixes $i$: $g(z) = \frac{z\cos\alpha + \sin\alpha}{-z\sin\alpha + \cos\alpha}$. (These are the $\frac{az + b}{cz + d}$ with real coefficients, $ad - bc = 1$ and $g(i) = i$, which means $a = d$, $b = -c$, $a^2 + b^2 = 1$.)

### Mark scheme

Part (a), 4 marks:
- 2 marks: a Möbius map to a quadrant, with the images of the two boundary parts.
- 1 mark: the correct quadrant, checked with a point or the orientation.
- 1 mark: the square.

Part (b), 4 marks:
- 1 mark: complete statement.
- 1 mark: the function $\frac{f(z)}z$.
- 1 mark: maximum principle on $|z| = r$, $r \to 1$.
- 1 mark: the case of equality.

Part (c), 4 marks:
- 2 marks: transfer to the disc and $f'(0) = g'(i)$.
- 2 marks: equality only for the automorphisms that fix $i$, described as above or as hyperbolic rotations about $i$.

## 14 · written · 12 marks

This question is about entire functions and their zeros.

(a) State Hadamard's factorisation theorem for functions of finite order.

(b) Deduce $\displaystyle\sin\pi z = \pi z\prod_{n = 1}^\infty\left(1 - \frac{z^2}{n^2}\right)$.

(c) Deduce $\displaystyle\frac\pi2 = \prod_{n = 1}^\infty\frac{4n^2}{4n^2 - 1}$ and $\displaystyle\sum_{n = 1}^\infty\frac1{n^2} = \frac{\pi^2}6$.

(d) Prove that $e^z = z$ has infinitely many solutions.

### Solution

(a) Let $f \not\equiv 0$ be entire of order $\rho_0$, and $k$ the whole number with $k \le \rho_0 < k + 1$. If $a_1, a_2, \dots$ are the zeros of $f$ other than $0$, with multiplicity, and $m$ is the order of the zero at $0$, then $f(z) = e^{P(z)}z^m\prod_nE_k\left(\frac z{a_n}\right)$ with a polynomial $P$ of degree at most $k$, where $E_k(z) = (1 - z)e^{z + \frac{z^2}2 + \cdots + \frac{z^k}k}$.

(b) $|\sin\pi z| \le e^{\pi|z|}$, and on the imaginary axis it grows like $\frac12e^{\pi|y|}$: the order is $1$. The zeros are the whole numbers, all simple. So $\sin\pi z = e^{az + b}z\prod_{n \ne 0}\left(1 - \frac zn\right)e^{z/n}$. Put the factors for $n$ and $-n$ together: $\sin\pi z = e^{az + b}z\prod_{n \ge 1}\left(1 - \frac{z^2}{n^2}\right)$. $\frac{\sin\pi z}z$ and the product are even, so $e^{az} = e^{-az}$ for all $z$, and $a = 0$. For $z \to 0$, $\frac{\sin\pi z}z \to \pi$: $e^b = \pi$.

(c) $z = \frac12$: $1 = \frac\pi2\prod\left(1 - \frac1{4n^2}\right)$, and this is the first formula. Compare the coefficients of $z^3$: on the left $-\frac{\pi^3}6$, on the right $-\pi\sum\frac1{n^2}$. (The product may be multiplied out, because $\sum\frac1{n^2}$ converges.)

(d) $f(z) = e^z - z$ is entire of order $1$. Suppose it has only finitely many zeros. By Hadamard $f = Q(z)e^{az + b}$ with a polynomial $Q$, so $e^z - z = Q(z)e^{az + b}$. For $z = x \to -\infty$ the left side is about $-x$; so $a = 0$, for otherwise the right side would tend to $0$ or grow exponentially. But then $e^z = z + e^bQ(z)$ would be a polynomial, which is impossible. So there are infinitely many zeros.

### Mark scheme

Part (a), 2 marks:
- 1 mark: the form of the product with the factors $E_k$.
- 1 mark: the degree of $P$ and the meaning of $k$.

Part (b), 4 marks:
- 1 mark: the order is $1$ and the zeros.
- 1 mark: Hadamard applied and pairs combined.
- 1 mark: $a = 0$.
- 1 mark: $e^b = \pi$.

Part (c), 2 marks:
- 1 mark for each formula.

Part (d), 4 marks:
- 1 mark: assume finitely many zeros and use Hadamard for order $1$.
- 2 marks: contradiction, for instance from the behaviour on the real axis.
- 1 mark: complete argument (also when another correct method is used, such as the argument principle).

## 15 · written · 12 marks

This question leads from theta to zeta and to partitions. $\vartheta(t) = \sum_{n = -\infty}^\infty e^{-\pi n^2t}$ for $t > 0$.

(a) Use Poisson's summation formula and $\int_{-\infty}^\infty e^{-\pi x^2}e^{-2\pi ix\xi}dx = e^{-\pi\xi^2}$ to prove $\vartheta\left(\frac1t\right) = \sqrt t\,\vartheta(t)$.

(b) Show for $\operatorname{Re} s > 1$ that $\displaystyle\xi(s) = \pi^{-s/2}\Gamma\left(\frac s2\right)\zeta(s) = \frac12\int_0^\infty u^{\frac s2 - 1}\left(\vartheta(u) - 1\right)du$.

(c) Deduce that $\xi$ has a meromorphic continuation to $\mathbb C$ and that $\xi(s) = \xi(1 - s)$.

(d) Prove Euler's theorem: every whole number $n \ge 1$ has as many partitions into odd parts as into unequal parts.

### Solution

(a) Let $f(x) = e^{-\pi tx^2}$. With $x = \frac y{\sqrt t}$, $\hat f(\xi) = \frac1{\sqrt t}e^{-\pi\xi^2/t}$. Poisson: $\sum f(n) = \sum\hat f(n)$, that is $\vartheta(t) = \frac1{\sqrt t}\vartheta\left(\frac1t\right)$.

(b) $\int_0^\infty e^{-\pi n^2u}u^{\frac s2 - 1}du = \pi^{-s/2}\Gamma\left(\frac s2\right)n^{-s}$, by the substitution $v = \pi n^2u$. Sum over $n \ge 1$; $\sum_{n \ge 1}e^{-\pi n^2u} = \frac12(\vartheta(u) - 1)$. Sum and integral may be exchanged, because for $s = \sigma$ real all terms are positive and the sum of the integrals converges for $\sigma > 1$.

(c) Let $\psi(u) = \frac12(\vartheta(u) - 1)$; it is $O(e^{-\pi u})$ for $u \ge 1$. By (a) $\psi(u) = u^{-1/2}\psi\left(\frac1u\right) + \frac1{2\sqrt u} - \frac12$. Split the integral at $1$. In the part over $(0, 1)$ insert this:
$$
\int_0^1u^{\frac s2 - 1}\left(\frac1{2\sqrt u} - \frac12\right)du = \frac1{s - 1} - \frac1s, \qquad \int_0^1u^{\frac s2 - \frac32}\psi\left(\frac1u\right)du = \int_1^\infty u^{-\frac s2 - \frac12}\psi(u)du .
$$
So $\xi(s) = \frac1{s - 1} - \frac1s + \int_1^\infty\left(u^{\frac s2 - 1} + u^{-\frac s2 - \frac12}\right)\psi(u)du$. The integral converges for every $s$, locally uniformly, and is entire. So this is the continuation, with simple poles only at $0$ and $1$. If $s$ is replaced by $1 - s$, the two powers of $u$ change places, and $\frac1{s - 1} - \frac1s$ stays the same.

(d) For $|x| < 1$ the generating function for partitions into unequal parts is $\prod_{n \ge 1}(1 + x^n)$, since each part is used once or not at all. For odd parts it is $\prod_{n \ge 1}\frac1{1 - x^{2n - 1}}$, a product of geometric series. Now $\prod(1 + x^n) = \prod\frac{1 - x^{2n}}{1 - x^n}$, and both products converge and are not $0$. The factors with even exponents cancel, and $\prod\frac1{1 - x^{2n - 1}}$ is left. Two power series that are equal for $|x| < 1$ have the same coefficients.

### Mark scheme

Part (a), 2 marks:
- 1 mark: the transform of $e^{-\pi tx^2}$.
- 1 mark: Poisson.

Part (b), 3 marks:
- 1 mark: the integral for one $n$.
- 1 mark: the sum gives $\vartheta - 1$.
- 1 mark: reason for the exchange.

Part (c), 4 marks:
- 1 mark: splitting at $1$ and use of (a).
- 1 mark: the terms $\frac1{s - 1} - \frac1s$.
- 1 mark: the remaining integral is entire.
- 1 mark: symmetry.

Part (d), 3 marks:
- 1 mark for each generating function.
- 1 mark: the identity and comparison of coefficients.
