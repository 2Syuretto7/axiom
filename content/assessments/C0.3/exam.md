---
title: Euclidean geometry, final examination
minutes: 150
pass: 50
---

Answer **all** questions. The paper has 100 marks: 40 in Section A and 60 in Section B. The pass mark is 50. No calculator is needed or expected. There are no diagrams: draw your own from the description, and include them with a written answer if they help.

**Section A** (questions 1 to 10) asks for short answers, marked as soon as you hand in. Where an answer is a fraction you may type it as $a/b$.

**Section B** (questions 11 to 15) asks for proofs. Write them as you would in an examination: full sentences, every step justified, naming each congruence or similarity test and each theorem you use. Type your answers, or write on paper and photograph each page. You may quote any theorem from the course, by name or by statement, unless the question asks you to prove it.

## 1 · number · 4 marks

What is the sum, in degrees, of the interior angles of a convex polygon with $12$ sides?

Answer: 1800

### Why

By Theorem 8 of the course, the interior angles of a convex $n$-gon add to $(n - 2) \times 180°$. For $n = 12$ that is $10 \times 180° = 1800°$.

## 2 · number · 4 marks

An isosceles triangle has two sides of length $10$ and a base of length $12$. What is its area?

Answer: 48

### Why

The perpendicular from the apex to the base bisects the base, giving two right triangles with hypotenuse $10$ and leg $6$. The height is $\sqrt{100 - 36} = 8$, so the area is $\tfrac{1}{2} \times 12 \times 8 = 48$.

## 3 · number · 4 marks

From a point $P$ outside a circle, one line meets the circle at $A$ and $B$, with $P{-}A{-}B$, $PA = 5$ and $AB = 7$. Another line from $P$ meets it at $C$ and $D$, with $P{-}C{-}D$ and $PC = 6$. How long is the chord $\overline{CD}$?

Answer: 4

### Why

By the secants theorem, $PA \cdot PB = PC \cdot PD$. Here $PB = PA + AB = 12$, so $60 = 6 \cdot PD$ and $PD = 10$. Then $CD = PD - PC = 4$.

## 4 · number · 4 marks

A right triangle has legs $6$ and $8$. What is the radius of its inscribed circle?

Answer: 2

### Why

The hypotenuse is $10$, so the triangle has area $\tfrac{1}{2} \cdot 6 \cdot 8 = 24$ and perimeter $24$. Joining the incentre $I$ to the three vertices cuts the triangle into three triangles, each with a side of the triangle as base and height $r$. So the area is $\tfrac{1}{2} r (6 + 8 + 10) = 12r$, and $12r = 24$ gives $r = 2$.

## 5 · number · 4 marks

A right triangle has legs $5$ and $12$. What is the radius of its circumscribed circle?

Answer: 13/2

### Why

The hypotenuse is $\sqrt{25 + 144} = 13$. In a right triangle the hypotenuse is a diameter of the circumscribed circle, since the right angle stands on an arc of $180°$. So the radius is $\tfrac{13}{2}$.

## 6 · number · 4 marks

Points $A$, $B$ and $C$ lie on a circle, and $m\angle ACB = 50°$. The tangent at $A$ makes an angle with the chord $\overline{AB}$, on the side away from $C$. How many degrees is that angle?

Answer: 50

### Why

By the tangent–chord angle theorem, the angle between a tangent and a chord through the point of contact equals any inscribed angle standing on the arc it cuts off, from the other side. Here that inscribed angle is $\angle ACB$, so the angle is $50°$.

## 7 · number · 4 marks

The line through $(1, 5)$ and $(3, 1)$ crosses the $y$-axis at $(0, c)$. What is $c$?

Answer: 7

### Why

The gradient is $\tfrac{1 - 5}{3 - 1} = -2$. The line is $y - 5 = -2(x - 1)$, that is $y = -2x + 7$, so at $x = 0$, $y = 7$.

## 8 · choice · 4 marks

One circle has centre $(0, 0)$ and radius $4$; another has centre $(6, 8)$ and radius $5$. How do they lie?

- [ ] They meet at two points.
- [ ] They touch at one point.
- [x] They do not meet, and each lies outside the other.
- [ ] One lies inside the other.

### Why

The centres are $\sqrt{36 + 64} = 10$ apart. By Theorem 5 (two circles), they meet exactly when $|r_1 - r_2| \le d \le r_1 + r_2$, that is $1 \le d \le 9$. Here $d = 10 > 9$, so they do not meet, and as $d$ exceeds the sum of the radii, neither is inside the other.

## 9 · number · 4 marks

What is the area of the quadrilateral with corners $(0, 0)$, $(5, 0)$, $(6, 4)$ and $(1, 3)$, taken in that order?

Answer: 17

### Why

By the shoelace formula, the area is half the absolute value of $\sum (x_i y_{i+1} - x_{i+1} y_i)$:

$$
(0 \cdot 0 - 5 \cdot 0) + (5 \cdot 4 - 6 \cdot 0) + (6 \cdot 3 - 1 \cdot 4) + (1 \cdot 0 - 0 \cdot 3) = 0 + 20 + 14 + 0 = 34.
$$

So the area is $17$.

## 10 · number · 4 marks

An arc of a circle of radius $9$ has central angle $120°$. Its length is $k\pi$. What is $k$?

Answer: 6

### Why

By Theorem 4 of the circle lessons, the arc has length $\tfrac{120}{360} \cdot 2\pi \cdot 9 = \tfrac{1}{3} \cdot 18\pi = 6\pi$.

## 11 · written · 12 marks

In $\triangle ABC$, $AB = AC$, and $M$ is the midpoint of $\overline{BC}$.

(a) Prove that $\triangle ABM \cong \triangle ACM$.

(b) Deduce that $m\angle B = m\angle C$, that $\overrightarrow{AM}$ bisects $\angle BAC$, and that $\overline{AM}$ is perpendicular to $\overline{BC}$.

(c) Prove that every point $P$ with $PB = PC$ lies on the perpendicular bisector of $\overline{BC}$.

### Solution

(a) We have $AB = AC$ (given), $BM = CM$ (as $M$ is the midpoint), and $AM = AM$ (common side). By SSS, $\triangle ABM \cong \triangle ACM$, under the correspondence $ABM \leftrightarrow ACM$.

(b) Matching angles of congruent triangles are equal. So $m\angle ABM = m\angle ACM$, that is $m\angle B = m\angle C$; and $m\angle BAM = m\angle CAM$. Since $M$ is between $B$ and $C$, it is in the interior of $\angle BAC$, so $\overrightarrow{AM}$ bisects $\angle BAC$.

Also $m\angle AMB = m\angle AMC$. These two angles form a linear pair (as $B{-}M{-}C$), so they add to $180°$, and each is $90°$. So $\overline{AM} \perp \overline{BC}$.

(c) If $P = M$, then $P$ is on the perpendicular bisector. Otherwise $P$ is not on line $BC$ (a point of that line other than $M$ is nearer one end than the other), so $\triangle PBC$ is a triangle with $PB = PC$. Applying (a) and (b) to it, with $P$ in place of $A$, gives $\overline{PM} \perp \overline{BC}$. So $P$ is on the line through $M$ perpendicular to $\overline{BC}$, which is the perpendicular bisector, since there is exactly one perpendicular to a line at a point. $\blacksquare$

### Mark scheme

Part (a), 4 marks:
- 3 marks: the three pairs of equal sides, each with its reason (1 each).
- 1 mark: naming SSS and the correspondence.

Part (b), 5 marks:
- 1 mark: $m\angle B = m\angle C$ from the congruence.
- 1 mark: the bisector, from $m\angle BAM = m\angle CAM$.
- 3 marks: perpendicularity. 1 for $m\angle AMB = m\angle AMC$; 1 for the linear pair adding to $180°$; 1 for concluding each is $90°$.

Part (c), 3 marks:
- 1 mark: handling $P = M$ (or $P$ on line $BC$).
- 1 mark: applying (a) and (b) to $\triangle PBC$.
- 1 mark: concluding with uniqueness of the perpendicular at $M$.
- Using that "$P$ is on the perpendicular bisector" to prove it earns nothing for this part.

## 12 · written · 12 marks

(a) Let $ABCD$ be a convex quadrilateral whose diagonals $\overline{AC}$ and $\overline{BD}$ meet at $E$, with $AE = EC$ and $BE = ED$. Prove that $ABCD$ is a parallelogram.

(b) Prove that the diagonals of a rectangle are equal in length.

### Solution

(a) The angles $\angle AEB$ and $\angle CED$ are vertical angles, so they are congruent. With $AE = CE$ and $BE = DE$, SAS gives $\triangle AEB \cong \triangle CED$ (correspondence $AEB \leftrightarrow CED$). So $m\angle EAB = m\angle ECD$, that is $m\angle CAB = m\angle ACD$.

These are alternate angles made by the transversal $\overleftrightarrow{AC}$ with the lines $\overleftrightarrow{AB}$ and $\overleftrightarrow{CD}$ (as $B$ and $D$ are on opposite sides of $\overleftrightarrow{AC}$, the quadrilateral being convex). By the alternate angles theorem, $\overleftrightarrow{AB} \parallel \overleftrightarrow{CD}$.

In the same way, the vertical angles $\angle AED$ and $\angle CEB$ with SAS give $\triangle AED \cong \triangle CEB$, so $m\angle EAD = m\angle ECB$, alternate angles for the transversal $\overleftrightarrow{AC}$ and the lines $\overleftrightarrow{AD}$, $\overleftrightarrow{BC}$. So $\overleftrightarrow{AD} \parallel \overleftrightarrow{BC}$.

Both pairs of opposite sides are parallel, so $ABCD$ is a parallelogram. $\blacksquare$

(b) Let $ABCD$ be a rectangle. A rectangle is a parallelogram (its opposite sides are perpendicular to the same line, so parallel), so its opposite sides are equal: $BC = AD$. Compare $\triangle ABC$ and $\triangle BAD$: $AB = BA$ (common), $m\angle ABC = m\angle BAD = 90°$, and $BC = AD$. By SAS, $\triangle ABC \cong \triangle BAD$, so the matching sides $AC$ and $BD$ are equal. (Equally, by Pythagoras, $AC^2 = AB^2 + BC^2 = BA^2 + AD^2 = BD^2$.) $\blacksquare$

### Mark scheme

Part (a), 8 marks:
- 1 mark: vertical angles at $E$ are congruent.
- 2 marks: $\triangle AEB \cong \triangle CED$ by SAS, with the three parts named.
- 2 marks: equal alternate angles, so $AB \parallel CD$, naming the theorem.
- 2 marks: the second pair of sides, by the same argument (a brief "similarly" with the triangles named earns both).
- 1 mark: concluding that $ABCD$ is a parallelogram.
- Quoting parallelogram test (c) earns nothing for this part.

Part (b), 4 marks:
- 1 mark: $BC = AD$, with a reason.
- 2 marks: SAS (or Pythagoras) correctly applied to triangles sharing $\overline{AB}$.
- 1 mark: concluding $AC = BD$.

## 13 · written · 12 marks

Let $\triangle ABC$ have a right angle at $C$, with $a = BC$, $b = CA$ and $c = AB$. Let $D$ be the foot of the perpendicular from $C$ to $\overline{AB}$ (you may assume $D$ lies between $A$ and $B$), and write $p = AD$, $q = DB$.

(a) Prove that $\triangle ADC \sim \triangle ACB$ and $\triangle CDB \sim \triangle ACB$, naming the correspondences.

(b) Deduce that $b^2 = pc$ and $a^2 = qc$, and hence prove Pythagoras' theorem, $a^2 + b^2 = c^2$. You may not quote Pythagoras' theorem.

(c) In the right triangle with legs $3$ and $4$, find the length of the altitude $CD$ to the hypotenuse.

### Solution

(a) In $\triangle ADC$ and $\triangle ACB$: the angle at $A$ is common, and $m\angle ADC = 90° = m\angle ACB$. By AA, $\triangle ADC \sim \triangle ACB$, with correspondence $A \leftrightarrow A$, $D \leftrightarrow C$, $C \leftrightarrow B$.

In $\triangle CDB$ and $\triangle ACB$: the angle at $B$ is common, and $m\angle CDB = 90° = m\angle ACB$. By AA, $\triangle CDB \sim \triangle ACB$, with $C \leftrightarrow A$, $D \leftrightarrow C$, $B \leftrightarrow B$.

(b) From the first similarity, matching sides are in a constant ratio: $\dfrac{AD}{AC} = \dfrac{AC}{AB}$, that is $\dfrac{p}{b} = \dfrac{b}{c}$, so $b^2 = pc$. From the second, $\dfrac{DB}{CB} = \dfrac{CB}{AB}$, that is $\dfrac{q}{a} = \dfrac{a}{c}$, so $a^2 = qc$.

Adding, $a^2 + b^2 = qc + pc = (p + q)c$. Since $D$ is between $A$ and $B$, $p + q = AD + DB = AB = c$. So $a^2 + b^2 = c^2$. $\blacksquare$

(c) The hypotenuse is $c = 5$ (by Pythagoras, now proved). The area of the triangle is $\tfrac{1}{2} \cdot 3 \cdot 4 = 6$, and also $\tfrac{1}{2} \cdot c \cdot CD = \tfrac{5}{2} CD$. So $CD = \tfrac{12}{5}$. (Equally, $p = \tfrac{b^2}{c} = \tfrac{16}{5}$, $q = \tfrac{9}{5}$, and $CD^2 = pq = \tfrac{144}{25}$, taking $b = 4$.)

### Mark scheme

Part (a), 4 marks:
- 2 marks: each similarity by AA, with the common angle and the right angles named (1 each).
- 2 marks: the correct correspondences (1 each). A wrong correspondence that leads to wrong ratios in (b) loses these marks only once.

Part (b), 6 marks:
- 2 marks: $b^2 = pc$ from the correct ratio.
- 2 marks: $a^2 = qc$ from the correct ratio.
- 2 marks: adding and using $p + q = c$, with the reason ($D$ between $A$ and $B$).
- Any use of Pythagoras' theorem, its converse or a consequence of them (such as the distance formula) in this part earns at most 2 marks for the part.

Part (c), 2 marks:
- 1 mark: a correct method (areas, or $h^2 = pq$).
- 1 mark: $\tfrac{12}{5}$.

## 14 · written · 12 marks

Let a circle have centre $O$.

(a) Let $A$, $B$ and $P$ be points of the circle such that $\overline{PA}$ is a diameter. Prove that $m\angle APB = \tfrac{1}{2}\, m\angle AOB$.

(b) Deduce that an angle inscribed in a semicircle is a right angle: if $\overline{AB}$ is a diameter and $C$ is another point of the circle, then $m\angle ACB = 90°$. You may use the inscribed angle theorem in general.

(c) Prove that the opposite angles of a cyclic quadrilateral add to $180°$. You may use the inscribed angle theorem.

### Solution

(a) Since $\overline{PA}$ is a diameter, $P{-}O{-}A$. In $\triangle OPB$, $OP = OB$ (both radii), so by the isosceles triangle theorem $m\angle OPB = m\angle OBP = x$, say. The angle $\angle AOB$ is an exterior angle of $\triangle OPB$ at $O$ (since $P{-}O{-}A$), so it equals the sum of the two remote interior angles: $m\angle AOB = x + x = 2x$. And $\angle APB$ is $\angle OPB$, as $O$ lies on $\overline{PA}$. So $m\angle APB = x = \tfrac{1}{2} m\angle AOB$. $\blacksquare$

(b) The angle $\angle ACB$ is inscribed and stands on the arc $\overset{\frown}{AB}$ not containing $C$. Since $\overline{AB}$ is a diameter, that arc is a semicircle, of measure $180°$. By the inscribed angle theorem, $m\angle ACB = \tfrac{1}{2} \cdot 180° = 90°$.

(Alternatively, without the theorem: $OA = OB = OC$, so triangles $OAC$ and $OBC$ are isosceles, with base angles $x$ and $y$. The angles of $\triangle ABC$ are then $x$, $y$ and $x + y$, adding to $180°$, so $x + y = 90°$.)

(c) Let $ABCD$ be cyclic. The angle $\angle DAB$ stands on the arc $\overset{\frown}{BCD}$ (from $B$ to $D$ through $C$), and $\angle BCD$ stands on the arc $\overset{\frown}{DAB}$ (from $D$ to $B$ through $A$). These two arcs together make up the whole circle, so their measures add to $360°$. By the inscribed angle theorem,

$$
m\angle DAB + m\angle BCD = \tfrac{1}{2}\left(m\overset{\frown}{BCD} + m\overset{\frown}{DAB}\right) = \tfrac{1}{2} \cdot 360° = 180°.
$$

The same argument applies to $\angle ABC$ and $\angle CDA$. $\blacksquare$

### Mark scheme

Part (a), 5 marks:
- 1 mark: $OP = OB$, radii.
- 1 mark: the base angles of $\triangle OPB$ are equal (isosceles triangle theorem).
- 2 marks: the exterior angle theorem at $O$, giving $m\angle AOB = 2x$.
- 1 mark: identifying $\angle APB$ with $\angle OPB$ and concluding.

Part (b), 3 marks:
- 2 marks: the arc is a semicircle of $180°$, so the angle is $90°$ by the inscribed angle theorem (or the isosceles argument).
- 1 mark: stating clearly which arc the angle stands on.

Part (c), 4 marks:
- 2 marks: identifying the two arcs on which opposite angles stand.
- 1 mark: the arcs add to $360°$.
- 1 mark: concluding $180°$.

## 15 · written · 12 marks

Use coordinates in this question.

(a) Prove that in every right triangle, the midpoint of the hypotenuse is the same distance from all three vertices. (Choose your axes well, and say how you chose them.)

(b) Find the centre and radius of the circle through $(0, 0)$, $(8, 0)$ and $(2, 6)$.

(c) Write down the equation of that circle, and check that $(2, 6)$ satisfies it.

### Solution

(a) Put the right angle at the origin, with the legs along the axes: the vertices are $C = (0, 0)$, $A = (2a, 0)$ and $B = (0, 2b)$ with $a, b \ne 0$. (Writing the coordinates as $2a$ and $2b$ keeps the midpoint free of fractions.) The midpoint of the hypotenuse $\overline{AB}$ is $M = (a, b)$. By the distance formula,

$$
MC = \sqrt{a^2 + b^2}, \quad MA = \sqrt{(2a - a)^2 + (0 - b)^2} = \sqrt{a^2 + b^2}, \quad MB = \sqrt{(0 - a)^2 + (2b - b)^2} = \sqrt{a^2 + b^2}.
$$

So $M$ is the same distance from all three vertices. Any right triangle can be placed this way, because distances do not depend on the choice of perpendicular axes. $\blacksquare$

(b) The centre is equidistant from all three points, so it lies on the perpendicular bisector of each side.

The side from $(0, 0)$ to $(8, 0)$ has perpendicular bisector $x = 4$.

The side from $(0, 0)$ to $(2, 6)$ has midpoint $(1, 3)$ and gradient $3$, so its perpendicular bisector has gradient $-\tfrac{1}{3}$: $y - 3 = -\tfrac{1}{3}(x - 1)$.

At $x = 4$, $y = 3 - 1 = 2$. So the centre is $(4, 2)$, and the radius is its distance from $(0, 0)$: $\sqrt{16 + 4} = \sqrt{20} = 2\sqrt{5}$.

(c) The circle is $(x - 4)^2 + (y - 2)^2 = 20$. Check: at $(2, 6)$, $(-2)^2 + 4^2 = 4 + 16 = 20$. (And at $(8, 0)$: $16 + 4 = 20$.)

### Mark scheme

Part (a), 5 marks:
- 1 mark: a sensible choice of axes, stated.
- 1 mark: the midpoint of the hypotenuse.
- 2 marks: the three distances, computed correctly.
- 1 mark: concluding, with a note on why the choice of axes loses no generality. A check of one numerical triangle earns at most 1 mark for the part.

Part (b), 5 marks:
- 1 mark: the centre lies on the perpendicular bisectors (or three equal-distance equations).
- 1 mark: $x = 4$.
- 1 mark: the second perpendicular bisector.
- 1 mark: centre $(4, 2)$.
- 1 mark: radius $\sqrt{20} = 2\sqrt{5}$.

Part (c), 2 marks:
- 1 mark: the equation.
- 1 mark: the check.
