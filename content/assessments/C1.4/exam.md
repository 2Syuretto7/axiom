---
title: Elementary number theory, final examination
minutes: 180
pass: 50
---

Answer **all** questions. The paper has 100 marks: 30 in Section A and 70 in Section B. The pass mark is 50. No calculator is needed or expected.

**Section A** (questions 1 to 10) asks for short answers, marked as soon as you hand in.

**Section B** (questions 11 to 16) asks for proofs. Write them as you would in a university examination: full sentences, every step justified, each given and goal clear. Type them, or write on paper and photograph each page. You may quote any theorem from the course, by name or by statement, unless the question asks you to prove it.

## 1 · number · 3 marks

What is $\gcd(1071, 462)$?

Answer: 21

### Why

$1071 = 2 \cdot 462 + 147$; $462 = 3 \cdot 147 + 21$; $147 = 7 \cdot 21$. The last non-zero remainder is $21$.

## 2 · number · 3 marks

The equation $1071x + 462y = 21$ has a solution with $x = -3$. What is $y$?

Answer: 7

### Why

$1071 \cdot (-3) = -3213$, and $21 + 3213 = 3234 = 462 \cdot 7$. Working back through the Euclidean algorithm gives the same: $21 = 462 - 3 \cdot 147 = 462 - 3(1071 - 2 \cdot 462) = 7 \cdot 462 - 3 \cdot 1071$.

## 3 · number · 3 marks

Find the least positive $x$ with $x \equiv 3 \pmod 4$, $x \equiv 4 \pmod 5$ and $x \equiv 1 \pmod 9$.

Answer: 19

### Why

$x \equiv 3 \pmod 4$ and $x \equiv 4 \pmod 5$ together say $x \equiv -1 \pmod{20}$: $19, 39, 59, \dots$. And $19 = 2 \cdot 9 + 1$. The moduli are pairwise coprime, so the solution is unique modulo $180$.

## 4 · number · 3 marks

What is the remainder when $5^{2026}$ is divided by $13$?

Answer: 12

### Why

$5^2 = 25 \equiv -1 \pmod{13}$, so $5^4 \equiv 1$. Since $2026 = 4 \cdot 506 + 2$, $5^{2026} \equiv 5^2 \equiv -1 \equiv 12$.

## 5 · number · 3 marks

What is $\sigma(2^4 \cdot 3^2)$, the sum of the divisors of $144$?

Answer: 403

### Why

$\sigma(2^4) = 31$ and $\sigma(3^2) = 13$, and $\sigma$ is multiplicative: $31 \cdot 13 = 403$.

## 6 · number · 3 marks

What is $\phi(5040)$, where $5040 = 2^4 \cdot 3^2 \cdot 5 \cdot 7$?

Answer: 1152

### Why

$\phi(5040) = 5040 \cdot \frac12 \cdot \frac23 \cdot \frac45 \cdot \frac67 = 8 \cdot 6 \cdot 4 \cdot 6 = 1152$. (Or $\phi(16)\phi(9)\phi(5)\phi(7) = 8 \cdot 6 \cdot 4 \cdot 6$.)

## 7 · number · 3 marks

What is the order of $2$ modulo $13$?

Answer: 12

### Why

The order divides $12$. $2^4 = 16 \equiv 3$, $2^6 = 64 \equiv 12 \equiv -1$, so $2^{12} \equiv 1$ while $2^4, 2^6 \ne 1$, which rules out every proper divisor of $12$ ($1, 2, 3, 4, 6$ all divide $4$ or $6$). So $2$ is a primitive root of $13$.

## 8 · number · 3 marks

What is the Legendre symbol $\left(\dfrac{6}{37}\right)$?

Answer: -1

### Why

$\left(\frac6{37}\right) = \left(\frac2{37}\right)\left(\frac3{37}\right)$. Since $37 \equiv 5 \pmod 8$, $\left(\frac2{37}\right) = -1$. Since $37 \equiv 1 \pmod 4$, reciprocity gives $\left(\frac3{37}\right) = \left(\frac{37}3\right) = \left(\frac13\right) = 1$. So $\left(\frac6{37}\right) = -1$: $6$ is not a square modulo $37$.

## 9 · number · 3 marks

What is $\mu(1) + \mu(2) + \cdots + \mu(10)$?

Answer: -1

### Why

The values are $1, -1, -1, 0, -1, 1, -1, 0, 0, 1$ for $n = 1$ to $10$. Their sum is $-1$.

## 10 · choice · 3 marks

Which number is a sum of two squares?

- [ ] $147 = 3 \cdot 7^2$
- [x] $425 = 5^2 \cdot 17$
- [ ] $231 = 3 \cdot 7 \cdot 11$
- [ ] $99 = 3^2 \cdot 11$

### Why

$n$ is a sum of two squares exactly when each prime $\equiv 3 \pmod 4$ divides it to an even power. In $425$ the primes are $5$ and $17$, both $\equiv 1 \pmod 4$; indeed $425 = 20^2 + 5^2$. The others have $3$ or $11$ to an odd power.

## 11 · written · 10 marks

Let $a$, $b$, $c$ be integers with $\gcd(a, b) = 1$.

(a) Prove that if $a \mid bc$, then $a \mid c$.

(b) Deduce that if a prime $p$ divides $bc$, then $p \mid b$ or $p \mid c$.

### Solution

(a) Since $\gcd(a, b) = 1$, there are integers $x$ and $y$ with $ax + by = 1$. Multiplying by $c$, $c = acx + bcy$. Now $a \mid acx$, and $a \mid bc$ by hypothesis, so $a \mid bcy$. Hence $a$ divides the sum, $c$. $\blacksquare$

(b) Suppose $p \mid bc$ and $p \nmid b$. The only positive divisors of $p$ are $1$ and $p$, and $p$ does not divide $b$, so $\gcd(p, b) = 1$. By (a), $p \mid c$. $\blacksquare$

### Mark scheme

Part (a), 7 marks:
- 2 marks: writing $1 = ax + by$ for integers $x, y$, citing the gcd as a linear combination.
- 2 marks: multiplying by $c$.
- 3 marks: showing $a$ divides both terms and hence $c$.
- A proof that uses unique factorisation earns at most 3 marks, since unique factorisation is itself proved from this lemma.

Part (b), 3 marks:
- 2 marks: $\gcd(p, b) = 1$ when $p \nmid b$, with the reason.
- 1 mark: applying (a).

## 12 · written · 12 marks

(a) Prove that the product of two integers of the form $4k + 1$ is again of that form.

(b) Prove that there are infinitely many primes of the form $4k + 3$.

### Solution

(a) $(4a + 1)(4b + 1) = 16ab + 4a + 4b + 1 = 4(4ab + a + b) + 1$. By induction, any finite product of such integers is of the form $4k + 1$. $\blacksquare$

(b) Suppose, for a contradiction, that there are only finitely many such primes, $q_1, q_2, \dots, q_s$. Let
$$
N = 4q_1q_2\cdots q_s - 1.
$$
Then $N > 1$ and $N$ is odd, and $N = 4(q_1\cdots q_s - 1) + 3$ is of the form $4k + 3$. Every prime factor of $N$ is odd, so of the form $4k + 1$ or $4k + 3$. If all were of the form $4k + 1$, then by (a) so would be $N$, which it is not. So $N$ has a prime factor $q$ of the form $4k + 3$, and $q = q_i$ for some $i$. Then $q$ divides $4q_1\cdots q_s - N = 1$, which is impossible. So there are infinitely many primes of the form $4k + 3$. $\blacksquare$

### Mark scheme

Part (a), 2 marks: the computation, with the result in the form $4k + 1$.

Part (b), 10 marks:
- 1 mark: assuming finitely many, listed as $q_1, \dots, q_s$.
- 2 marks: defining $N = 4q_1\cdots q_s - 1$ (or an equivalent choice that works).
- 2 marks: noting $N$ is odd and of the form $4k + 3$.
- 3 marks: using (a) to show $N$ has a prime factor of the form $4k + 3$.
- 2 marks: deriving the contradiction $q \mid 1$.
- Using $N = q_1\cdots q_s + 1$ (which can be $\equiv 1 \pmod 4$) without fixing the argument earns at most 4 marks for the part.

## 13 · written · 12 marks

Let $p$ be a prime.

(a) Prove that if $p \nmid a$, then the numbers $a, 2a, 3a, \dots, (p - 1)a$ are congruent modulo $p$ to $1, 2, \dots, p - 1$ in some order.

(b) Deduce Fermat's little theorem: if $p \nmid a$ then $a^{p-1} \equiv 1 \pmod p$.

(c) Find the remainder when $3^{1000}$ is divided by $17$, using (b).

### Solution

(a) None of $ka$, $1 \le k \le p - 1$, is divisible by $p$, since $p \nmid k$ and $p \nmid a$ (Euclid's lemma). And they are pairwise incongruent: if $ja \equiv ka \pmod p$ then $p \mid (j - k)a$, so $p \mid j - k$; but $|j - k| < p$, so $j = k$. So the $p - 1$ numbers fall into $p - 1$ distinct non-zero residue classes, and there are exactly $p - 1$ such classes, so each class $1, \dots, p - 1$ occurs exactly once. $\blacksquare$

(b) Multiplying the congruences from (a),
$$
a \cdot 2a \cdots (p - 1)a \equiv 1 \cdot 2 \cdots (p - 1) \pmod p,
$$
that is, $a^{p-1}(p - 1)! \equiv (p - 1)! \pmod p$. Since $p$ does not divide $(p - 1)!$ (it divides none of the factors), $\gcd((p - 1)!, p) = 1$ and we may cancel: $a^{p-1} \equiv 1 \pmod p$. $\blacksquare$

(c) By (b), $3^{16} \equiv 1 \pmod{17}$. Since $1000 = 16 \cdot 62 + 8$, $3^{1000} \equiv 3^8 \pmod{17}$. Now $3^4 = 81 = 4 \cdot 17 + 13 \equiv -4$, so $3^8 \equiv 16 \equiv -1$. The remainder is $16$.

### Mark scheme

Part (a), 5 marks:
- 1 mark: no $ka$ is divisible by $p$.
- 3 marks: the residues are pairwise incongruent, with the cancellation justified.
- 1 mark: concluding, by counting, that they are a rearrangement of $1, \dots, p - 1$.

Part (b), 4 marks:
- 2 marks: multiplying to get $a^{p-1}(p - 1)! \equiv (p - 1)!$.
- 2 marks: cancelling $(p - 1)!$, with the reason it is coprime to $p$.

Part (c), 3 marks:
- 1 mark: reducing the exponent modulo $16$.
- 2 marks: computing $3^8 \equiv 16$.

## 14 · written · 12 marks

(a) Prove Wilson's theorem: if $p$ is prime, then $(p - 1)! \equiv -1 \pmod p$.

(b) Prove the converse: if $n > 1$ and $(n - 1)! \equiv -1 \pmod n$, then $n$ is prime.

### Solution

(a) For $p = 2$ and $p = 3$, $1! = 1 \equiv -1 \pmod 2$ and $2! = 2 \equiv -1 \pmod 3$. Let $p \ge 5$. Each $a$ with $1 \le a \le p - 1$ has a unique inverse $a'$ with $1 \le a' \le p - 1$ and $aa' \equiv 1 \pmod p$, since $\gcd(a, p) = 1$. And $a = a'$ exactly when $a^2 \equiv 1$, that is $p \mid (a - 1)(a + 1)$, which by Euclid's lemma means $a = 1$ or $a = p - 1$. So the numbers $2, 3, \dots, p - 2$ split into $\frac{p - 3}2$ pairs $\{a, a'\}$ with $aa' \equiv 1$, and their product is $\equiv 1$. Hence
$$
(p - 1)! \equiv 1 \cdot 1 \cdot (p - 1) \equiv -1 \pmod p. \qquad \blacksquare
$$

(b) Suppose $n > 1$ is composite, say $n = ab$ with $1 < a < n$. Then $a \le n - 1$, so $a \mid (n - 1)!$. If $(n - 1)! \equiv -1 \pmod n$ then $n \mid (n - 1)! + 1$, and since $a \mid n$, $a \mid (n - 1)! + 1$. Together with $a \mid (n - 1)!$ this gives $a \mid 1$, contradicting $a > 1$. So $n$ is prime. $\blacksquare$

### Mark scheme

Part (a), 8 marks:
- 1 mark: the small cases $p = 2, 3$.
- 2 marks: each residue has a unique inverse modulo $p$.
- 3 marks: only $1$ and $p - 1$ are their own inverses, with the proof via $p \mid (a - 1)(a + 1)$.
- 2 marks: pairing $2, \dots, p - 2$ and concluding.

Part (b), 4 marks:
- 1 mark: assuming $n$ composite with a divisor $1 < a < n$.
- 2 marks: $a \mid (n - 1)!$ and $a \mid (n - 1)! + 1$.
- 1 mark: the contradiction $a \mid 1$.

## 15 · written · 12 marks

Let $p$ be an odd prime.

(a) Prove that if $p \equiv 1 \pmod 4$, then $x = \left(\frac{p - 1}2\right)!$ satisfies $x^2 \equiv -1 \pmod p$. You may use Wilson's theorem.

(b) Prove that if $p \equiv 3 \pmod 4$, then $x^2 \equiv -1 \pmod p$ has no solution.

(c) Prove that there are infinitely many primes of the form $4k + 1$.

### Solution

(a) Write $(p - 1)! = \displaystyle\prod_{k=1}^{(p-1)/2} k \cdot \prod_{k=1}^{(p-1)/2}(p - k)$. Since $p - k \equiv -k$, the second product is $\equiv (-1)^{(p-1)/2}\left(\frac{p - 1}2\right)!$. So by Wilson's theorem,
$$
-1 \equiv (p - 1)! \equiv (-1)^{(p-1)/2}\left[\left(\tfrac{p - 1}2\right)!\right]^2 \pmod p.
$$
When $p \equiv 1 \pmod 4$, $\frac{p - 1}2$ is even, so $x^2 \equiv -1$ with $x = \left(\frac{p - 1}2\right)!$. $\blacksquare$

(b) Suppose $x^2 \equiv -1 \pmod p$. Then $p \nmid x$, so by Fermat $x^{p-1} \equiv 1$. But $x^{p-1} = (x^2)^{(p-1)/2} \equiv (-1)^{(p-1)/2}$, and for $p \equiv 3 \pmod 4$ the exponent $\frac{p - 1}2$ is odd, giving $x^{p-1} \equiv -1$. So $1 \equiv -1 \pmod p$, that is $p \mid 2$, impossible for an odd prime. $\blacksquare$

(c) Suppose there are only finitely many such primes, $p_1, \dots, p_r$. Let $N = (2p_1\cdots p_r)^2 + 1$. $N > 1$ and $N$ is odd, so it has an odd prime factor $p$. Then $(2p_1\cdots p_r)^2 \equiv -1 \pmod p$, so by (b) $p \not\equiv 3 \pmod 4$, hence $p \equiv 1 \pmod 4$ and $p = p_i$ for some $i$. But then $p$ divides both $N$ and $(2p_1\cdots p_r)^2$, so $p \mid 1$, a contradiction. $\blacksquare$

### Mark scheme

Part (a), 5 marks:
- 2 marks: pairing $k$ with $p - k$ in $(p - 1)!$.
- 2 marks: obtaining $-1 \equiv (-1)^{(p-1)/2}\left[\left(\frac{p - 1}2\right)!\right]^2$ via Wilson's theorem.
- 1 mark: using that $\frac{p - 1}2$ is even.

Part (b), 3 marks:
- 2 marks: computing $x^{p-1} \equiv (-1)^{(p-1)/2} = -1$.
- 1 mark: the contradiction with Fermat's theorem.

Part (c), 4 marks:
- 1 mark: assuming finitely many and defining $N$ suitably.
- 2 marks: showing an odd prime factor of $N$ must be $\equiv 1 \pmod 4$, using (b).
- 1 mark: the contradiction.

## 16 · written · 12 marks

(a) Find the smallest solution in positive integers of $x^2 - 3y^2 = 1$, and show it is the smallest.

(b) Prove that if $(x, y)$ is a solution in positive integers, then so is $(2x + 3y, x + 2y)$.

(c) Deduce that the equation has infinitely many solutions in positive integers, and give the next two after the smallest.

### Solution

(a) For $y = 1$, $x^2 = 4$, so $x = 2$: $(2, 1)$ is a solution. It is the smallest, since $y \ge 1$ in a positive solution and $y = 1$ gives only $x = 2$, while any larger $y$ gives $x^2 = 1 + 3y^2 > 4$.

(b) Let $X = 2x + 3y$ and $Y = x + 2y$. Then
$$
X^2 - 3Y^2 = 4x^2 + 12xy + 9y^2 - 3(x^2 + 4xy + 4y^2) = x^2 - 3y^2 = 1.
$$
And $X$, $Y$ are positive integers since $x$, $y$ are. $\blacksquare$

(c) Starting from $(2, 1)$ and applying (b) repeatedly gives a sequence of solutions. Since $X > x$ and $Y > y$, the solutions are strictly increasing, hence all distinct, and there are infinitely many. The next two are $(2 \cdot 2 + 3 \cdot 1, 2 + 2 \cdot 1) = (7, 4)$, with $49 - 48 = 1$, and $(2 \cdot 7 + 3 \cdot 4, 7 + 2 \cdot 4) = (26, 15)$, with $676 - 675 = 1$.

### Mark scheme

Part (a), 3 marks:
- 2 marks: the solution $(2, 1)$, checked.
- 1 mark: an argument that it is the smallest.

Part (b), 5 marks:
- 4 marks: the expansion showing $X^2 - 3Y^2 = x^2 - 3y^2$.
- 1 mark: noting $X$, $Y$ are positive integers.

Part (c), 4 marks:
- 2 marks: arguing the solutions are distinct (strictly increasing), so infinitely many.
- 2 marks: the solutions $(7, 4)$ and $(26, 15)$, each checked. (Equivalently, from powers of $2 + \sqrt3$.)
