---
title: "Calculus I: computation and intuition, final examination"
minutes: 180
pass: 50
---

Answer **all** questions. The paper has 100 marks: 40 in Section A and 60 in Section B. The pass mark is 50. No calculator is needed or expected.

**Section A** (questions 1 to 10) asks for short answers, marked as soon as you hand in. Where an answer is a fraction you may type it as $a/b$.

**Section B** (questions 11 to 15) asks for explained working. Write in full sentences, show every step and say which rule or theorem you use. Type your answers, or write on paper and photograph each page. You may quote any theorem from the course, by name or by statement, unless the question asks you to prove it.

## 1 · number · 4 marks

Evaluate $\displaystyle\lim_{x \to 0} \frac{\tan 3x}{\sin 2x}$. You may type a fraction as $a/b$.

Answer: 3/2

### Why

$\dfrac{\tan3x}{\sin2x} = \dfrac{\sin3x}{3x} \cdot \dfrac{2x}{\sin2x} \cdot \dfrac{1}{\cos3x} \cdot \dfrac32$. As $x \to 0$ the first three factors tend to $1$, leaving $\dfrac32$.

## 2 · number · 4 marks

Let $f(x) = x^2 e^{3x}$. What is $f'(0)$ plus $f''(0)$?

Answer: 2

### Why

$f'(x) = (2x + 3x^2)e^{3x}$, so $f'(0) = 0$. $f''(x) = (2 + 6x)e^{3x} + 3(2x + 3x^2)e^{3x}$, so $f''(0) = 2$. The sum is $2$.

## 3 · number · 4 marks

A ladder $5$ m long leans against a wall. Its foot slides away from the wall at $1$ m/s. How fast, in metres per second, is the top sliding down the wall when the foot is $3$ m from the wall? You may type a fraction as $a/b$.

Answer: 3/4

### Why

With $x$ the foot's distance and $y$ the top's height, $x^2 + y^2 = 25$, so $2xx' + 2yy' = 0$. When $x = 3$, $y = 4$, and $3 \cdot 1 + 4y' = 0$ gives $y' = -\dfrac34$. The top slides down at $\dfrac34$ m/s.

## 4 · number · 4 marks

Evaluate $\displaystyle\int_0^{\pi/2} x\cos x\,dx$. Give your answer to three decimal places.

Answer: 0.571 ± 0.001

### Why

By parts, $\displaystyle\int x\cos x\,dx = x\sin x + \cos x + C$. From $0$ to $\dfrac\pi2$: $\left(\dfrac\pi2 + 0\right) - (0 + 1) = \dfrac\pi2 - 1 \approx 0.571$.

## 5 · number · 4 marks

Evaluate $\displaystyle\int_0^1 \frac{x + 3}{x^2 + 3x + 2}\,dx$. Give your answer to three decimal places.

Answer: 0.981 ± 0.001

### Why

$\dfrac{x + 3}{(x + 1)(x + 2)} = \dfrac{2}{x + 1} - \dfrac{1}{x + 2}$. The integral is $\Big[2\ln(x + 1) - \ln(x + 2)\Big]_0^1 = 2\ln2 - \ln3 + \ln2 = 3\ln2 - \ln3 = \ln\dfrac83 \approx 0.981$.

## 6 · choice · 4 marks

Which series converges conditionally?

- [ ] $\displaystyle\sum_{n=1}^\infty \frac{(-1)^n}{n^2}$
- [x] $\displaystyle\sum_{n=2}^\infty \frac{(-1)^n}{\ln n}$
- [ ] $\displaystyle\sum_{n=1}^\infty (-1)^n\frac{n}{n + 1}$
- [ ] $\displaystyle\sum_{n=1}^\infty \frac{(-1)^n 2^n}{n!}$

### Why

$\dfrac1{\ln n}$ decreases to $0$, so the alternating series test gives convergence; but $\dfrac1{\ln n} > \dfrac1n$, so the series of absolute values diverges by comparison with the harmonic series. The first and fourth converge absolutely; the third diverges, since its terms do not tend to $0$.

## 7 · number · 4 marks

What is the radius of convergence of $\displaystyle\sum_{n=1}^\infty \frac{n^2 x^n}{4^n}$?

Answer: 4

### Why

By the ratio test, $\left|\dfrac{a_{n+1}}{a_n}\right| = \dfrac{(n + 1)^2}{n^2} \cdot \dfrac{|x|}4 \to \dfrac{|x|}4$, which is less than $1$ exactly when $|x| < 4$.

## 8 · number · 4 marks

What is the area enclosed by one loop of $r = 2\sin 3\theta$, for $0 \le \theta \le \dfrac\pi3$? Give your answer to three decimal places.

Answer: 1.047 ± 0.001

### Why

$A = \dfrac12\displaystyle\int_0^{\pi/3}4\sin^2 3\theta\,d\theta = \int_0^{\pi/3}(1 - \cos6\theta)\,d\theta = \frac\pi3 \approx 1.047$.

## 9 · number · 4 marks

Find the maximum of $f(x, y) = x + 2y$ on the circle $x^2 + y^2 = 5$.

Answer: 5

### Why

Lagrange: $\langle 1, 2\rangle = \lambda\langle 2x, 2y\rangle$, so $y = 2x$. Then $5x^2 = 5$, $x = \pm1$. At $(1, 2)$, $f = 5$; at $(-1, -2)$, $f = -5$. The maximum is $5$. (Equivalently, by Cauchy–Schwarz, $x + 2y \le \sqrt5 \cdot \sqrt5$.)

## 10 · number · 4 marks

Evaluate $\displaystyle\iiint_E z\,dV$, where $E$ is the solid hemisphere $x^2 + y^2 + z^2 \le 1$, $z \ge 0$. Give your answer to three decimal places.

Answer: 0.785 ± 0.001

### Why

In spherical coordinates, $z = \rho\cos\varphi$, and the integral is $\displaystyle\int_0^{2\pi}\int_0^{\pi/2}\int_0^1 \rho\cos\varphi \cdot \rho^2\sin\varphi\,d\rho\,d\varphi\,d\theta = 2\pi \cdot \frac12 \cdot \frac14 = \frac\pi4 \approx 0.785$.

## 11 · written · 12 marks

Let $f(x) = \dfrac{x^2}{x - 1}$.

(a) Find the domain, the intercepts and all asymptotes of the graph of $f$.

(b) Find the intervals where $f$ is increasing and decreasing, and its local extrema.

(c) Find the intervals where $f$ is concave up and concave down.

### Solution

(a) The domain is $x \ne 1$. The only intercept is $(0, 0)$. As $x \to 1^+$, $f(x) \to +\infty$, and as $x \to 1^-$, $f(x) \to -\infty$, so $x = 1$ is a vertical asymptote. Long division gives $f(x) = x + 1 + \dfrac1{x - 1}$, and $\dfrac1{x - 1} \to 0$ as $x \to \pm\infty$, so $y = x + 1$ is a slant asymptote. There is no horizontal asymptote.

(b) $f'(x) = 1 - \dfrac1{(x - 1)^2} = \dfrac{(x - 1)^2 - 1}{(x - 1)^2} = \dfrac{x(x - 2)}{(x - 1)^2}$. The denominator is positive, so $f' > 0$ for $x < 0$ and $x > 2$, and $f' < 0$ for $0 < x < 1$ and $1 < x < 2$. So $f$ increases on $(-\infty, 0]$ and $[2, \infty)$, and decreases on $[0, 1)$ and $(1, 2]$. There is a local maximum $f(0) = 0$ and a local minimum $f(2) = 4$.

(c) $f''(x) = \dfrac{2}{(x - 1)^3}$, positive for $x > 1$ and negative for $x < 1$. So $f$ is concave up on $(1, \infty)$ and concave down on $(-\infty, 1)$. There is no inflection point, since $1$ is not in the domain.

### Mark scheme

Part (a), 4 marks:
- 1 mark: domain and intercept.
- 1 mark: the vertical asymptote $x = 1$, with the one-sided behaviour.
- 2 marks: the slant asymptote $y = x + 1$, found by division or by computing $\lim f(x)/x$ and $\lim (f(x) - x)$.

Part (b), 5 marks:
- 2 marks: $f'(x)$ correct and simplified to $\dfrac{x(x - 2)}{(x - 1)^2}$.
- 2 marks: correct sign analysis and intervals, with $x = 1$ excluded.
- 1 mark: the local maximum $(0, 0)$ and local minimum $(2, 4)$, correctly classified.

Part (c), 3 marks:
- 1 mark: $f''$ correct.
- 2 marks: the concavity intervals, and the remark that there is no inflection point. Claiming an inflection point at $x = 1$ loses 1 mark.

## 12 · written · 12 marks

The region $R$ is bounded by $y = x^2$ and $y = 2x$.

(a) Sketch $R$ and find its area.

(b) Find the volume of the solid formed by turning $R$ about the $x$-axis.

(c) Find the volume of the solid formed by turning $R$ about the $y$-axis.

### Solution

(a) The curves meet where $x^2 = 2x$, at $x = 0$ and $x = 2$, and on $[0, 2]$ the line is above the parabola (for example $2 > 1$ at $x = 1$). The area is
$$
\int_0^2 (2x - x^2)\,dx = 4 - \frac83 = \frac43.
$$

(b) By washers: a slice at $x$ has outer radius $2x$ and inner radius $x^2$, so
$$
V = \int_0^2 \pi\big((2x)^2 - (x^2)^2\big)\,dx = \pi\left(\frac{4 \cdot 8}{3} - \frac{32}{5}\right) = \pi\left(\frac{32}3 - \frac{32}5\right) = \frac{64\pi}{15}.
$$

(c) By shells: a strip at $x$ has height $2x - x^2$ and radius $x$, so
$$
V = \int_0^2 2\pi x(2x - x^2)\,dx = 2\pi\left(\frac{16}3 - 4\right) = \frac{8\pi}3.
$$

### Mark scheme

Part (a), 4 marks:
- 1 mark: the intersection points $x = 0$ and $x = 2$.
- 1 mark: identifying which curve is on top, with a reason or sketch.
- 2 marks: the integral set up and evaluated to $\dfrac43$.

Part (b), 4 marks:
- 2 marks: a correct washer integral (outer radius $2x$, inner radius $x^2$, limits $0$ to $2$). Using $\pi(2x - x^2)^2$ earns 0 for this line.
- 2 marks: correct evaluation to $\dfrac{64\pi}{15}$.

Part (c), 4 marks:
- 2 marks: a correct shell integral, or an equivalent washer integral in $y$: $\displaystyle\int_0^4 \pi\left(y - \frac{y^2}4\right)dy$.
- 2 marks: correct evaluation to $\dfrac{8\pi}3$.

## 13 · written · 12 marks

(a) Find the Maclaurin series of $\ln(1 + x)$, and state its interval of convergence. You may integrate a known series, with a reason.

(b) Use your series to show that $\displaystyle\sum_{n=1}^\infty \frac{(-1)^{n+1}}{n\,2^n} = \ln\frac32$.

(c) How many terms of the series in (b) are enough to approximate $\ln\frac32$ with error less than $0.001$? Justify your answer.

### Solution

(a) For $|t| < 1$, $\dfrac1{1 + t} = \displaystyle\sum_{n=0}^\infty (-1)^n t^n$. A power series may be integrated term by term inside its interval of convergence, so for $|x| < 1$,
$$
\ln(1 + x) = \int_0^x \frac{dt}{1 + t} = \sum_{n=0}^\infty \frac{(-1)^n x^{n+1}}{n + 1} = \sum_{n=1}^\infty \frac{(-1)^{n+1}x^n}{n}.
$$
The radius is $1$. At $x = 1$ the series is the alternating harmonic series, which converges by the alternating series test; at $x = -1$ it is $-\sum\frac1n$, which diverges. So the interval of convergence is $(-1, 1]$.

(b) Put $x = \frac12$, which lies inside the interval: $\ln\dfrac32 = \displaystyle\sum_{n=1}^\infty \frac{(-1)^{n+1}}{n\,2^n}$.

(c) The terms $b_n = \dfrac1{n2^n}$ decrease to $0$, so by the alternating series estimate the error after $N$ terms is at most $b_{N+1}$. Now $b_6 = \dfrac1{384} > 0.001$, $b_7 = \dfrac1{896} > 0.001$ and $b_8 = \dfrac1{2048} < 0.001$. So $N = 7$ terms suffice (and the estimate does not guarantee it for $6$).

### Mark scheme

Part (a), 6 marks:
- 1 mark: the geometric series for $\dfrac1{1 + t}$.
- 2 marks: integrating term by term, with a reason (term-by-term integration inside the radius) and the constant fixed by $\ln 1 = 0$.
- 1 mark: the series written correctly.
- 2 marks: the interval $(-1, 1]$, with both endpoints checked.

Part (b), 2 marks: substituting $x = \frac12$, noting it is within the interval.

Part (c), 4 marks:
- 2 marks: invoking the alternating series estimate, with its conditions (decreasing to $0$).
- 2 marks: finding $N = 7$ by computing the relevant terms. An answer of $8$ with correct reasoning about $b_N$ instead of $b_{N+1}$ earns 1 of these 2.

## 14 · written · 12 marks

A tank holds $100$ L of water in which $5$ kg of salt is dissolved. Brine with $0.2$ kg of salt per litre flows in at $4$ L/min, and the well-mixed solution flows out at the same rate.

(a) Let $S(t)$ be the salt in the tank, in kg, after $t$ minutes. Show that $S' = 0.8 - 0.04S$.

(b) Solve this equation with the initial condition.

(c) How much salt is in the tank in the long run? After how many minutes is the amount $15$ kg? Give the exact value.

### Solution

(a) The volume stays $100$ L, since inflow equals outflow. Salt enters at $0.2 \cdot 4 = 0.8$ kg/min. The concentration in the tank is $\dfrac{S}{100}$ kg/L, so salt leaves at $\dfrac{S}{100} \cdot 4 = 0.04S$ kg/min. The rate of change is the rate in minus the rate out: $S' = 0.8 - 0.04S$.

(b) The equation is separable (and linear). Write $S' = -0.04(S - 20)$. For $S \ne 20$, $\dfrac{dS}{S - 20} = -0.04\,dt$, so $\ln|S - 20| = -0.04t + C$ and $S - 20 = Ae^{-0.04t}$. At $t = 0$, $5 - 20 = A$, so
$$
S(t) = 20 - 15e^{-0.04t}.
$$

(c) As $t \to \infty$, $e^{-0.04t} \to 0$ and $S \to 20$ kg, the concentration of the inflow times the volume. For $S = 15$: $15e^{-0.04t} = 5$, so $e^{-0.04t} = \dfrac13$ and $t = 25\ln3$ minutes (about $27.5$).

### Mark scheme

Part (a), 3 marks:
- 1 mark: the rate in, $0.8$ kg/min.
- 2 marks: the rate out, with the concentration $S/100$ explained.

Part (b), 6 marks:
- 2 marks: separating (or an integrating factor $e^{0.04t}$) correctly.
- 2 marks: integrating to the general solution $S = 20 + Ae^{-0.04t}$.
- 2 marks: using $S(0) = 5$ to get $A = -15$.

Part (c), 3 marks:
- 1 mark: the limit $20$ kg.
- 2 marks: $t = 25\ln 3$, with working.

## 15 · written · 12 marks

Let $\mathbf F(x, y) = \langle x - y, x + y^2 \rangle$, and let $C$ be the boundary of the square $[0, 1] \times [0, 1]$, traversed anticlockwise.

(a) Compute $\displaystyle\oint_C \mathbf F \cdot d\mathbf r$ directly, as the sum of four line integrals.

(b) Verify your answer with Green's theorem.

(c) Is $\mathbf F$ conservative? Justify your answer.

### Solution

Write $P = x - y$ and $Q = x + y^2$, so $\mathbf F \cdot d\mathbf r = P\,dx + Q\,dy$.

(a) *Bottom*, $(0, 0)$ to $(1, 0)$: $y = 0$, $dy = 0$, so $\displaystyle\int_0^1 x\,dx = \frac12$.

*Right*, $(1, 0)$ to $(1, 1)$: $x = 1$, $dx = 0$, so $\displaystyle\int_0^1 (1 + y^2)\,dy = \frac43$.

*Top*, $(1, 1)$ to $(0, 1)$: $y = 1$, $dy = 0$, $x$ from $1$ to $0$, so $\displaystyle\int_1^0 (x - 1)\,dx = \Big[\frac{x^2}2 - x\Big]_1^0 = 0 - \left(-\frac12\right) = \frac12$.

*Left*, $(0, 1)$ to $(0, 0)$: $x = 0$, $dx = 0$, $y$ from $1$ to $0$, so $\displaystyle\int_1^0 y^2\,dy = -\frac13$.

The total is $\dfrac12 + \dfrac43 + \dfrac12 - \dfrac13 = 2$.

(b) $Q_x - P_y = 1 - (-1) = 2$, so Green's theorem gives $\displaystyle\iint_{[0,1]^2} 2\,dA = 2$, in agreement.

(c) No. If $\mathbf F$ were conservative, its integral round every closed curve would be $0$, but round $C$ it is $2$. (Equivalently, $P_y = -1 \ne 1 = Q_x$.)

### Mark scheme

Part (a), 7 marks:
- 4 marks: one for each side, with its parametrisation or the substitution $dx = 0$ or $dy = 0$ and the right direction.
- 1 mark: the total, $2$.
- Getting the orientation wrong on the top and left sides (integrating from $0$ to $1$) loses 1 mark for each.

Part (b), 3 marks:
- 1 mark: stating Green's theorem with the right orientation.
- 2 marks: $Q_x - P_y = 2$ and the double integral $2$.

Part (c), 2 marks: "no", with a valid reason.
