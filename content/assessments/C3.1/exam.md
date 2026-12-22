---
title: Abstract algebra II, final examination
minutes: 180
pass: 50
---

Answer **all** questions. The paper has 100 marks: 40 in Section A and 60 in Section B. The pass mark is 50. No calculator is needed.

**Section A** (questions 1 to 10) asks for short answers, marked as soon as you hand in.

**Section B** (questions 11 to 15) asks for proofs and explained working. Write in full sentences and justify every step. Type your answers, or write on paper and photograph each page. You may quote any theorem from the course, by name or by statement, unless the question asks you to prove it.

## 1 · number · 4 marks

What is the degree of $\mathbb Q(\sqrt2, \sqrt[3]2, \sqrt{-3})$ over $\mathbb Q$?

Answer: 12

### Why

$\mathbb Q(\sqrt2, \sqrt{-3})$ has degree $4$ and $\mathbb Q(\sqrt[3]2)$ degree $3$. The degrees are coprime, so the composite has degree $12$.

## 2 · number · 4 marks

What is the degree over $\mathbb Q$ of the splitting field of $x^4 - 3$?

Answer: 8

### Why

The splitting field is $\mathbb Q(\sqrt[4]3, i)$. $x^4 - 3$ is irreducible by Eisenstein, and $i$ does not lie in the real field $\mathbb Q(\sqrt[4]3)$. So the degree is $4 \cdot 2$.

## 3 · multi · 4 marks

Which can be constructed with ruler and compass from two points at distance $1$?

- [x] A regular polygon with $17$ sides
- [ ] An angle of $20^\circ$
- [ ] A line of length $\sqrt[3]2$
- [x] A line of length $\sqrt{1 + \sqrt2}$

### Why

$17$ is a Fermat prime. $\cos20^\circ$ and $\sqrt[3]2$ have degree $3$ over $\mathbb Q$, not a power of $2$. $\sqrt{1 + \sqrt2}$ needs only two square roots.

## 4 · number · 4 marks

How many monic irreducible polynomials of degree $4$ are there over $\mathbb F_3$?

Answer: 18

### Why

$\mathbb F_{81}$ has $81 - 9 = 72$ elements outside $\mathbb F_9$. Each has degree $4$ over $\mathbb F_3$, and each polynomial has four of them as roots.

## 5 · number · 4 marks

How many fields $L$ with $\mathbb Q \subseteq L \subseteq \mathbb Q(\zeta_{13})$ are there, counting both ends?

Answer: 6

### Why

The Galois group is $(\mathbb Z/13)^\times$, cyclic of order $12$. It has one subgroup for each divisor $1, 2, 3, 4, 6, 12$.

## 6 · choice · 4 marks

What is the Galois group of $x^3 - 7x + 7$ over $\mathbb Q$?

- [ ] trivial
- [ ] $C_2$
- [x] $C_3$
- [ ] $S_3$

### Why

The polynomial is irreducible by Eisenstein with $p = 7$. $D = 4 \cdot 343 - 27 \cdot 49 = 1372 - 1323 = 49$ is a square, so the group lies in $A_3$.

## 7 · multi · 4 marks

Which extensions are Galois?

- [x] $\mathbb Q(\zeta_7)/\mathbb Q$
- [ ] $\mathbb Q(\sqrt[4]2)/\mathbb Q$
- [x] $\mathbb F_{64}/\mathbb F_4$
- [ ] $\mathbb F_p(t)/\mathbb F_p(t^p)$

### Why

Cyclotomic fields are splitting fields, and every extension of finite fields is Galois. $\mathbb Q(\sqrt[4]2)$ does not contain the root $i\sqrt[4]2$. The last extension is purely inseparable.

## 8 · number · 4 marks

Let $K = \mathbb Q(\sqrt[3]2)$. What is $N_{K/\mathbb Q}(1 + \sqrt[3]2)$?

Answer: 3

### Why

The norm is the product of the conjugates $1 + \omega^i\sqrt[3]2$. As $\prod(x - \omega^i\sqrt[3]2) = x^3 - 2$, putting $x = -1$ gives $-\prod(1 + \omega^i\sqrt[3]2) = -3$.

## 9 · multi · 4 marks

Which polynomials are solvable by radicals over $\mathbb Q$?

- [x] $x^5 - 2$
- [ ] $x^5 - 4x + 2$
- [x] $x^4 + x + 1$
- [x] $x^6 - 2x^3 - 2$

### Why

Every polynomial of degree at most $4$ is solvable by radicals, and $x^6 - 2x^3 - 2$ is a quadratic in $x^3$. $x^5 - 4x + 2$ is irreducible with exactly three real roots, so its group is $S_5$.

## 10 · number · 4 marks

What is the degree of $\mathbb C(x)$ over $\mathbb C(t)$ for $t = \dfrac{x^3 - 1}{x^2 - 1}$?

Answer: 2

### Why

Cancel $x - 1$: $t = \frac{x^2 + x + 1}{x + 1}$, in lowest terms. The degree is the larger of the degrees of numerator and denominator.

## 11 · written · 12 marks

This question is about degrees.

(a) Let $F \subseteq L \subseteq K$ with $[L : F]$ and $[K : L]$ finite. Prove that $[K : F] = [K : L][L : F]$.

(b) Let $\alpha$ be algebraic over $F$ of odd degree. Prove that $F(\alpha^2) = F(\alpha)$.

(c) Prove that an angle of $60^\circ$ cannot be divided into three equal parts with ruler and compass.

(d) Find the minimal polynomial of $\sqrt2 + \sqrt5$ over $\mathbb Q$, and prove that it is minimal.

### Solution

(a) Let $(a_i)_{i \le m}$ be a basis of $L/F$ and $(b_j)_{j \le n}$ a basis of $K/L$. We show that the $mn$ products $a_ib_j$ are a basis of $K/F$. *Generating:* each $\beta \in K$ is $\sum_jc_jb_j$ with $c_j \in L$, and $c_j = \sum_ic_{ij}a_i$ with $c_{ij} \in F$. So $\beta = \sum c_{ij}a_ib_j$. *Independent:* let $\sum c_{ij}a_ib_j = 0$ with $c_{ij} \in F$. Then $\sum_j(\sum_ic_{ij}a_i)b_j = 0$ with coefficients in $L$, so $\sum_ic_{ij}a_i = 0$ for each $j$, and so all $c_{ij} = 0$.

(b) $\alpha$ is a root of $x^2 - \alpha^2 \in F(\alpha^2)[x]$. So $[F(\alpha) : F(\alpha^2)]$ is $1$ or $2$. By (a) it divides the odd number $[F(\alpha) : F]$. So it is $1$.

(c) An angle $\theta$ can be constructed if and only if $\cos\theta$ can, and a constructible number has degree a power of $2$ over $\mathbb Q$. The angle $60^\circ$ is constructible, so we have to show that $20^\circ$ is not. From $\cos3\theta = 4\cos^3\theta - 3\cos\theta$ with $\theta = 20^\circ$, $u = 2\cos20^\circ$ satisfies $u^3 - 3u - 1 = 0$. A rational root could only be $\pm1$, and these are not roots. A cubic without rational roots is irreducible over $\mathbb Q$. So $u$ has degree $3$, and is not constructible.

(d) Let $\alpha = \sqrt2 + \sqrt5$. $\alpha^2 = 7 + 2\sqrt{10}$, $(\alpha^2 - 7)^2 = 40$, so $\alpha$ is a root of $x^4 - 14x^2 + 9$. Degree: $\frac1\alpha = \frac{\sqrt5 - \sqrt2}3$, so $\sqrt5 - \sqrt2 \in \mathbb Q(\alpha)$, and $\mathbb Q(\alpha) = \mathbb Q(\sqrt2, \sqrt5)$. This has degree $4$, because $\sqrt5 \notin \mathbb Q(\sqrt2)$: from $5 = (a + b\sqrt2)^2$ we would get $ab = 0$ and $5 = a^2$ or $5 = 2b^2$ with rational $a, b$. So the minimal polynomial has degree $4$ and is $x^4 - 14x^2 + 9$.

### Mark scheme

Part (a), 3 marks:
- 1 mark: products of the two bases.
- 1 mark: they generate.
- 1 mark: they are independent.

Part (b), 2 marks:
- 1 mark: the degree over $F(\alpha^2)$ is at most $2$.
- 1 mark: it divides an odd number.

Part (c), 4 marks:
- 1 mark: constructible numbers have degree a power of $2$.
- 1 mark: the cubic equation for $\cos20^\circ$ or $2\cos20^\circ$.
- 1 mark: irreducibility.
- 1 mark: conclusion.

Part (d), 3 marks:
- 1 mark: the polynomial.
- 2 marks: proof that the degree is $4$ (or that the polynomial is irreducible).

## 12 · written · 12 marks

Let $K$ be the splitting field of $x^4 - 2$ over $\mathbb Q$ in $\mathbb C$, and $\alpha = \sqrt[4]2 > 0$.

(a) Show that $K = \mathbb Q(\alpha, i)$ and that $G = \operatorname{Gal}(K/\mathbb Q)$ is generated by $\sigma$ and $\tau$ with $\sigma(\alpha) = i\alpha$, $\sigma(i) = i$, $\tau(\alpha) = \alpha$, $\tau(i) = -i$. Find $\tau\sigma\tau^{-1}$.

(b) Find the three subgroups of order $4$ and their fixed fields.

(c) Give an intermediate field that is not Galois over $\mathbb Q$, with the reason in the language of fields and in the language of groups.

(d) Prove that $K = \mathbb Q(\alpha + i)$.

### Solution

(a) The roots are $\pm\alpha, \pm i\alpha$, so $K = \mathbb Q(\alpha, i\alpha) = \mathbb Q(\alpha, i)$. $x^4 - 2$ is irreducible by Eisenstein, so $[\mathbb Q(\alpha) : \mathbb Q] = 4$, and $i \notin \mathbb Q(\alpha) \subseteq \mathbb R$. So $[K : \mathbb Q] = 8 = |G|$. An automorphism is given by the images of $\alpha$ (four possibilities) and $i$ (two). As there are eight automorphisms, all combinations occur. So $\sigma$ and $\tau$ exist, and $\sigma^a\tau^b$ ($0 \le a < 4$, $0 \le b < 2$) are eight different ones. $\tau\sigma\tau^{-1}(\alpha) = \tau(i\alpha) = -i\alpha = \sigma^{-1}(\alpha)$ and $\tau\sigma\tau^{-1}(i) = i$. So $\tau\sigma\tau^{-1} = \sigma^{-1}$, and $G$ is dihedral of order $8$.

(b) Subgroups of order $4$ belong to quadratic fields. $\langle\sigma\rangle$ fixes $i$: the fixed field is $\mathbb Q(i)$. $\sigma(\alpha^2) = -\alpha^2$, so $\sigma(\sqrt2) = -\sqrt2$ and $\sigma^2$ fixes $\sqrt2$. $\langle\sigma^2, \tau\rangle = \{1, \sigma^2, \tau, \sigma^2\tau\}$ fixes $\sqrt2$: $\mathbb Q(\sqrt2)$. $\langle\sigma^2, \sigma\tau\rangle = \{1, \sigma^2, \sigma\tau, \sigma^3\tau\}$: $\sigma\tau(i\sqrt2) = \sigma(-i\sqrt2) = i\sqrt2$, so the fixed field is $\mathbb Q(\sqrt{-2})$. In each case the degrees fit: $8/4 = 2$. There are no others: a dihedral group of order $8$ has the cyclic group of rotations and, containing reflections, only the two groups listed, as each subgroup of order $4$ contains the centre $\{1, \sigma^2\}$ and $G/\{1, \sigma^2\}$ has three subgroups of order $2$.

(c) $\mathbb Q(\alpha)$. It contains the root $\alpha$ of the irreducible polynomial $x^4 - 2$, but not the root $i\alpha$. So it is not normal. It is the fixed field of $\{1, \tau\}$. This subgroup is not normal, since $\sigma\tau\sigma^{-1} = \sigma^2\tau$ is not in it.

(d) An element of $G$ sends $\alpha + i$ to $i^a\alpha \pm i$. Suppose $i^a\alpha \pm i = \alpha + i$. Compare: $(i^a - 1)\alpha = i \mp i$. If the sign is $+$, the right side is $0$ and $i^a = 1$, so the automorphism is the identity. If the sign is $-$, $(i^a - 1)\alpha = 2i$ would give $\alpha = \frac{2i}{i^a - 1} \in \mathbb Q(i)$, but $\alpha$ has degree $4$. So only the identity fixes $\alpha + i$. By the fundamental theorem $\mathbb Q(\alpha + i)$ is the fixed field of $\{1\}$, that is $K$.

### Mark scheme

Part (a), 4 marks:
- 1 mark: $K = \mathbb Q(\alpha, i)$.
- 1 mark: degree $8$.
- 1 mark: existence of $\sigma$ and $\tau$ and that they generate.
- 1 mark: $\tau\sigma\tau^{-1} = \sigma^{-1}$.

Part (b), 3 marks:
- 1 mark for each subgroup with its fixed field.

Part (c), 2 marks:
- 1 mark: a correct field with the reason by roots.
- 1 mark: the subgroup is not normal.

Part (d), 3 marks:
- 1 mark: idea to look at the automorphisms that fix $\alpha + i$.
- 2 marks: only the identity does, with proof.

## 13 · written · 12 marks

This question is about finite fields and roots of unity.

(a) Prove that $\mathbb F_{p^n}/\mathbb F_p$ is Galois, and that its group is cyclic of order $n$, generated by the Frobenius automorphism $\varphi(a) = a^p$.

(b) Let $f \in \mathbb F_p[x]$ be irreducible of degree $d$. Prove that $f$ divides $x^{p^n} - x$ if and only if $d \mid n$.

(c) Factor $\Phi_7 = x^6 + x^5 + \dots + 1$ into irreducible polynomials over $\mathbb F_2$, and explain why the factors have the degree that they have.

(d) Let $\zeta = e^{2\pi i/7}$ and $\eta = \zeta + \zeta^2 + \zeta^4$. Show that $\eta$ has degree $2$ over $\mathbb Q$, and deduce $\sqrt{-7} \in \mathbb Q(\zeta)$.

### Solution

(a) $K = \mathbb F_{p^n}$ consists of the roots of $x^{p^n} - x$, whose derivative $-1$ has no zeros. So $K$ is the splitting field of a separable polynomial, and Galois over $\mathbb F_p$ of degree $n$. $\varphi$ is a homomorphism, as $(a + b)^p = a^p + b^p$ in characteristic $p$; it is injective, so bijective on a finite set; and it fixes $\mathbb F_p$ by Fermat's little theorem. If $\varphi^m = 1$ with $m \ge 1$, then all $p^n$ elements of $K$ are roots of $x^{p^m} - x$, so $m \ge n$. So $\varphi$ has order at least $n$ in a group of order $n$, and generates it.

(b) Let $\alpha$ be a root of $f$. $\mathbb F_p(\alpha)$ has $p^d$ elements. If $d \mid n$, then $\alpha^{p^d} = \alpha$, and applying this $n/d$ times gives $\alpha^{p^n} = \alpha$. So $\alpha$ is a root of $x^{p^n} - x$, and its minimal polynomial $f$ (up to a constant) divides it. Conversely, if $f \mid x^{p^n} - x$, then $\alpha \in \mathbb F_{p^n}$, so $\mathbb F_p \subseteq \mathbb F_p(\alpha) \subseteq \mathbb F_{p^n}$, and $d \mid n$ by the tower law.

(c) $\Phi_7 = (x^3 + x + 1)(x^3 + x^2 + 1)$. Multiplying out over $\mathbb F_2$: $x^6 + x^5 + x^3 + x^4 + x^3 + x + x^3 + x^2 + 1 = x^6 + x^5 + x^4 + x^3 + x^2 + x + 1$. Both cubics have no root in $\mathbb F_2$, so they are irreducible. Reason for the degree: a root has multiplicative order $7$. It lies in $\mathbb F_{2^m}$ if and only if $7 \mid 2^m - 1$, and the smallest such $m$ is $3$, the order of $2$ modulo $7$. So every root has degree $3$.

(d) Let $\eta' = \zeta^3 + \zeta^5 + \zeta^6$. $\eta + \eta' = -1$. In $\eta\eta'$ there are nine terms: $\zeta^4, \zeta^6, \zeta^7, \zeta^5, \zeta^7, \zeta^8, \zeta^7, \zeta^9, \zeta^{10}$. This is $3 + (\zeta + \zeta^2 + \dots + \zeta^6) = 2$. So $\eta$ is a root of $x^2 + x + 2$, with discriminant $-7$. This polynomial has no real root, so it is irreducible over $\mathbb Q$, and $\eta$ has degree $2$. $\eta = \frac{-1 \pm \sqrt{-7}}2$, so $\sqrt{-7} = \pm(2\eta + 1) \in \mathbb Q(\zeta)$.

### Mark scheme

Part (a), 4 marks:
- 1 mark: Galois, as the splitting field of a separable polynomial.
- 1 mark: $\varphi$ is an automorphism over $\mathbb F_p$.
- 2 marks: the order of $\varphi$ is $n$.

Part (b), 3 marks:
- 1 mark: $d \mid n$ implies divisibility.
- 2 marks: the converse.

Part (c), 2 marks:
- 1 mark: the factorisation.
- 1 mark: the order of $2$ modulo $7$.

Part (d), 3 marks:
- 2 marks: the quadratic equation.
- 1 mark: irreducibility and conclusion.

## 14 · written · 12 marks

This question is about solving equations by radicals. All fields have characteristic $0$.

(a) State Galois's theorem on solvability by radicals.

(b) Let $p$ be a prime, $F$ a field that contains a primitive $p$-th root of unity $\zeta$, and $K/F$ a Galois extension of degree $p$. Prove that $K = F(\beta)$ for some $\beta$ with $\beta^p \in F$.

(c) Let $f = x^5 - 6x + 3$. Prove that the Galois group of $f$ over $\mathbb Q$ is $S_5$.

(d) Prove that $f$ is not solvable by radicals. You may use that $A_5$ is simple.

### Solution

(a) Let $f \in F[x]$, $\operatorname{char}F = 0$, with splitting field $K$. $f$ is solvable by radicals over $F$ if and only if $\operatorname{Gal}(K/F)$ is a solvable group.

(b) The group has prime order, so it is cyclic, $G = \langle\sigma\rangle$. For $\theta \in K$ let
$$
\beta = \theta + \zeta^{-1}\sigma(\theta) + \zeta^{-2}\sigma^2(\theta) + \dots + \zeta^{-(p - 1)}\sigma^{p - 1}(\theta) .
$$
The different automorphisms $1, \sigma, \dots, \sigma^{p - 1}$ are linearly independent over $K$, so we can choose $\theta$ with $\beta \ne 0$. $\sigma$ fixes $\zeta \in F$, so $\sigma(\beta) = \zeta\beta$. Then $\sigma(\beta^p) = \zeta^p\beta^p = \beta^p$, so $\beta^p \in F$. And $\sigma(\beta) \ne \beta$, so $\beta \notin F$. As $[K : F] = p$ is prime, there is no field strictly between, and $F(\beta) = K$.

(c) $f$ is irreducible by Eisenstein with the prime $3$. So the group $G \le S_5$ acts transitively on the five roots, and $5$ divides $|G|$. By Cauchy's theorem $G$ contains an element of order $5$, a $5$-cycle. Real roots: $f(-2) = -17 < 0$, $f(0) = 3 > 0$, $f(1) = -2 < 0$, $f(2) = 23 > 0$, so there are at least three. $f' = 5x^4 - 6$ has only two real zeros, so by Rolle's theorem there are at most three. So there are exactly three real roots and one pair of complex conjugate ones. Complex conjugation gives an element of $G$ that exchanges these two and fixes the others: a transposition. A subgroup of $S_5$ that contains a $5$-cycle and a transposition is $S_5$: after renaming and taking a power of the $5$-cycle we have $(1\,2)$ and $(1\,2\,3\,4\,5)$; conjugation gives all $(i\ i{+}1)$, and these generate $S_5$.

(d) By (a) and (c) we have to show that $S_5$ is not solvable. Subgroups of solvable groups are solvable. So it is enough that $A_5$ is not solvable. If it were, it would have a normal subgroup $N \ne A_5$ with abelian quotient $A_5/N$. $A_5$ is simple, so $N = 1$, and $A_5$ would be abelian. But $(1\,2\,3)$ and $(3\,4\,5)$ do not commute.

### Mark scheme

Part (a), 1 mark:
- 1 mark: correct statement.

Part (b), 4 marks:
- 1 mark: the sum $\beta$ (or Hilbert's Theorem 90 for $\zeta$).
- 1 mark: $\beta \ne 0$ is possible, by independence.
- 1 mark: $\sigma(\beta) = \zeta\beta$ and $\beta^p \in F$.
- 1 mark: $K = F(\beta)$.

Part (c), 5 marks:
- 1 mark: irreducible.
- 1 mark: a $5$-cycle in $G$.
- 1 mark: exactly three real roots.
- 1 mark: a transposition in $G$.
- 1 mark: these generate $S_5$.

Part (d), 2 marks:
- 1 mark: reduction to $A_5$ or a direct use of the normal subgroups of $S_5$.
- 1 mark: $A_5$ is not solvable.

## 15 · written · 12 marks

This question is about infinite extensions. In (b) and (c) $k$ is a field.

(a) Let $\overline{\mathbb F_p}$ be an algebraic closure of $\mathbb F_p$, $G = \operatorname{Gal}(\overline{\mathbb F_p}/\mathbb F_p)$ and $H = \langle\varphi\rangle$ the subgroup generated by the Frobenius automorphism. Show that $H$ and $G$ have the same fixed field, but $H \ne G$. What does this say about the fundamental theorem of Galois theory for infinite extensions?

(b) Let $x$ be transcendental over $k$ and $t = x + \frac1x$. Prove that $[k(x) : k(t)] = 2$, and that $k(x)/k(t)$ is Galois. State Lüroth's theorem.

(c) Let $k = \mathbb Q$. Parametrise the conic $x^2 + 2y^2 = 3$ by lines through $(1, 1)$. Use your result to find a point with rational coordinates that are not integers.

(d) Prove that the conic $x^2 + 2y^2 = 5$ has no rational point, and conclude that its function field over $\mathbb Q$ is not purely transcendental.

### Solution

(a) An element fixed by $\varphi$ satisfies $a^p = a$, so it lies in $\mathbb F_p$. So both fixed fields are $\mathbb F_p$. $H \ne G$: let $\ell$ be a prime and $L = \bigcup_n\mathbb F_{p^{\ell^n}}$, a subfield of $\overline{\mathbb F_p}$. $L \ne \overline{\mathbb F_p}$, because it does not contain $\mathbb F_{p^q}$ for a prime $q \ne \ell$. $\overline{\mathbb F_p}/L$ is Galois, so there is an automorphism $\sigma \ne 1$ that fixes $L$. If $\sigma = \varphi^m$, then $m \neq 0$ and all elements of the infinite field $L$ would be roots of $x^{p^{|m|}} - x$, which has only finitely many. So $\sigma \notin H$. So different subgroups can have the same fixed field. For infinite extensions the correspondence holds only for the closed subgroups in the Krull topology. $H$ is not closed; its closure is $G$.

(b) $x$ is a root of $X^2 - tX + 1 \in k(t)[X]$, so the degree is at most $2$. The automorphism $\sigma : x \mapsto \frac1x$ of $k(x)$ is not the identity and fixes $t$. So $k(t)$ lies in the fixed field of $\{1, \sigma\}$, and by Artin's theorem $k(x)$ has degree $2$ over this fixed field. So $[k(x) : k(t)] = 2$ and $k(t)$ is the fixed field of a finite group. So the extension is Galois. Lüroth: every field $L$ with $k \subsetneq L \subseteq k(x)$ has the form $L = k(u)$ with some $u \in k(x)$.

(c) Put $x = 1 + s$, $y = 1 + ts$. $(1 + s)^2 + 2(1 + ts)^2 = 3$ gives $s(2 + 4t + s(1 + 2t^2)) = 0$, so $s = -\frac{2 + 4t}{1 + 2t^2}$ and
$$
x = \frac{2t^2 - 4t - 1}{1 + 2t^2}, \qquad y = \frac{1 - 2t - 2t^2}{1 + 2t^2} .
$$
For $t = 2$: $\bigl(-\frac19, -\frac{11}9\bigr)$. Check: $\frac{1 + 242}{81} = 3$.

(d) A rational point gives integers $a, b, c$, not all divisible by $5$, with $a^2 + 2b^2 = 5c^2$, $c \neq 0$. Modulo $5$: $a^2 \equiv -2b^2 = 3b^2$. If $5 \nmid b$, then $3$ would be a square modulo $5$, but the squares are $0, 1, 4$. So $5 \mid b$ and $5 \mid a$. Then $25 \mid 5c^2$ and $5 \mid c$. Contradiction. If the function field were $\mathbb Q(u)$, the coordinates would be rational functions $f_1(u), f_2(u)$ with $f_1^2 + 2f_2^2 = 5$. Put in a rational number $u_0$ that is not a pole. This gives a rational point, a contradiction.

### Mark scheme

Part (a), 4 marks:
- 1 mark: the fixed field of $H$.
- 2 marks: an element of $G$ outside $H$, with proof.
- 1 mark: closed subgroups.

Part (b), 3 marks:
- 1 mark: degree $2$.
- 1 mark: Galois.
- 1 mark: Lüroth's theorem.

Part (c), 2 marks:
- 1 mark: the parametrisation.
- 1 mark: a point.

Part (d), 3 marks:
- 2 marks: no rational point.
- 1 mark: conclusion for the function field.
