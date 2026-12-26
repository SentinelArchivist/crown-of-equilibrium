// Places where the printed textbook looks wrong. Each was re-read on an enlarged page
// and, where possible, is proved by a test in tests/solver.test.mjs.
export const ERRATA = [
  { ref: 'Table 11.8', page: 4, note: 'The left-hand grid is offered as a symmetric game. Swap the two players\u2019 seats and the numbers do not match, so by the usual definition it is not symmetric.' },
  { ref: 'Table 11.10', page: 6, note: 'The text says no option is beaten by another. That is true only if ties do not count. If a tie-or-better option counts as beating, R3 beats R1 and the grid can be worked down to (R3, C3).' },
  { ref: 'Section 11.4', page: 8, note: 'The text says several balance points in a win-lose game always share a row or a column. A grid where every number is equal is a counter-example. What is true is that they all give the same result, so mixing them up does no harm.' },
  { ref: 'Box 11.2, line 3', page: 9, note: 'The first bracket should end in + b, not + d. The next line of the proof uses the right letter.' },
  { ref: 'Box 11.2, starting conditions', page: 9, note: 'The proof assumes a > c, b > c and b > d. It also needs a > d. Without it, a grid such as 2, 3 over 1, 4 meets the conditions, yet it has an ordinary balance point and the formula gives a \u201cchance\u201d above 1.' },
  { ref: 'Exercise 11.2(d)', page: 11, note: 'The printed answer (R2, C3) is reached only if ties count when crossing out: C3 and C4 tie for Col when Row plays R2.' },
  { ref: 'Exercise 12.2(a)', page: 20, note: 'The printed table is a copy of the one in 12.2(b), so the printed answer, (R1, C1) and (R1, C3), does not fit it. The table shown gives (R1, C3) and (R2, C1).' },
  { ref: 'Section 12.5, condition (i)', page: 18, note: 'The condition should compare x and y both played against x: EU(x, x) is at least EU(y, x). As printed, the book\u2019s own hawk\u2013dove answer would fail it.' },
  { ref: 'Section 12.3, first axiom', page: 17, note: 'The text says a Nash equilibrium of the bargaining game always leaves nothing on the table. There is an odd exception: if both demand everything, both get nothing, and neither can gain by changing alone. So the idea that nothing is wasted has to be assumed separately.' },
  { ref: 'Section 12.5, the newcomer rats', page: 19, note: 'The text says a newcomer with a different mix does worse than the locals. Against locals alone, in fact, every mix does equally well. The newcomers fall behind because of how they do when they meet *one another*.' },
  { ref: 'Exercise 13.6(a)', page: 31, note: 'The book answers \u201cNo\u201d. But the points-voting rule described in Section 13.2 ranks everything, respects unanimous wishes, and lets no single person decide, so the three conditions can hold together.' },
  { ref: 'Table 14.1', page: 32, note: 'The labels are swapped: the row marked A shows prospect B, and the row marked C shows prospect D, and the reverse.' },
  { ref: 'Section 14.2', page: 33, note: 'The weight given to a chance is said to be above or below 1. It should say above or below the true chance.' },
];
