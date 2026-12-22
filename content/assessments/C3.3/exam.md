---
title: Topology, final examination
minutes: 180
pass: 50
---

Answer **all** questions. The paper has 100 marks: 40 in Section A and 60 in Section B. The pass mark is 50. No calculator is needed.

**Section A** (questions 1 to 10) asks for short answers, marked as soon as you hand in.

**Section B** (questions 11 to 15) asks for proofs and explained working. Write in full sentences and justify every step. Type your answers, or write on paper and photograph each page. You may quote any theorem from the course, by name or by statement, unless the question asks you to prove it.

## 1 · number · 4 marks
How many topologies on the set $\{a, b\}$ are there?
Answer: 4

### Why

The sets $\emptyset$ and $X$ always belong to the topology; $\{a\}$ and $\{b\}$ may each belong or not.

## 2 · multi · 4 marks
Which of these spaces are compact?
- [x] $[0, 1]^\omega$ with the product topology
- [ ] $[0, 1]^\omega$ with the box topology
- [ ] $[0, 1]$ as a subspace of the Sorgenfrey line $\mathbb R_\ell$
- [x] the Cantor set

### Why

The first by Tychonoff, the last as a closed subset of $[0, 1]$. In the box topology $\{0, 1\}^\omega$ is an infinite closed discrete subset. In $\mathbb R_\ell$ the sets $[0, 1 - \frac1n)$ and $\{1\}$, which is open in $[0, 1]$, form an open covering without finite subcovering.

## 3 · multi · 4 marks
Which properties does the Sorgenfrey line $\mathbb R_\ell$ have?
- [x] first countable
- [ ] second countable
- [x] separable
- [x] normal

### Why

The rational numbers are dense and $[x, x + \frac1n)$ is a base at $x$. A base must contain for each $x$ a set with the least element $x$, so it is uncountable.

## 4 · choice · 4 marks
Let $f: X \to Y$ be a continuous bijection. Which condition makes $f$ a homeomorphism?
- [ ] $X$ is Hausdorff and $Y$ is compact
- [x] $X$ is compact and $Y$ is Hausdorff
- [ ] $X$ and $Y$ are connected
- [ ] $X$ and $Y$ are metrizable

### Why

Closed subsets of $X$ are compact, so are their images, and compact subsets of a Hausdorff space are closed.

## 5 · number · 4 marks
$f: S^1 \to S^1$ is $f(z) = z^3\bar z^5$. What is the degree of $f$?
Answer: -2

### Why

On the circle $\bar z = z^{-1}$, so $f(z) = z^{-2}$.

## 6 · number · 4 marks
A closed surface has the scheme $abcdba^{-1}cd$ after gluing the sides of an octagon. (The labels are $a, b, c, d, b, a^{-1}, c, d$ in this order.) What is its Euler characteristic?
Answer: -1

### Why

The corners fall into two classes, one with six corners and one with two. So $V - E + F = 2 - 4 + 1 = -1$.

## 7 · number · 4 marks
A connected graph has $9$ vertices and $14$ edges. A connected graph covers it with $4$ sheets. What is the rank of the fundamental group of the covering graph?
Answer: 21

### Why

$\chi = 9 - 14 = -5$ below and $-20$ above. The rank is $1 - \chi = 21$.

## 8 · number · 4 marks
How many subgroups of index $2$ has the fundamental group of the closed surface $T_3$?
Answer: 63

### Why

Homomorphisms to $\mathbb Z/2$ are given by six free choices, since the relation is a product of commutators. $2^6 - 1 = 63$.

## 9 · multi · 4 marks
For which spaces is the fundamental group abelian?
- [x] a topological group that is path connected
- [ ] the figure eight
- [x] the complement of a circle that is unknotted in $\mathbb R^3$
- [ ] the Klein bottle

### Why

The second is free on two generators, the third is $\mathbb Z$, and in the Klein bottle $bab^{-1} = a^{-1} \ne a$.

## 10 · number · 4 marks
A diagram of a knot has $9$ crossings and $4$ Seifert circles. What is the genus of the surface given by Seifert's recipe?
Answer: 3

### Why

$\frac{9 - 4 + 1}2 = 3$.

## 11 · written · 12 marks

This question is about compactness.

(a) Define a *compact* space. Show that a compact subset of a Hausdorff space is closed.

(b) Prove the tube lemma: let $Y$ be compact, $x_0 \in X$, and $N$ an open subset of $X \times Y$ that contains $\{x_0\} \times Y$. Then there is a neighbourhood $W$ of $x_0$ with $W \times Y \subseteq N$. Deduce that the product of two compact spaces is compact.

(c) Let $Y$ be compact Hausdorff and $f: X \to Y$ a map whose graph $\{(x, f(x))\}$ is closed in $X \times Y$. Show that $f$ is continuous. Give an example that shows that compactness is needed.

### Solution

(a) $X$ is compact if each open covering has a finite subcovering. Let $C \subseteq X$ be compact and $x \notin C$. For each $c \in C$ choose disjoint open sets $U_c \ni x$, $V_c \ni c$. Finitely many $V_{c_1}, \dots, V_{c_n}$ cover $C$. $U_{c_1} \cap \dots \cap U_{c_n}$ is a neighbourhood of $x$ that does not meet $C$. So $X \setminus C$ is open.

(b) For each $y \in Y$ choose open sets $U_y \ni x_0$, $V_y \ni y$ with $U_y \times V_y \subseteq N$. Finitely many $V_{y_i}$ cover $Y$. $W = \bigcap U_{y_i}$ does it: for $(x, y) \in W \times Y$ we have $y \in V_{y_i}$ for some $i$, so $(x, y) \in U_{y_i} \times V_{y_i} \subseteq N$. Now let $X$ be compact too and $\mathcal A$ an open covering of $X \times Y$. For each $x$ the compact set $\{x\} \times Y$ is covered by finitely many members of $\mathcal A$; let $N_x$ be their union, and $W_x$ as in the lemma. Finitely many $W_x$ cover $X$. For each of these take the finitely many members of $\mathcal A$. Together they cover $X \times Y$.

(c) Let $V$ be an open neighbourhood of $f(x_0)$. The set $G \cap (X \times (Y \setminus V))$, $G$ the graph, is closed and does not meet $\{x_0\} \times Y$. By the tube lemma there is a neighbourhood $W$ of $x_0$ such that $W \times Y$ does not meet it. For $x \in W$ then $(x, f(x)) \notin X \times (Y \setminus V)$, so $f(x) \in V$. Example: $f: \mathbb R \to \mathbb R$, $f(x) = \frac1x$ for $x \ne 0$, $f(0) = 0$. The graph is closed, $f$ is not continuous.

### Mark scheme

Part (a), 3 marks:
- 1 mark: definition.
- 2 marks: proof with finitely many of the disjoint neighbourhoods.

Part (b), 5 marks:
- 3 marks: tube lemma.
- 2 marks: the deduction for the product.

Part (c), 4 marks:
- 3 marks: proof by the tube lemma or an equivalent argument.
- 1 mark: example with closed graph.

## 12 · written · 12 marks

This question is about normal spaces and metrization.

(a) State Urysohn's lemma and the Tietze extension theorem.

(b) Show that every compact Hausdorff space is normal. You may use that disjoint points and closed sets in it can be separated by open sets.

(c) Let $X$ be a normal space with a countable base. Show that there are countably many continuous functions $f_n: X \to [0, 1]$ such that for each point $x_0$ and each neighbourhood $U$ of $x_0$ some $f_n$ is positive at $x_0$ and $0$ outside $U$. Describe how these functions give an embedding of $X$ into $[0, 1]^\omega$. What follows?

(d) Let $X$ be a connected normal space with more than one point. Show that $X$ is uncountable.

### Solution

(a) *Urysohn:* if $A$, $B$ are disjoint closed subsets of a normal space $X$, there is a continuous $f: X \to [0, 1]$ with $f = 0$ on $A$ and $f = 1$ on $B$. *Tietze:* a continuous map of a closed subset $A$ of a normal space $X$ to $[a, b]$, or to $\mathbb R$, can be extended to a continuous map of $X$ to $[a, b]$, or to $\mathbb R$.

(b) Let $A$, $B$ be disjoint and closed. For $a \in A$ choose disjoint open $U_a \ni a$, $V_a \supseteq B$. $A$ is compact, so finitely many $U_{a_i}$ cover it. $\bigcup U_{a_i}$ and $\bigcap V_{a_i}$ are disjoint open sets that contain $A$ and $B$.

(c) Let $\{B_n\}$ be a countable base. For each pair $(n, m)$ with $\overline B_n \subseteq B_m$ choose by Urysohn's lemma $g_{n, m}$ with $g_{n, m} = 1$ on $\overline B_n$ and $0$ outside $B_m$. There are countably many pairs. For $x_0 \in U$ choose $B_m$ with $x_0 \in B_m \subseteq U$, and by regularity $B_n$ with $x_0 \in B_n \subseteq \overline B_n \subseteq B_m$. Then $g_{n, m}(x_0) = 1$ and $g_{n, m} = 0$ outside $U$. Number the functions $f_1, f_2, \dots$ and let $F(x) = (f_1(x), f_2(x), \dots)$. $F$ is continuous into the product, one-to-one (separate $x$ from $y$ with $U = X \setminus \{y\}$), and open onto the image: if $x_0 \in U$ and $f_n(x_0) > 0$, $f_n = 0$ outside $U$, then $F(U)$ contains the points of $F(X)$ whose $n$-th coordinate is positive, an open set that contains $F(x_0)$. As $[0, 1]^\omega$ is metrizable, $X$ is metrizable.

(d) Let $x \ne y$. Urysohn gives $f: X \to [0, 1]$ with $f(x) = 0$, $f(y) = 1$. $f(X)$ is connected and contains $0$ and $1$, so $f(X) = [0, 1]$, which is uncountable. So $X$ is uncountable.

### Mark scheme

Part (a), 2 marks:
- 1 mark: each theorem.

Part (b), 3 marks:
- 2 marks: choice of neighbourhoods and finite covering.
- 1 mark: union and intersection are disjoint and open.

Part (c), 5 marks:
- 2 marks: countably many functions with the property.
- 2 marks: embedding, with an argument for openness onto the image.
- 1 mark: $X$ is metrizable.

Part (d), 2 marks:
- 2 marks: Urysohn function and connected image.

## 13 · written · 12 marks

This question is about complete metric spaces and Baire's theorem.

(a) Define a *Baire space* and state the Baire category theorem.

(b) Prove that a non-empty complete metric space is not the union of countably many closed sets with empty interior.

(c) Show that $\mathbb Q$ is not the intersection of countably many open subsets of $\mathbb R$. Deduce that there is no function $f: \mathbb R \to \mathbb R$ that is continuous exactly at the rational points. You may use that the set of the points of continuity is an intersection of countably many open sets.

(d) Let $f_n: [0, 1] \to \mathbb R$ be continuous such that for each $x$ the sequence $(f_n(x))$ is bounded. Show that there are an interval $J$ with more than one point and a number $M$ with $|f_n(x)| \le M$ for all $x \in J$ and all $n$.

### Solution

(a) $X$ is a Baire space if each union of countably many closed sets with empty interior has empty interior (equivalently, each intersection of countably many dense open sets is dense). Theorem: each complete metric space and each compact Hausdorff space is a Baire space.

(b) Let $A_1, A_2, \dots$ be closed with empty interior. $X \setminus A_1$ is open and not empty; choose a closed ball $C_1$ in it with radius $r_1 \in (0, 1]$. If the closed ball $C_{n - 1}$ is chosen with positive radius, its open ball is not contained in $A_n$. So there is a closed ball $C_n$ inside it that does not meet $A_n$, of radius at most $\frac1n$. The centres form a Cauchy sequence, since from $n$ on they lie in $C_n$. Its limit $x$ lies in all $C_n$, as these are closed. So $x \notin A_n$ for all $n$.

(c) Let $\mathbb Q = \bigcap U_n$ with open $U_n$. Each $U_n$ contains $\mathbb Q$, so it is dense, and $\mathbb R \setminus U_n$ is closed with empty interior. $\mathbb R$ is the union of the countably many sets $\mathbb R \setminus U_n$ and $\{q\}$, $q \in \mathbb Q$, all closed with empty interior. This contradicts (b). The set of points of continuity of $f$ is of this form, so it is not $\mathbb Q$.

(d) Let $A_M = \{x : |f_n(x)| \le M \text{ for all } n\}$ for $M \in \mathbb N$. It is an intersection of closed sets, so closed. By assumption $[0, 1] = \bigcup A_M$. $[0, 1]$ is complete, so by (b) some $A_M$ has an interior point, and it contains an interval $J$.

### Mark scheme

Part (a), 2 marks:
- 1 mark: definition.
- 1 mark: theorem.

Part (b), 4 marks:
- 2 marks: construction of the balls.
- 2 marks: Cauchy sequence, and the limit is in no $A_n$.

Part (c), 3 marks:
- 2 marks: $\mathbb R$ would be a countable union of such sets.
- 1 mark: deduction for $f$.

Part (d), 3 marks:
- 2 marks: the sets $A_M$ are closed and cover $[0, 1]$.
- 1 mark: Baire.

## 14 · written · 12 marks

This question is about the fundamental group.

(a) Let $p: E \to B$ be a covering map with $E$ simply connected and $p(e_0) = b_0$. Define the lifting correspondence $\phi: \pi_1(B, b_0) \to p^{-1}(b_0)$ and show that it is a bijection. (You may use the theorems on lifting paths and path homotopies.) Deduce that $\pi_1(P^2)$ has two elements.

(b) Prove that there is no retraction of the disc $B^2$ onto $S^1$, and deduce that every continuous map $f: B^2 \to B^2$ has a fixed point.

(c) Let $X$ be the space obtained from the figure eight with the loops $a$ and $b$ by attaching one disc along $a^2b^3$ and another along $ab^2$. Find $\pi_1(X)$.

### Solution

(a) For $[f] \in \pi_1(B, b_0)$ let $\tilde f$ be the lifting of $f$ with $\tilde f(0) = e_0$, and $\phi([f]) = \tilde f(1)$. Path homotopic loops have liftings with the same end, so $\phi$ is well defined. *Onto:* for $e \in p^{-1}(b_0)$ take a path $\tilde f$ in $E$ from $e_0$ to $e$; $f = p \circ \tilde f$ is a loop with $\phi([f]) = e$. *One-to-one:* if $\tilde f(1) = \tilde g(1)$, then $\tilde f$ and $\tilde g$ are path homotopic, because $E$ is simply connected. Apply $p$ to the homotopy: $[f] = [g]$. $S^2 \to P^2$ is a covering with $S^2$ simply connected, and each fibre has two points.

(b) Let $r: B^2 \to S^1$ be a retraction and $j: S^1 \to B^2$ the inclusion. $r \circ j = \operatorname{id}$, so $r_* \circ j_* = \operatorname{id}$ on $\pi_1(S^1) \cong \mathbb Z$. But $j_*$ goes to $\pi_1(B^2) = 1$. Contradiction. If $f(x) \ne x$ for all $x$, let $r(x)$ be the point where the ray from $f(x)$ through $x$ leaves the disc. $r$ is continuous (it is given by the greater solution of a quadratic equation whose coefficients depend continuously on $x$), and $r(x) = x$ for $x \in S^1$: a retraction.

(c) $\pi_1$ of the figure eight is free on $a$, $b$. Each disc adds a relation: $\pi_1(X) = \langle a, b \mid a^2b^3, ab^2\rangle$. From the second $a = b^{-2}$. Then $a^2b^3 = b^{-4}b^3 = b^{-1}$. So $b = 1$ and $a = 1$. $X$ is simply connected.

### Mark scheme

Part (a), 5 marks:
- 1 mark: definition, well defined.
- 1 mark: onto.
- 2 marks: one-to-one.
- 1 mark: projective plane.

Part (b), 4 marks:
- 2 marks: no retraction.
- 2 marks: construction of $r$ from a map without fixed points.

Part (c), 3 marks:
- 1 mark: presentation.
- 2 marks: the group is trivial.

## 15 · written · 12 marks

This question is about surfaces, coverings and knots.

(a) State the classification theorem for closed surfaces. A hexagon is glued with the scheme $abcab^{-1}c$. Find the number of classes of corners, the Euler characteristic and the surface.

(b) Show that a closed surface that covers the Klein bottle with finitely many sheets is a torus or a Klein bottle. Show that both really occur with two sheets.

(c) Let $F$ be free on $a$, $b$ and $H$ the kernel of $F \to \mathbb Z/3$, $a \mapsto 1$, $b \mapsto 0$. Draw or describe the covering space of the figure eight that belongs to $H$, and give free generators of $H$.

(d) The group of the trefoil is $\langle x, y \mid xyx = yxy\rangle$. Show that the trefoil is not equivalent to the trivial knot.

### Solution

(a) Each closed connected surface is homeomorphic to exactly one of $S^2$, $T_n$ ($n \ge 1$, the sphere with $n$ handles), $P_m$ ($m \ge 1$, the sphere with $m$ cross-caps). Number the corners $1, \dots, 6$, corner $i$ before the $i$-th side. The two sides $a$ give $1 \sim 4$, $2 \sim 5$; the sides $b$ give $2 \sim 6$, $3 \sim 5$; the sides $c$ give $3 \sim 6$, $4 \sim 1$. Two classes, $\{1, 4\}$ and $\{2, 3, 5, 6\}$. $\chi = 2 - 3 + 1 = 0$. The label $a$ occurs twice in the same direction, so the surface is not orientable: the Klein bottle $P_2$.

(b) Let $S \to K$ have $n$ sheets. Lift a fine triangulation of $K$: $\chi(S) = n\chi(K) = 0$. $S$ is connected (or take a component), so it is $T$ or $P_2 = K$, the only closed surfaces with $\chi = 0$. $\mathbb R^2$ is the universal covering space of $K$ with the group generated by $a(x, y) = (x, y + 1)$ and $b(x, y) = (x + 1, 1 - y)$. The words with an even number of $b$ form a subgroup of index $2$ that consists of translations: the orbit space is a torus. The subgroup generated by $a^2$ and $b$ (the kernel of $a \mapsto 1$, $b \mapsto 0$ to $\mathbb Z/2$) also has index $2$ and contains $b$, which reverses the orientation: the orbit space is a Klein bottle.

(c) Three points $0, 1, 2$ over the crossing. The $a$-edges form a triangle $0 \to 1 \to 2 \to 0$, and at each point there is a loop $b$. The covering is regular with the group $\mathbb Z/3$. Maximal tree: $0 \to 1 \to 2$. The other edges give $a^3$, $b$, $aba^{-1}$, $a^2ba^{-2}$. Four free generators, which fits the index formula $3 \cdot 1 + 1$.

(d) If $h$ is a homeomorphism of $\mathbb R^3$ that takes the trefoil to the circle, the complements are homeomorphic and the groups isomorphic. The trivial knot has the group $\mathbb Z$. But $x \mapsto (1\,2)$, $y \mapsto (2\,3)$ respects the relation, as both sides become $(1\,3)$. So the group of the trefoil is mapped onto $S_3$ and is not abelian.

### Mark scheme

Part (a), 4 marks:
- 1 mark: theorem with the full list.
- 2 marks: classes of corners and Euler characteristic.
- 1 mark: the surface, with a reason.

Part (b), 3 marks:
- 1 mark: $\chi = 0$ and conclusion.
- 2 marks: one example each.

Part (c), 3 marks:
- 1 mark: covering space.
- 2 marks: four generators.

Part (d), 2 marks:
- 1 mark: homomorphism onto a non-abelian group.
- 1 mark: invariance of the group and the group of the trivial knot.
