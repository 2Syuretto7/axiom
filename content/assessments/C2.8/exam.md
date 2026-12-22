---
title: Probability, final examination
minutes: 180
pass: 50
---

Answer **all** questions. The paper has 100 marks: 40 in Section A and 60 in Section B. The pass mark is 50. A calculator may be used.

**Section A** (questions 1 to 10) asks for short answers, marked as soon as you hand in. Where an answer is not a whole number you may type it as a fraction or as a decimal.

**Section B** (questions 11 to 15) asks for proofs and explained working. Write in full sentences and justify every step. Type your answers, or write on paper and photograph each page. You may quote any theorem from the course, by name or by statement, unless the question asks you to prove it.

## 1 · number · 4 marks

One part in a hundred is faulty. A test finds a faulty part with probability $0.9$, and it wrongly rejects a good part with probability $0.05$. A part is rejected. What is the probability that it is faulty?

Answer: 2/13 ± 0.002

### Why

Bayes: $\frac{0.01\cdot0.9}{0.01\cdot0.9 + 0.99\cdot0.05} = \frac{0.009}{0.0585} = 0.154$.

## 2 · number · 4 marks

A fair coin is tossed $20$ times. A *run* is a longest possible block of equal results, so HHTH has three runs. What is the mean number of runs?

Answer: 10.5

### Why

A new run begins at toss $1$, and at each of the other $19$ tosses with probability $\frac12$. By linearity $1 + \frac{19}2$.

## 3 · number · 4 marks

Customers enter a shop as a Poisson process with rate $6$ an hour. Each buys something with probability $\frac13$, independently. What is the probability that nobody who enters during the next hour buys anything?

Answer: 0.1353 ± 0.001

### Why

By thinning, the number of buyers is $\mathrm{Pois}(2)$: $e^{-2}$.

## 4 · choice · 4 marks

$X \sim \mathcal N(0,1)$, and $S = \pm1$ is an independent fair sign. Let $Y = SX$. What is true?

- [ ] $X$ and $Y$ are independent
- [x] $X$ and $Y$ are uncorrelated, both standard normal, and not independent
- [ ] $X$ and $Y$ are jointly normal
- [ ] $X$ and $Y$ are correlated, since $|X| = |Y|$

### Why

$E(XY) = E(S)E(X^2) = 0$, but $|Y| = |X|$. If they were jointly normal, uncorrelated would mean independent; $X + Y$ is $0$ with probability $\frac12$.

## 5 · number · 4 marks

The number of claims in a week is $\mathrm{Pois}(4)$. The sizes of the claims are independent of it and of one another, with mean $2$ and variance $3$. What is the variance of the total?

Answer: 28

### Why

Eve's law: $E(3N) + \operatorname{Var}(2N) = 12 + 16$.

## 6 · number · 4 marks

A coin has an unknown probability of heads, uniform on $(0,1)$. It shows heads in the first three tosses. What is the probability of heads in the fourth?

Answer: 4/5

### Why

The posterior is $\mathrm{Beta}(4, 1)$, with mean $\frac45$.

## 7 · number · 4 marks

A machine that works today is broken tomorrow with probability $0.2$. A broken one works again the next day with probability $0.3$. On what share of days does it work in the long run?

Answer: 0.6

### Why

Balance: $0.2\pi_1 = 0.3\pi_2$, so $\pi_1 = \frac{0.3}{0.5}$.

## 8 · number · 4 marks

What is the entropy, in bits, of a variable with the probabilities $\frac12, \frac14, \frac18, \frac18$?

Answer: 1.75

### Why

$\frac12\cdot1 + \frac14\cdot2 + 2\cdot\frac18\cdot3$.

## 9 · number · 4 marks

A fair coin is tossed until the pattern HTHT appears. What is the mean number of tosses?

Answer: 20

### Why

The pattern overlaps with itself in lengths $4$ and $2$: $2^4 + 2^2$.

## 10 · choice · 4 marks

$X_n = n$ with probability $\frac1{n^2}$, otherwise $X_n = 0$, for $n = 1, 2, \dots$ Nothing is assumed about how the $X_n$ depend on each other. What is certain?

- [ ] $X_n \to 0$ in probability, but perhaps not almost surely
- [x] $X_n \to 0$ almost surely, and $E(X_n) \to 0$
- [ ] $X_n \to 0$ almost surely, but $E(X_n) \not\to 0$
- [ ] $\operatorname{Var}(X_n) \to 0$

### Why

$\sum\frac1{n^2} < \infty$, so by the first Borel–Cantelli lemma only finitely many $X_n$ are not $0$. This lemma needs no independence. $E(X_n) = \frac1n$, but $E(X_n^2) = 1$.

## 11 · written · 12 marks

There are $n$ kinds of coupons. Each packet holds one coupon of a uniformly random kind, independently of the others. Let $T$ be the number of packets needed to own all kinds.

(a) Write $T$ as a sum of independent variables, and show $E(T) = n\left(1 + \frac12 + \cdots + \frac1n\right)$ and $\operatorname{Var}(T) \le \frac{\pi^2}6n^2$.

(b) Deduce that $\frac T{n\ln n} \to 1$ in probability as $n \to \infty$.

(c) Let $M$ be the number of kinds that are missing after $m$ packets. Find $E(M)$, and show that two different kinds are *negatively* correlated: the covariance of the indicators "kind $i$ is missing" and "kind $j$ is missing" is at most $0$. What follows for $\operatorname{Var}(M)$?

(d) Let $m = n\ln n + cn$ for a constant $c$ (rounded). Find $\lim E(M)$ as $n \to \infty$. Which limit of $P(T \le m)$ does the Poisson paradigm suggest?

### Solution

(a) Let $T_k$ be the number of packets from the moment when $k - 1$ kinds are owned until the $k$th new kind. While $k - 1$ kinds are owned, each packet is new with probability $p_k = \frac{n-k+1}n$, independently of the past. So $T = T_1 + \cdots + T_n$ with independent first-success variables $T_k$ with parameters $p_k$. $E(T) = \sum\frac1{p_k} = \sum_{j=1}^n\frac nj$, with $j = n - k + 1$. $\operatorname{Var}(T) = \sum\frac{1 - p_k}{p_k^2} \le \sum_{j=1}^n\frac{n^2}{j^2} \le \frac{\pi^2}6n^2$.

(b) The harmonic sum is $\ln n + O(1)$, so $\frac{E(T)}{n\ln n} \to 1$. By Chebyshev $P(|T - E(T)| > \varepsilon n\ln n) \le \frac{\pi^2n^2}{6\varepsilon^2n^2\ln^2n} \to 0$.

(c) Let $I_i$ indicate that kind $i$ is missing. $P(I_i = 1) = \left(1 - \frac1n\right)^m$, so $E(M) = n\left(1 - \frac1n\right)^m$. For $i \ne j$: $E(I_iI_j) = \left(1 - \frac2n\right)^m \le \left(1 - \frac1n\right)^{2m}$, because $1 - \frac2n \le \left(1 - \frac1n\right)^2$. So the covariance is at most $0$, and $\operatorname{Var}(M) \le \sum\operatorname{Var}(I_i) \le E(M)$.

(d) $\ln E(M) = \ln n + m\ln\left(1 - \frac1n\right) = \ln n - (\ln n + c) + o(1) \to -c$, so $E(M) \to e^{-c}$. $M$ counts many rare, weakly dependent events, so it should be nearly $\mathrm{Pois}(e^{-c})$. As $\{T \le m\} = \{M = 0\}$, the suggested limit is $e^{-e^{-c}}$.

### Mark scheme

Part (a), 4 marks:
- 2 marks: decomposition into independent first-success variables with the right parameters.
- 1 mark: the mean.
- 1 mark: the bound for the variance.

Part (b), 2 marks:
- 1 mark: $E(T) \sim n\ln n$.
- 1 mark: Chebyshev.

Part (c), 3 marks:
- 1 mark: $E(M)$ by linearity.
- 1 mark: the covariance.
- 1 mark: $\operatorname{Var}(M) \le E(M)$, or at most the sum of the variances.

Part (d), 3 marks:
- 2 marks: the limit $e^{-c}$ with justification.
- 1 mark: $e^{-e^{-c}}$.

## 12 · written · 12 marks

Let $X$ and $Y$ be independent $\mathrm{Expo}(1)$ variables, $T = X + Y$ and $W = \frac X{X+Y}$.

(a) Find the joint density of $(T, W)$ by a change of variables. Deduce that $T$ and $W$ are independent, and name their distributions.

(b) Find $E(X \mid T)$ and $\operatorname{Var}(X \mid T)$, and check the law of total variance for $X$.

(c) Let $R = \frac YX$. Find the density of $R$, and show $E(R) = \infty$.

(d) Let $X_1, \dots, X_n$ be independent copies of $X$. Show that $\frac1n\sum X_i$ converges almost surely, and find an approximation for $P\left(\sum_{i=1}^{100}X_i > 115\right)$.

### Solution

(a) $x = tw$, $y = t(1-w)$ maps $(0, \infty) \times (0,1)$ one-to-one onto the positive quadrant. The Jacobian determinant is $\begin{vmatrix}w & t\\1-w & -t\end{vmatrix} = -tw - t(1-w) = -t$. So the density is $e^{-tw - t(1-w)}\cdot t = te^{-t}\cdot1$ on this set. It is a product of a function of $t$ and one of $w$, so $T$ and $W$ are independent, $T \sim \mathrm{Gamma}(2, 1)$ and $W \sim \mathrm{Unif}(0,1)$.

(b) $X = TW$. Given $T$, $W$ is still uniform: $E(X \mid T) = \frac T2$, $\operatorname{Var}(X \mid T) = \frac{T^2}{12}$. Check: $E(T^2) = \operatorname{Var}(T) + 4 = 6$, so $E(\operatorname{Var}(X \mid T)) = \frac12$, and $\operatorname{Var}\left(\frac T2\right) = \frac24 = \frac12$. The sum is $1 = \operatorname{Var}(X)$.

(c) $R = \frac{1 - W}W = \frac1W - 1$. For $r > 0$: $P(R > r) = P\left(W < \frac1{1+r}\right) = \frac1{1+r}$. The density is $\frac1{(1+r)^2}$. $E(R) = \int_0^\infty P(R > r)dr = \int_0^\infty\frac{dr}{1+r} = \infty$.

(d) $E|X| = 1 < \infty$, so by the strong law the averages converge to $1$ almost surely. The sum of $100$ has the mean $100$ and the standard deviation $10$. By the central limit theorem $P \approx 1 - \Phi(1.5) = 0.067$.

### Mark scheme

Part (a), 4 marks:
- 2 marks: the Jacobian and the joint density.
- 1 mark: independence from the product form on a product set.
- 1 mark: both distributions.

Part (b), 3 marks:
- 1 mark: the conditional mean.
- 1 mark: the conditional variance.
- 1 mark: the check.

Part (c), 3 marks:
- 2 marks: the density.
- 1 mark: the infinite mean.

Part (d), 2 marks:
- 1 mark: the strong law, with its condition.
- 1 mark: the normal approximation.

## 13 · written · 12 marks

$N$ balls are distributed over two boxes. At every step one of the balls is chosen at random and moved to the other box. Let $X_n$ be the number of balls in the first box.

(a) Give the transition probabilities, and show that the chain is reversible with the stationary distribution $\mathrm{Bin}(N, \frac12)$.

(b) The first box is empty at the beginning. How many steps does it take on average until it is empty again? Interpret the result for $N = 100$.

(c) Does $P(X_n = j)$ converge as $n \to \infty$? Justify your answer.

(d) Now change the rule: the chosen ball is put into a box chosen by a fair coin, so that it may stay where it is. Let two copies of the process start with different positions of the balls and use the same choices of balls and boxes. Show that after $n$ steps the probability that they differ is at most $Ne^{-n/N}$. What does this say about the distribution of $X_n$?

### Solution

(a) $p_{i,i-1} = \frac iN$, $p_{i,i+1} = \frac{N-i}N$. With $\pi_i = \binom Ni2^{-N}$: $\pi_ip_{i,i+1} = 2^{-N}\binom Ni\frac{N-i}N = 2^{-N}\binom{N-1}i$ and $\pi_{i+1}p_{i+1,i} = 2^{-N}\binom N{i+1}\frac{i+1}N = 2^{-N}\binom{N-1}i$. The balance holds between all neighbours, and other moves do not occur. So the chain is reversible with respect to $\pi$, and $\pi$ is stationary.

(b) The chain is irreducible and finite, so the mean return time to $0$ is $\frac1{\pi_0} = 2^N$. For $N = 100$ this is about $10^{30}$ steps. The chain returns with certainty, but nobody will ever see it.

(c) No. Each step changes the parity of $X_n$. If $X_0$ is even, then $P(X_n = j) = 0$ for even $j$ and odd $n$. For even $n$ these probabilities add up to $1$ over the even $j$. So they cannot all converge. The chain has period $2$.

(d) Once a ball has been chosen, it is in the same box in both copies, for ever. So the copies agree as soon as every ball has been chosen. A given ball has not been chosen in $n$ steps with probability $\left(1 - \frac1N\right)^n \le e^{-n/N}$. The union bound gives $Ne^{-n/N}$. Let the second copy start with a uniformly random position of the balls; this is stationary, with $\mathrm{Bin}(N, \frac12)$ balls in the first box. Then for every set $A$ of states $|P(X_n \in A) - \pi(A)| \le Ne^{-n/N}$. So $X_n$ is nearly binomial after a little more than $N\ln N$ steps, from every start.

### Mark scheme

Part (a), 3 marks:
- 1 mark: transition probabilities.
- 2 marks: detailed balance and its consequence.

Part (b), 2 marks:
- 1 mark: $\frac1{\pi_0} = 2^N$ with the reason.
- 1 mark: interpretation.

Part (c), 2 marks:
- 2 marks: the parity argument.

Part (d), 5 marks:
- 1 mark: a ball agrees after it has been chosen.
- 2 marks: the probability and the union bound.
- 2 marks: comparison with a stationary copy and the conclusion.

## 14 · written · 12 marks

Let $\xi_1, \xi_2, \dots$ be independent with $P(\xi_i = 1) = p$ and $P(\xi_i = -1) = q = 1 - p$, where $0 < p < \frac12$. Let $S_0 = 0$ and $S_n = \xi_1 + \cdots + \xi_n$.

(a) Show that $M_n = \left(\frac qp\right)^{S_n}$ is a martingale.

(b) For whole numbers $a, b > 0$ let $T$ be the first time with $S_T = b$ or $S_T = -a$. Prove a formula for $P(S_T = b)$, with a justification of the stopping argument.

(c) Find $E(T)$ in terms of $P(S_T = b)$.

(d) Find the distribution of $\max_{n \ge 0}S_n$, the highest value ever reached.

(e) Show $P(S_n \ge 0) \le (4pq)^{n/2}$.

### Solution

(a) $M_n$ is bounded for each $n$ and determined by the first $n$ steps. $E(M_{n+1} \mid \mathcal F_n) = M_n\left(p\cdot\frac qp + q\cdot\frac pq\right) = M_n(q + p) = M_n$.

(b) $T$ is a stopping time. From any place between the barriers, $a + b$ steps up in a row lead out, so $P(T > k(a+b)) \le (1 - p^{a+b})^k$. So $T$ is finite with probability $1$, and $E(T) < \infty$. The stopped martingale $M_{\min(T, n)}$ takes values between $\left(\frac qp\right)^{-a}$ and $\left(\frac qp\right)^b$, so it is bounded, and $E(M_{\min(T,n)}) = 1$. Let $n \to \infty$, by dominated convergence: $E(M_T) = 1$. With $r = \frac qp$ and $u = P(S_T = b)$: $ur^b + (1-u)r^{-a} = 1$, so

$$
u = \frac{1 - r^{-a}}{r^b - r^{-a}} = \frac{r^a - 1}{r^{a+b} - 1}.
$$

(c) By Wald's equation, valid as $E(T) < \infty$: $E(S_T) = (p - q)E(T)$. So $E(T) = \frac{ub - (1-u)a}{p - q} = \frac{a - (a+b)u}{q - p}$.

(d) The events "$b$ is reached before $-a$" increase with $a$. The walk reaches $b$ at some time exactly if one of them occurs, since until the visit to $b$ it has seen only finitely many values. By continuity of probability $P(\max S_n \ge b) = \lim_{a \to \infty}\frac{r^a - 1}{r^{a+b} - 1} = r^{-b} = \left(\frac pq\right)^b$. So the maximum is geometric: $P(\max = k) = \left(\frac pq\right)^k\left(1 - \frac pq\right)$, $k \ge 0$.

(e) For $\theta \ge 0$: $P(S_n \ge 0) \le E(e^{\theta S_n}) = (pe^\theta + qe^{-\theta})^n$. Choose $e^\theta = \sqrt{\frac qp} > 1$: the bracket is $2\sqrt{pq}$.

### Mark scheme

Part (a), 2 marks:
- 2 marks: the conditional mean.

Part (b), 4 marks:
- 1 mark: $T$ is finite.
- 1 mark: justification of stopping (boundedness).
- 2 marks: equation and formula.

Part (c), 2 marks:
- 2 marks: Wald's equation and the result.

Part (d), 2 marks:
- 2 marks: the limit, with the continuity argument, and the distribution.

Part (e), 2 marks:
- 1 mark: the exponential bound.
- 1 mark: the choice of $\theta$.

## 15 · written · 12 marks

Let $B$ be a standard Brownian motion.

(a) Show that $B(t)^2 - t$ is a martingale.

(b) Prove $P\left(\max_{0 \le s \le t}B(s) \ge x\right) = 2P(B(t) \ge x)$ for $x > 0$. State clearly where you use the continuity of the paths and where you use that the motion starts afresh.

(c) A variable $X$ has the values $-1$, $0$ and $2$ with probabilities $\frac13, \frac12, \frac16$. Describe a random time $T$, defined with the help of barriers, such that $B(T)$ is distributed like $X$. Verify the distribution, and check that $E(T) = \operatorname{Var}(X)$. (You may quote the exit probabilities and the mean exit time.)

(d) Let $X_1, X_2, \dots$ be i.i.d. with mean $0$ and variance $1$, $S_n = X_1 + \cdots + X_n$. Explain how the embedding of the $X_i$ into Brownian motion proves that $\frac{S_n}{\sqrt n}$ converges in distribution to $\mathcal N(0,1)$.

### Solution

(a) Let $s \le t$ and $D = B(t) - B(s)$, which is $\mathcal N(0, t-s)$ and independent of $\mathcal F_s$. $E(B(t)^2 \mid \mathcal F_s) = B(s)^2 + 2B(s)E(D) + E(D^2) = B(s)^2 + t - s$. Subtract $t$. Also $E|B(t)^2 - t| \le 2t < \infty$.

(b) Let $T_x$ be the first time with $B(T_x) = x$. As the path is continuous and starts at $0 < x$, it has reached a value $\ge x$ by time $t$ exactly if $T_x \le t$; and $B(t) \ge x$ implies $T_x \le t$. After the stopping time $T_x$ the motion starts afresh from the height $x$: given $T_x < t$, $B(t) - x$ is symmetric about $0$ and is $0$ with probability $0$. So $P(B(t) \ge x) = \frac12P(T_x \le t)$. (The case $T_x = t$ has probability $0$, since then $B(t) = x$.)

(c) $E(X) = -\frac13 + \frac13 = 0$, $\operatorname{Var}(X) = \frac13 + \frac46 = 1$. With probability $\frac12$, decided independently of $B$, let $T = 0$. Otherwise let $T$ be the exit time from $(-1, 2)$. Then $P(B(T) = 0) = \frac12$, $P(B(T) = 2) = \frac12\cdot\frac13 = \frac16$ and $P(B(T) = -1) = \frac12\cdot\frac23 = \frac13$. $E(T) = \frac12\cdot(1\cdot2) = 1$.

(d) Embed $X_1$ at a time $T_1$, then $X_2$ in the new motion after $T_1$, and so on. This gives $T_n = D_1 + \cdots + D_n$ with i.i.d. $D_i$ of mean $1$, and $(B(T_n))$ is distributed like $(S_n)$. $W(t) = \frac{B(nt)}{\sqrt n}$ is a Brownian motion, and $\frac{S_n}{\sqrt n}$ is distributed like $W\left(\frac{T_n}n\right)$. For $\varepsilon, \delta > 0$ the probability that this differs from $W(1)$ by more than $\varepsilon$ is at most $P\left(\left|\frac{T_n}n - 1\right| > \delta\right) + P\left(\max_{|s-1|\le\delta}|W(s) - W(1)| > \varepsilon\right)$. The first term tends to $0$ by the law of large numbers. The second is independent of $n$ and tends to $0$ with $\delta$, by continuity. So $W\left(\frac{T_n}n\right) - W(1) \to 0$ in probability, and $W(1) \sim \mathcal N(0,1)$. Hence the convergence in distribution.

### Mark scheme

Part (a), 2 marks:
- 2 marks: the conditional mean with an independent increment.

Part (b), 4 marks:
- 1 mark: the first visit and its connection with the maximum.
- 1 mark: the use of continuity.
- 2 marks: the new start and the symmetry.

Part (c), 3 marks:
- 1 mark: the time $T$.
- 1 mark: the distribution.
- 1 mark: the mean and the variance.

Part (d), 3 marks:
- 1 mark: the embedded sums and the i.i.d. clock.
- 1 mark: scaling and the law of large numbers.
- 1 mark: the conclusion by continuity.
