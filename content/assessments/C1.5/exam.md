---
title: Discrete mathematics, final examination
minutes: 180
pass: 50
---

Answer **all** questions. The paper has 100 marks: 40 in Section A and 60 in Section B. The pass mark is 50. No calculator is needed or expected.

**Section A** (questions 1 to 10) asks for short answers, marked as soon as you hand in. Where an answer is a fraction you may type it as $a/b$.

**Section B** (questions 11 to 15) asks for proofs and explained working. Write in full sentences and justify every step. Type your answers, or write on paper and photograph each page. You may quote any theorem from the course, by name or by statement, unless the question asks you to prove it.

## 1 · number · 4 marks

How many $5$-card hands from a standard $52$-card deck contain exactly $2$ aces?

Answer: 103776

### Why

Choose $2$ of the $4$ aces and $3$ of the $48$ other cards: $\binom42\binom{48}3 = 6 \cdot 17296 = 103776$.

## 2 · number · 4 marks

Solve $a_n = 4a_{n-1} - 4a_{n-2}$ with $a_0 = 1$, $a_1 = 4$. What is $a_5$?

Answer: 192

### Why

The characteristic equation $r^2 - 4r + 4 = (r - 2)^2$ has the repeated root $2$, so $a_n = (\alpha + \beta n)2^n$. Then $\alpha = 1$ and $2(\alpha + \beta) = 4$ give $\beta = 1$, so $a_n = (n + 1)2^n$ and $a_5 = 6 \cdot 32 = 192$.

## 3 · number · 4 marks

How many functions from a $6$-element set onto a $3$-element set are there?

Answer: 540

### Why

By inclusion and exclusion over the missed values: $3^6 - 3 \cdot 2^6 + 3 \cdot 1^6 = 729 - 192 + 3 = 540$. (This is $3!\,{6 \brace 3} = 6 \cdot 90$.)

## 4 · number · 4 marks

What is the Stirling subset number ${5 \brace 3}$?

Answer: 25

### Why

Use ${n \brace k} = k{n - 1 \brace k} + {n - 1 \brace k - 1}$: ${5 \brace 3} = 3{4 \brace 3} + {4 \brace 2} = 3 \cdot 6 + 7 = 25$. Directly: block sizes $3, 1, 1$ give $\binom53 = 10$ partitions, and $2, 2, 1$ give $\frac{5 \cdot \binom42}{2} = 15$.

## 5 · number · 4 marks

Two fair dice are rolled. Given that at least one shows a $6$, what is the probability that the total is at least $10$? You may type a fraction as $a/b$.

Answer: 5/11

### Why

$11$ outcomes have at least one $6$. Of these, the totals at least $10$ are $(4, 6), (5, 6), (6, 6), (6, 5), (6, 4)$: $5$ outcomes. So the conditional probability is $\frac5{11}$.

## 6 · number · 4 marks

How many labelled trees are there on $6$ vertices?

Answer: 1296

### Why

By Cayley's formula, $n^{n-2} = 6^4 = 1296$.

## 7 · number · 4 marks

A simple connected planar graph has $10$ vertices, and every face of a plane drawing, including the outer one, is a triangle. How many edges does it have?

Answer: 24

### Why

Each face has $3$ edges and each edge borders $2$ faces, so $3f = 2e$. With Euler's formula $v - e + f = 2$: $10 - e + \frac{2e}3 = 2$, so $e = 24$. This is the maximum, $3v - 6$.

## 8 · number · 4 marks

What is the chromatic number of the Petersen graph?

Answer: 3

### Why

It contains $5$-cycles (the outer pentagon), which are odd and need $3$ colours, so the chromatic number is at least $3$. And $3$ colours suffice: by Brooks' theorem a connected graph of maximum degree $3$ that is neither complete nor an odd cycle can be coloured with $3$ colours. (An explicit colouring is also easy to find by hand, colouring greedily round the outer and then the inner cycle.)

## 9 · multi · 4 marks

Which graphs have an Euler circuit?

- [x] $K_5$
- [ ] $K_4$
- [ ] $Q_3$
- [x] $K_{2,4}$

### Why

A connected graph has an Euler circuit exactly when every degree is even. $K_5$ is $4$-regular, and $K_{2,4}$ has degrees $4$ and $2$. $K_4$ and $Q_3$ are $3$-regular.

## 10 · number · 4 marks

In the Josephus problem with every second person removed, what is $J(41)$?

Answer: 19

### Why

$41 = 32 + 9$, so $J(41) = 2 \cdot 9 + 1 = 19$.

## 11 · written · 12 marks

Let $n \ge 1$.

(a) Give a combinatorial proof that $\displaystyle\sum_{k=0}^{n}\binom nk = 2^n$.

(b) Give a combinatorial proof that $\displaystyle\sum_{k=0}^{n}k\binom nk = n2^{n-1}$, by counting pairs (committee, chair) in two ways.

(c) Deduce from (a) and (b) that $\displaystyle\sum_{k=0}^n(2k - n)\binom nk = 0$, and explain this by a symmetry of Pascal's triangle.

### Solution

(a) Count the subsets of an $n$-element set $S$. Each element is in or out, so there are $2^n$ subsets by the product rule. Sorting them by size, there are $\binom nk$ of size $k$, so the total is also $\sum_k\binom nk$. Both count the same set, so they are equal. $\blacksquare$

(b) Count the pairs $(C, c)$ where $C \subseteq S$ is a committee and $c \in C$ is its chair. Choosing the committee first: a committee of size $k$ can be chosen in $\binom nk$ ways and its chair in $k$ ways, giving $\sum_k k\binom nk$. Choosing the chair first: $n$ ways, then any subset of the other $n - 1$ people to join, $2^{n-1}$ ways, giving $n2^{n-1}$. So the two are equal. $\blacksquare$

(c) $\sum_k(2k - n)\binom nk = 2 \cdot n2^{n-1} - n \cdot 2^n = 0$. By symmetry, $\binom nk = \binom n{n - k}$, and replacing $k$ by $n - k$ turns $2k - n$ into $n - 2k$, so the sum equals its own negative and is $0$.

### Mark scheme

Part (a), 3 marks:
- 1 mark: naming the set being counted (subsets of an $n$-set).
- 2 marks: the two counts, by elements and by size.

Part (b), 6 marks:
- 2 marks: defining the pairs (committee, chair) clearly.
- 2 marks: the count by committee first, $\sum k\binom nk$.
- 2 marks: the count by chair first, $n2^{n-1}$.
- An algebraic proof (differentiating $(1 + x)^n$ or by absorption) earns at most 3 marks, since a combinatorial proof is asked for.

Part (c), 3 marks:
- 2 marks: the deduction from (a) and (b).
- 1 mark: the symmetry explanation.

## 12 · written · 12 marks

Let $a_0 = 0$, $a_1 = 1$ and $a_n = 5a_{n-1} - 6a_{n-2}$ for $n \ge 2$, and let $A(x) = \displaystyle\sum_{n \ge 0}a_nx^n$.

(a) Show that $A(x) = \dfrac{x}{1 - 5x + 6x^2}$.

(b) Use partial fractions to find a closed form for $a_n$.

(c) Check your formula for $n = 0, 1, 2, 3$ against the recurrence.

### Solution

(a) Multiply the recurrence by $x^n$ and sum over $n \ge 2$:
$$
\sum_{n \ge 2}a_nx^n = 5x\sum_{n \ge 2}a_{n-1}x^{n-1} - 6x^2\sum_{n \ge 2}a_{n-2}x^{n-2}.
$$
The left side is $A(x) - a_0 - a_1x = A(x) - x$. On the right, the first sum is $A(x) - a_0 = A(x)$ and the second is $A(x)$. So $A(x) - x = 5xA(x) - 6x^2A(x)$, and $A(x)(1 - 5x + 6x^2) = x$. $\blacksquare$

(b) $1 - 5x + 6x^2 = (1 - 2x)(1 - 3x)$. Write $\dfrac{x}{(1 - 2x)(1 - 3x)} = \dfrac{P}{1 - 3x} + \dfrac{Q}{1 - 2x}$. Then $x = P(1 - 2x) + Q(1 - 3x)$. Putting $x = \frac13$: $\frac13 = P \cdot \frac13$, so $P = 1$. Putting $x = \frac12$: $\frac12 = Q \cdot \left(-\frac12\right)$, so $Q = -1$. Hence
$$
A(x) = \frac1{1 - 3x} - \frac1{1 - 2x} = \sum_{n \ge 0}(3^n - 2^n)x^n,
$$
and $a_n = 3^n - 2^n$.

(c) The formula gives $0$, $1$, $9 - 4 = 5$, $27 - 8 = 19$. The recurrence gives $a_2 = 5 \cdot 1 - 0 = 5$ and $a_3 = 5 \cdot 5 - 6 \cdot 1 = 19$. They agree.

### Mark scheme

Part (a), 5 marks:
- 2 marks: multiplying by $x^n$ and summing over the right range.
- 2 marks: expressing each sum in terms of $A(x)$, with the initial terms handled correctly.
- 1 mark: solving for $A(x)$.

Part (b), 5 marks:
- 1 mark: factoring the denominator.
- 2 marks: finding the partial fraction constants.
- 2 marks: expanding as geometric series to read off $a_n = 3^n - 2^n$.

Part (c), 2 marks: the four checks.

## 13 · written · 12 marks

A derangement of $\{1, 2, \dots, n\}$ is a permutation with no fixed point. Let $D_n$ be the number of derangements.

(a) Use the principle of inclusion and exclusion to prove that
$$
D_n = n!\sum_{k=0}^{n}\frac{(-1)^k}{k!}.
$$

(b) Deduce that $D_n = nD_{n-1} + (-1)^n$ for $n \ge 2$, and compute $D_4$ and $D_5$.

### Solution

(a) Let $A_i$ be the set of permutations fixing $i$. For a set $I$ of $k$ indices, the permutations fixing every $i \in I$ permute the other $n - k$ elements freely, so $\left|\bigcap_{i \in I}A_i\right| = (n - k)!$, and there are $\binom nk$ such sets $I$. By inclusion and exclusion,
$$
|A_1 \cup \cdots \cup A_n| = \sum_{k=1}^n(-1)^{k+1}\binom nk(n - k)! = \sum_{k=1}^n(-1)^{k+1}\frac{n!}{k!}.
$$
The derangements are the permutations in none of the $A_i$, so
$$
D_n = n! - \sum_{k=1}^n(-1)^{k+1}\frac{n!}{k!} = n!\sum_{k=0}^n\frac{(-1)^k}{k!}. \qquad \blacksquare
$$

(b) From (a),
$$
nD_{n-1} = n \cdot (n - 1)!\sum_{k=0}^{n-1}\frac{(-1)^k}{k!} = n!\sum_{k=0}^{n-1}\frac{(-1)^k}{k!} = D_n - n!\frac{(-1)^n}{n!} = D_n - (-1)^n.
$$
So $D_n = nD_{n-1} + (-1)^n$. With $D_1 = 0$: $D_2 = 0 + 1 = 1$, $D_3 = 3 - 1 = 2$, $D_4 = 8 + 1 = 9$, $D_5 = 45 - 1 = 44$. $\blacksquare$

### Mark scheme

Part (a), 7 marks:
- 1 mark: defining the sets $A_i$.
- 3 marks: computing $\left|\bigcap_{i \in I}A_i\right| = (n - k)!$ with justification, and the number $\binom nk$ of such intersections.
- 2 marks: applying inclusion and exclusion with the correct signs.
- 1 mark: simplifying to the stated formula.

Part (b), 5 marks:
- 3 marks: deriving the recurrence from (a).
- 2 marks: $D_4 = 9$ and $D_5 = 44$, with working.

## 14 · written · 12 marks

A tree is a connected graph with no cycles.

(a) Prove that every tree with at least $2$ vertices has at least $2$ leaves (vertices of degree $1$).

(b) Prove by induction that every tree with $n$ vertices has $n - 1$ edges.

(c) A tree has $3$ vertices of degree $3$, $2$ of degree $2$, and every other vertex is a leaf. How many leaves does it have?

### Solution

(a) Let $P = v_0v_1\cdots v_k$ be a longest path in the tree $T$ (one exists since $T$ is finite, and $k \ge 1$ since $T$ is connected with at least $2$ vertices, so has an edge). Suppose $v_0$ had a neighbour $w \ne v_1$. If $w$ were on $P$, say $w = v_j$ with $j \ge 2$, then $v_0v_1\cdots v_jv_0$ would be a cycle, impossible. If $w$ were not on $P$, then $wv_0v_1\cdots v_k$ would be a longer path, contradicting the choice of $P$. So $\deg v_0 = 1$, and likewise $\deg v_k = 1$. Since $v_0 \ne v_k$, $T$ has at least two leaves. $\blacksquare$

(b) *Base case.* A tree with $1$ vertex has $0$ edges.

*Inductive step.* Let $n \ge 1$ and suppose every tree with $n$ vertices has $n - 1$ edges. Let $T$ have $n + 1 \ge 2$ vertices. By (a) it has a leaf $v$. Removing $v$ and its one edge leaves a graph $T'$ with $n$ vertices. $T'$ has no cycles (it is a subgraph of $T$), and it is connected: a path in $T$ between two vertices other than $v$ cannot pass through $v$, since a path entering $v$ must leave by a different edge and $v$ has only one. So $T'$ is a tree with $n - 1$ edges, and $T$ has $n$ edges. $\blacksquare$

(c) Let $\ell$ be the number of leaves. The tree has $n = 3 + 2 + \ell$ vertices and $n - 1$ edges, and by the handshaking theorem the degrees sum to $2(n - 1)$:
$$
3 \cdot 3 + 2 \cdot 2 + \ell = 2(5 + \ell - 1).
$$
So $13 + \ell = 8 + 2\ell$, and $\ell = 5$.

### Mark scheme

Part (a), 4 marks:
- 1 mark: taking a longest path, with its existence justified.
- 2 marks: showing an end has no other neighbour, in both cases (on the path: a cycle; off the path: a longer path).
- 1 mark: concluding there are two leaves.

Part (b), 5 marks:
- 1 mark: base case.
- 1 mark: using (a) to remove a leaf.
- 2 marks: showing $T'$ is a tree (connected and acyclic).
- 1 mark: concluding.

Part (c), 3 marks:
- 2 marks: setting up the handshaking equation with $n - 1$ edges.
- 1 mark: $\ell = 5$.

## 15 · written · 12 marks

Let $G$ be a connected simple planar graph with $v \ge 3$ vertices and $e$ edges, drawn in the plane with $f$ faces.

(a) Prove that $e \le 3v - 6$. You may use Euler's formula $v - e + f = 2$.

(b) Deduce that $K_5$ is not planar.

(c) Prove that $G$ has a vertex of degree at most $5$.

### Solution

(a) If $G$ is a tree, then $e = v - 1 \le 3v - 6$ since $v \ge 3$ (indeed $2v \ge 5$). Otherwise, every face is bounded by a closed walk of at least $3$ edges, since $G$ is simple (no loops or multiple edges) and has at least $3$ vertices. Count pairs (face, edge on its boundary): each face contributes at least $3$, and each edge borders at most $2$ faces. So $3f \le 2e$, that is $f \le \frac{2e}3$. By Euler's formula, $2 = v - e + f \le v - e + \frac{2e}3 = v - \frac e3$, so $e \le 3v - 6$. $\blacksquare$

(b) $K_5$ is connected and simple, with $v = 5$ and $e = \binom52 = 10$. If it were planar, (a) would give $10 \le 3 \cdot 5 - 6 = 9$, which is false. So $K_5$ is not planar. $\blacksquare$

(c) Suppose every vertex had degree at least $6$. By the handshaking theorem, $2e = \sum\deg v \ge 6v$, so $e \ge 3v$, contradicting $e \le 3v - 6$. So some vertex has degree at most $5$. $\blacksquare$

### Mark scheme

Part (a), 6 marks:
- 1 mark: handling the case without cycles (or $f = 1$) separately, or explaining why faces have at least $3$ edges in general.
- 3 marks: the double count giving $3f \le 2e$, with the reason each face has at least $3$ edges and each edge at most $2$ faces.
- 2 marks: combining with Euler's formula to get $e \le 3v - 6$.

Part (b), 2 marks: the edge count $10 > 9$ and the conclusion.

Part (c), 4 marks:
- 1 mark: assuming all degrees at least $6$.
- 2 marks: the handshaking theorem to get $e \ge 3v$.
- 1 mark: the contradiction with (a).
